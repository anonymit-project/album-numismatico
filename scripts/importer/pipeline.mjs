// discover -> extract -> normalize -> validate -> deduplicate -> stage -> publish
import { classify } from './classify.mjs'
import { fromEcb, fromEcbNational, fromWikidata } from './normalize.mjs'
import * as commons from './sources/commons.mjs'
import * as ecb from './sources/ecb.mjs'
import * as notes from './sources/ecb-banknotes.mjs'
import { officialBanknotes } from './sources/official-banknotes.mjs'
import { connector as wikipediaNotes } from './sources/wikipedia-banknotes.mjs'
import * as wikidata from './sources/wikidata.mjs'
import { finishRun, loadCatalogue, publish, stage, stageImage, startRun } from './persist.mjs'

export const connectors = { [wikidata.connector.code]: wikidata.connector, [ecb.connector.code]: ecb.connector, [ecb.nationalConnector.code]: ecb.nationalConnector, [notes.connector.code]: notes.connector, [wikipediaNotes.code]: wikipediaNotes,
  ...Object.fromEntries(officialBanknotes().map(({ connector }) => [connector.code, connector])) }

/** Returns [{ connector, records, items }] without touching any database. */
export async function collect(fetcher, domains, { log = () => {} } = {}) {
  const batches = []
  for (const domain of domains.wikidata ?? []) {
    const ids = await wikidata.discover(fetcher, domain.issuer, domain.limit)
    log(`wikidata ${domain.issuer}: ${ids.length} fichas`)
    const records = await wikidata.fetchRecords(fetcher, ids)
    // Units that other records of this issuer do state also help to read the titles that omit them.
    const stated = [...new Set(records.flatMap(r => (r.payload.claims.P3934 ?? []).map(c => c.unit)).filter(unit => unit && unit !== 'Q199'))].sort()
    const names = await wikidata.currencyNames(fetcher, domain.issuer, stated)
    const units = [...new Set([...stated, ...Object.keys(names)])].sort()
    const [issuer, currencies] = [(await wikidata.describe(fetcher, [domain.issuer]))[domain.issuer], await wikidata.describe(fetcher, units)]
    batches.push({ connector: wikidata.connector, records, items: records.map(record => fromWikidata(record, { issuer, currencies, names })) })
  }
  if (domains.ecbNational) {
    const records = await ecb.fetchNationalRecords(fetcher, domains.ecbNational)
    log(`bce: ${records.length} caras nacionales`)
    batches.push({ connector: ecb.nationalConnector, records, items: records.map(fromEcbNational) })
  }
  if (domains.ecb) {
    const records = await ecb.fetchRecords(fetcher, domains.ecb.years)
    log(`bce: ${records.length} conmemorativas`)
    batches.push({ connector: ecb.connector, records, items: records.map(fromEcb) })
  }
  return batches
}

/** One transaction per record, so one bad record does not lose the batch. */
export async function load(db, batches, { publishing = false, includeSingleSource = false, images = 0, fetcher, today, reviewed = {}, requireImage = false } = {}) {
  const summary = []
  // Official sources go first so that they win over community duplicates.
  for (const batch of [...batches].sort((a, b) => Number(b.connector.official) - Number(a.connector.official))) {
    const run = await startRun(db, batch.connector)
    const counts = { records: batch.records.length, new: 0, published: 0, failed: 0, images: 0, status: {} }
    const errors = []
    const decisions = classify(batch.items, await loadCatalogue(db), connectors, { today })
    const staged = []
    for (const [index, decision] of decisions.entries()) {
      try {
        await db.query('BEGIN')
        await db.query("SELECT set_config('app.ingestion_run_id', $1, true)", [run.runId])
        const result = await stage(db, run, batch.records[index], decision)
        const allowed = decision.status === 'publishable' || (includeSingleSource && decision.status === 'pending_review')
        const pictured = !requireImage || (decision.item.officialImages ?? []).some(picture => reviewed[picture.url]
          && (!reviewed[picture.url].only || reviewed[picture.url].only === decision.item.title))
        if (publishing && allowed && pictured && result.status !== 'published') {
          await publish(db, run, { candidateId: result.candidateId, decision, reviewed })
          counts.published++
          result.status = 'published'
        }
        await db.query('COMMIT')
        counts.new += Number(result.isNew)
        counts.status[result.status] = (counts.status[result.status] ?? 0) + 1
        staged.push({ result, item: decision.item })
      } catch (error) {
        await db.query('ROLLBACK')
        counts.failed++
        errors.push(`${batch.records[index].external_id}: ${error.message}`)
      }
    }
    if (images) {
      const wanted = staged.filter(({ item }) => item.images.length).slice(0, images)
      if (wanted.length) {
        const files = await commons.describeFiles(fetcher, [...new Set(wanted.flatMap(({ item }) => item.images))])
        for (const { result, item } of wanted) for (const file of item.images) if (files[file]) {
          await stageImage(db, result.recordId, files[file])
          counts.images++
        }
      }
    }
    await finishRun(db, run, counts, null)
    summary.push({ connector: batch.connector.code, ...counts, errors: errors.slice(0, 10) })
  }
  return summary
}
