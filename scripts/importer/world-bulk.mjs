// Every coin type and banknote Wikidata has, as unconfirmed boxes without picture.
// node scripts/importer/world-bulk.mjs <local album_ database>; then export-sql.mjs.
// Only records that state value and currency enter; identical names share one box.
import { readFile } from 'node:fs/promises'
import { Client } from 'pg'
import { createFetcher } from './http.mjs'
import { fromWikidata } from './normalize.mjs'
import { load } from './pipeline.mjs'
import { connector, currencyNames, describe, select } from './sources/wikidata.mjs'

// Not circulating money. Also the pieces the catalogue already has from better sources.
const NOT_MONEY = /pattern|fantasy|essai|trial|piedfort|token|trade dollar|medal|proof|bullion|\boz\b|restrike|replica|souvenir|counterfeit|prova|ensayo|specimen/i
// Collector coins (precious metal or a theme in brackets) do not circulate. A bracket that only
// tells the portrait, type, alloy or years is kept.
const PLAIN = /portrait|type|magnetic|steel|brass|bronze|alumin|copper|nickel|clad|plated|^[\d\s–-]+$/i
const collectorPiece = title => /silver|gold|platinum|palladium|colou?red|hologram/i.test(title)
  || [...title.matchAll(/\(([^()]*)\)/g)].some(match => !match[1].split(/ - |;/).every(part => PLAIN.test(part.trim())))
const KINDS = [['coin', 'wdt:P31 wd:Q113813711'], ['banknote', 'wdt:P31/wdt:P279* wd:Q47433']]
const claim = (value, unit) => ({ value, ...(unit ? { unit } : {}) })
const qid = value => value.replace('http://www.wikidata.org/entity/', '')

const database = process.argv[2]
if (!database?.startsWith('album_')) throw new Error('Usage: world-bulk.mjs <local album_ database>')
const fetcher = createFetcher({ cacheDir: '.importer-cache' })
const db = new Client({ host: '127.0.0.1', port: Number(process.env.PGPORT ?? 5432), database, user: process.env.PGUSER ?? 'postgres', password: process.env.PGPASSWORD })
await db.connect()
await db.query('SET search_path = public')

const totals = { seen: 0, usable: 0, published: 0, failed: 0 }
try {
  for (const [kind, pattern] of KINDS) {
    const countries = (await select(fetcher, `SELECT ?c (COUNT(?i) AS ?n) WHERE { ?i ${pattern} ; wdt:P17 ?c } GROUP BY ?c ORDER BY ?c`)).map(row => qid(row.c))
    for (const country of countries) {
      try {
        const rows = await select(fetcher, `SELECT ?i ?es ?en ?v ?u ?d ?a ?b WHERE { ?i ${pattern} ; wdt:P17 wd:${country} .
          OPTIONAL { ?i rdfs:label ?es FILTER(lang(?es) = "es") } OPTIONAL { ?i rdfs:label ?en FILTER(lang(?en) = "en") }
          OPTIONAL { ?i p:P3934/psv:P3934 [ wikibase:quantityAmount ?v ; wikibase:quantityUnit ?u ] }
          OPTIONAL { ?i wdt:P571 ?d } OPTIONAL { ?i wdt:P580 ?a } OPTIONAL { ?i wdt:P582 ?b } }`)
        const byItem = new Map()
        for (const row of rows) if (!byItem.has(qid(row.i))) byItem.set(qid(row.i), row)
        totals.seen += byItem.size
        const records = [...byItem].filter(([, row]) => row.v && !NOT_MONEY.test(row.en ?? row.es ?? '') && !(kind === 'coin' && collectorPiece(row.en ?? row.es ?? ''))).map(([id, row]) => ({
          external_id: id, uri: `https://www.wikidata.org/wiki/${id}`,
          payload: { labels: { es: row.es, en: row.en }, kinds: [kind], claims: {
            P3934: [claim(row.v, qid(row.u))],
            ...(row.d ? { P571: [claim(row.d)] } : {}), ...(row.a ? { P580: [claim(row.a)] } : {}), ...(row.b ? { P582: [claim(row.b)] } : {}),
          } },
        }))
        if (!records.length) continue
        const stated = [...new Set(records.map(r => r.payload.claims.P3934[0].unit))].filter(unit => unit !== 'Q199').sort()
        const names = await currencyNames(fetcher, country, stated)
        const units = [...new Set([...stated, ...Object.keys(names)])].sort()
        const issuer = (await describe(fetcher, [country]))[country]
        const currencies = await describe(fetcher, units)
        const pairs = records.map(record => ({ record, item: fromWikidata(record, { issuer, currencies, names }) }))
          .filter(({ item }) => item.currency && item.title && !['EUR', 'ESP'].includes(item.currency.iso4217) && country !== 'Q29')
        if (!pairs.length) continue
        totals.usable += pairs.length
        for (const { item } of pairs) item.title = `${item.title} (sin confirmar)`
        const [result] = await load(db, [{ connector, records: pairs.map(p => p.record), items: pairs.map(p => p.item) }], { publishing: true, includeSingleSource: true })
        totals.published += result.published
        totals.failed += result.failed
        console.log(kind, country, issuer.name, `${byItem.size} -> ${pairs.length} -> ${result.published}`, result.errors[0] ?? '')
      } catch (error) {
        console.log(kind, country, 'ERROR', error.message.slice(0, 200))
      }
    }
  }
  // Subunidades que no son moneda, monedas repetidas y casillas sobrantes.
  await db.query(await readFile(new URL('tidy.sql', import.meta.url), 'utf8'))
} finally {
  await db.end()
}
console.log(totals)
