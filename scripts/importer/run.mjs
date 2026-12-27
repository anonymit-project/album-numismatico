// node scripts/importer/run.mjs [--domains file] [--publish] [--include-single-source] [--images N] [--dry-run]
// Database from the usual PG* variables. See docs/IMPORTER.md.
import { readFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { Client } from 'pg'
import { classify } from './classify.mjs'
import { createFetcher } from './http.mjs'
import { collect, connectors, load } from './pipeline.mjs'

const { values: args } = parseArgs({ options: {
  domains: { type: 'string', default: 'scripts/importer/domains.json' },
  cache: { type: 'string', default: '.importer-cache' },
  refresh: { type: 'boolean', default: false },
  'dry-run': { type: 'boolean', default: false },
  publish: { type: 'boolean', default: false },
  'include-single-source': { type: 'boolean', default: false },
  images: { type: 'string', default: '0' },
  reviewed: { type: 'string', default: 'scripts/importer/reviewed-images.json' },
  'require-image': { type: 'boolean', default: false },
  'allow-remote': { type: 'boolean', default: false },
} })

const fetcher = createFetcher({ cacheDir: args.cache, refresh: args.refresh })
const batches = await collect(fetcher, JSON.parse(await readFile(args.domains, 'utf8')), { log: console.error })

if (args['dry-run']) {
  const catalogue = { identifiers: new Set(), issues: [] }
  const report = batches.map(batch => {
    const status = {}, reasons = {}
    for (const decision of classify(batch.items, catalogue, connectors)) {
      status[decision.status] = (status[decision.status] ?? 0) + 1
      const reason = decision.reason?.replace(/ de Q\d+| de \d{4}:.*/, '')
      if (reason) reasons[reason] = (reasons[reason] ?? 0) + 1
    }
    return { connector: batch.connector.code, records: batch.records.length, status, reasons }
  })
  console.log(JSON.stringify(report, null, 2))
} else {
  const host = process.env.PGHOST ?? '127.0.0.1'
  if (!['127.0.0.1', 'localhost'].includes(host) && !args['allow-remote']) throw new Error(`${host} no es local: repite con --allow-remote si es intencionado`)
  const db = new Client({ host, port: Number(process.env.PGPORT ?? 5432), database: process.env.PGDATABASE ?? 'album_pilot', user: process.env.PGUSER ?? 'postgres', password: process.env.PGPASSWORD })
  await db.connect()
  try {
    console.log(JSON.stringify(await load(db, batches, { publishing: args.publish, includeSingleSource: args['include-single-source'], images: Number(args.images), fetcher, requireImage: args['require-image'], reviewed: JSON.parse(await readFile(args.reviewed, 'utf8').catch(() => '{}')) }), null, 2))
  } finally {
    await db.end()
  }
}
