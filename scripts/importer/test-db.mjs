// Persistence against a copy of the real catalogue: npm run test:importer-db
import assert from 'node:assert/strict'
import { ecbPage, wikidataRecord } from './fixtures.mjs'
import { createLocalDb } from './local-db.mjs'
import { fromEcb, fromWikidata } from './normalize.mjs'
import { load } from './pipeline.mjs'
import * as ecb from './sources/ecb.mjs'
import * as wikidata from './sources/wikidata.mjs'

const context = {
  issuer: { qid: 'Q17', name: 'Japón', alpha2: 'JP', alpha3: 'JPN', sovereign: true },
  currencies: { Q8146: { qid: 'Q8146', name: 'yen', iso4217: 'JPY' } },
}
const batches = note => {
  const coin = wikidataRecord('Q1', { title: '100 Yen', face: 100, unit: 'Q8146', from: 1989, to: 2019, numista: '2121', extra: note ?? {} })
  const bill = wikidataRecord('Q2', { title: '1000 Yen', kind: 'banknote', face: 1000, unit: 'Q8146', from: 2004, extra: { P176: [{ value: 'Q9', label: 'Printing Bureau' }] } })
  const official = ecb.parsePage(ecbPage, 2024)
  return [
    { connector: wikidata.connector, records: [coin, bill], items: [coin, bill].map(r => fromWikidata(r, context)) },
    { connector: ecb.connector, records: official, items: official.map(fromEcb) },
  ]
}

const db = await createLocalDb('album_import_test')
const count = async from => (await db.query(`SELECT count(*)::int AS n FROM ${from}`)).rows[0].n
try {
  const designs = await count('catalog_design')
  const by = summary => Object.fromEntries(summary.map(s => [s.connector, s]))

  const reviewed = { 'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2024/France.jpg': { sha256: 'a'.repeat(64), width: 540, height: 540, reviewedOn: '2026-12-27' } }
  const first = by(await load(db, batches(), { publishing: true, reviewed }))
  assert.equal(await count("catalog_image WHERE storage_uri LIKE '%comm_2024/France.jpg' AND image_kind = 'official_image'"), 1)
  assert.equal(first['ecb-commemorative'].published, 1, 'only the official record is published by default')
  assert.equal(first.wikidata.published, 0)
  assert.equal(await count("catalog_candidate WHERE status = 'pending_normalization'"), 1)

  const second = by(await load(db, batches(), { publishing: true, includeSingleSource: true }))
  assert.equal(second.wikidata.published, 2, JSON.stringify(second.wikidata.errors))
  assert.equal(second.wikidata.new, 0)
  assert.equal(await count('catalog_design'), designs + 3)

  const again = by(await load(db, batches(), { publishing: true, includeSingleSource: true }))
  assert.equal(again.wikidata.published + again['ecb-commemorative'].published, 0, 're-running adds nothing')
  assert.equal(await count('catalog_design'), designs + 3)
  assert.equal(await count('catalog_source_record'), 4)

  await load(db, batches({ P2067: [{ value: '4.8', unit: 'Q41803' }] }), { publishing: true, includeSingleSource: true })
  assert.equal(await count("catalog_candidate WHERE review_reason = 'la fuente ha cambiado desde que se publicó'"), 1)
  assert.equal(await count('catalog_design'), designs + 3)

  assert.equal(await count("external_identifier WHERE system = 'numista'"), 1)
  assert.equal(await count("catalog_design d WHERE NOT EXISTS (SELECT 1 FROM catalog_evidence e WHERE e.subject_type='catalog_design' AND e.subject_id=d.id)"), 0)
  assert.equal(await count("catalog_anomaly WHERE anomaly IN ('issue_denomination_mismatch','design_without_denomination')"), 0)
  // Two currencies that share a name stay two currencies.
  const real = (id, currency, from) => fromWikidata(wikidataRecord(id, { title: `${from} real`, face: 1, unit: currency, from }),
    { issuer: { qid: 'Q155', name: 'Brasil', alpha2: 'BR' }, currencies: { [currency]: { qid: currency, name: 'real brasileño' } } })
  const items = [real('Q3', 'Q100', 1800), real('Q4', 'Q200', 1995)]
  await load(db, [{ connector: wikidata.connector, records: [3, 4].map(n => wikidataRecord(`Q${n}`, { title: 'real' })), items }], { publishing: true, includeSingleSource: true })
  assert.equal(await count("currency WHERE name = 'real brasileño'"), 2)

  console.log('Importer persistence checks passed.')
} finally {
  await db.end()
}
