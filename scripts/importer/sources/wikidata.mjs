// Structured community data (CC0). Works for any issuer: the only input is its Wikidata item.
const ENDPOINT = 'https://query.wikidata.org/sparql'
const ITEM_TYPES = { Q41207: 'coin', Q47433: 'banknote' }
const PROPERTIES = ['P17', 'P186', 'P287', 'P176', 'P279', 'P462', 'P580', 'P582', 'P585', 'P1092', 'P1419', 'P2048', 'P2049', 'P2067', 'P2386', 'P2610', 'P3934', 'P10205', 'P18']
const QUANTITIES = ['P2048', 'P2049', 'P2067', 'P2386', 'P2610', 'P3934']
const qid = value => value.replace('http://www.wikidata.org/entity/', '')

export const connector = {
  code: 'wikidata', access_type: 'api', source_type: 'community_reference',
  title: 'Wikidata', publisher: 'Wikimedia Foundation', reference_uri: 'https://www.wikidata.org/',
  usage_policy: 'Structured data under CC0.', license_notes: 'CC0 1.0', official: false,
}

export async function select(fetcher, query) {
  const body = await fetcher(ENDPOINT, { form: new URLSearchParams({ query }).toString(), accept: 'application/sparql-results+json' })
  return JSON.parse(body).results.bindings.map(row => Object.fromEntries(Object.entries(row).map(([key, cell]) => [key, cell.value])))
}

export async function discover(fetcher, issuerQid, limit = 5000) {
  if (!/^Q\d+$/.test(issuerQid)) throw new Error(`Invalid Wikidata item: ${issuerQid}`)
  const rows = await select(fetcher, `SELECT ?i WHERE { SERVICE wikibase:mwapi {
    bd:serviceParam wikibase:endpoint "www.wikidata.org"; wikibase:api "Search";
      mwapi:srsearch "haswbstatement:P31=Q113813711 haswbstatement:P17=${issuerQid}"; mwapi:srlimit "max"; wikibase:limit ${limit} .
    ?i wikibase:apiOutputItem mwapi:title. } }`)
  return [...new Set(rows.map(row => qid(row.i)))].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
}

/** Country or currency items: names and the standard codes used to match the catalogue. */
export async function describe(fetcher, ids) {
  if (!ids.length) return {}
  const rows = await select(fetcher, `SELECT ?i ?es ?en ?alpha2 ?alpha3 ?iso4217 ?inception ?sovereign WHERE {
    VALUES ?i { ${ids.map(id => `wd:${id}`).join(' ')} }
    OPTIONAL { ?i rdfs:label ?es FILTER(lang(?es) = "es") } OPTIONAL { ?i rdfs:label ?en FILTER(lang(?en) = "en") }
    OPTIONAL { ?i wdt:P297 ?alpha2 } OPTIONAL { ?i wdt:P298 ?alpha3 } OPTIONAL { ?i wdt:P498 ?iso4217 } OPTIONAL { ?i wdt:P571 ?inception }
    BIND(EXISTS { ?i wdt:P31 wd:Q3624078 } AS ?sovereign) }`)
  const out = {}
  for (const row of rows.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))) {
    const id = qid(row.i)
    out[id] ??= { qid: id, name: row.es ?? row.en ?? id, nameEn: row.en, alpha2: row.alpha2, alpha3: row.alpha3, iso4217: row.iso4217, inception: row.inception?.slice(0, 10), sovereign: row.sovereign === 'true' }
  }
  return out
}

const label = variable => `OPTIONAL { ${variable} rdfs:label ${variable}Es FILTER(lang(${variable}Es) = "es") } OPTIONAL { ${variable} rdfs:label ${variable}En FILTER(lang(${variable}En) = "en") }`

/** Raw records: one per item, with every value sorted so that equal content hashes equally. */
export async function fetchRecords(fetcher, ids, batch = 150) {
  const records = []
  for (let start = 0; start < ids.length; start += batch) {
    const chunk = ids.slice(start, start + batch)
    const values = `VALUES ?i { ${chunk.map(id => `wd:${id}`).join(' ')} }`
    // The query planner times out on these without a fixed evaluation order.
    const fixed = 'hint:Query hint:optimizer "None".'
    const claims = await select(fetcher, `SELECT ?i ?p ?v ?vEs ?vEn WHERE { ${fixed} ${values}
      VALUES ?p { ${PROPERTIES.map(p => `wdt:${p}`).join(' ')} } ?i ?p ?v.
      ${label('?v')} }`)
    const units = await select(fetcher, `SELECT ?i ?p ?amount ?unit WHERE { ${fixed} ${values}
      VALUES (?p ?claim ?psv) { ${QUANTITIES.map(p => `(wdt:${p} p:${p} psv:${p})`).join(' ')} }
      ?i ?claim ?st. ?st a wikibase:BestRank; ?psv ?node. ?node wikibase:quantityAmount ?amount; wikibase:quantityUnit ?unit. }`)
    const unitOf = new Map(units.map(row => [`${row.i}|${row.p}|${Number(row.amount)}`, qid(row.unit)]))
    const kinds = await select(fetcher, `SELECT DISTINCT ?i ?top WHERE { ${fixed} ${values}
      VALUES ?top { ${Object.keys(ITEM_TYPES).map(id => `wd:${id}`).join(' ')} } ?i wdt:P279/wdt:P279* ?top. }`)
    const labels = await select(fetcher, `SELECT ?i ?iEs ?iEn WHERE { ${values} ${label('?i')} }`)
    const byId = new Map(chunk.map(id => [id, { labels: {}, kinds: [], claims: {} }]))
    for (const row of labels) byId.get(qid(row.i)).labels = { es: row.iEs, en: row.iEn }
    for (const row of claims) {
      const property = row.p.split('/').pop()
      const unit = QUANTITIES.includes(property) ? unitOf.get(`${row.i}|${row.p}|${Number(row.v)}`) : undefined
      const list = (byId.get(qid(row.i)).claims[property] ??= [])
      const entry = { value: qid(row.v), ...(row.vEs || row.vEn ? { label: row.vEs ?? row.vEn, labelEn: row.vEn } : {}), ...(unit ? { unit } : {}) }
      if (!list.some(other => JSON.stringify(other) === JSON.stringify(entry))) list.push(entry)
    }
    for (const row of kinds) byId.get(qid(row.i)).kinds.push(ITEM_TYPES[qid(row.top)])
    for (const [id, payload] of byId) {
      payload.kinds.sort()
      for (const list of Object.values(payload.claims)) list.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
      payload.claims = Object.fromEntries(Object.entries(payload.claims).sort(([a], [b]) => a.localeCompare(b)))
      records.push({ external_id: id, uri: `https://www.wikidata.org/wiki/${id}`, payload })
    }
  }
  return records
}

/** Null when the class tree says both or neither. */
export const itemType = record => record.payload.kinds.length === 1 ? record.payload.kinds[0] : null

/** Every name Wikidata gives to the currencies of an issuer, to recognise the unit a title states. */
export async function currencyNames(fetcher, issuerQid, seenUnits = []) {
  const rows = await select(fetcher, `SELECT DISTINCT ?i ?name ?inception ?dissolved WHERE {
    { wd:${issuerQid} wdt:P38 ?i } ${seenUnits.length ? `UNION { VALUES ?i { ${seenUnits.map(id => `wd:${id}`).join(' ')} } }` : ''} UNION { ?i wdt:P17 wd:${issuerQid}; wdt:P31/wdt:P279* wd:Q8142 }
    ?i rdfs:label|skos:altLabel ?name FILTER(lang(?name) IN ("en", "es", "pt", "mul"))
    OPTIONAL { ?i wdt:P571|wdt:P580 ?inception } OPTIONAL { ?i wdt:P576|wdt:P582 ?dissolved } }`)
  const out = {}
  for (const row of rows) {
    const entry = (out[qid(row.i)] ??= { names: new Set(), from: null, to: null })
    entry.names.add(row.name)
    if (row.inception) entry.from = Math.min(entry.from ?? 9999, Number(row.inception.slice(0, 4)))
    if (row.dissolved) entry.to = Math.max(entry.to ?? 0, Number(row.dissolved.slice(0, 4)))
  }
  return Object.fromEntries(Object.entries(out).sort().map(([id, entry]) => [id, { ...entry, names: [...entry.names].sort() }]))
}
