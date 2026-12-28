// Loads banknotes into a local database (never a remote one).
// node scripts/importer/banknotes.mjs <database> [official|wikipedia];  without the second argument, the euro ones. then export-sql.mjs to get the SQL to apply.
import { readFile } from 'node:fs/promises'
import { Client } from 'pg'
import { load } from './pipeline.mjs'
import { banknotes, connector } from './sources/ecb-banknotes.mjs'
import { officialBanknotes } from './sources/official-banknotes.mjs'
import { connector as wikipedia, wikipediaBanknotes } from './sources/wikipedia-banknotes.mjs'

const database = process.argv[2]
if (!database?.startsWith('album_')) throw new Error('Usage: banknotes.mjs <local album_ database>')
const reviewed = JSON.parse(await readFile(new URL('reviewed-images.json', import.meta.url), 'utf8'))
const db = new Client({ host: '127.0.0.1', port: Number(process.env.PGPORT ?? 5432), database, user: process.env.PGUSER ?? 'postgres', password: process.env.PGPASSWORD })
await db.connect()
try {
  await db.query('SET search_path = public')
  const euro = banknotes()
  const batches = process.argv[3] === 'official' ? officialBanknotes() : [{ connector, records: euro.map(n => n.record), items: euro.map(n => n.item) }]
  if (process.argv[3] === 'wikipedia') {
    const { records, items, pictures } = wikipediaBanknotes(new Date().toISOString().slice(0, 10))
    console.log(await load(db, [{ connector: wikipedia, records, items }], { publishing: true, includeSingleSource: true, reviewed: pictures }))
    await db.query(await readFile(new URL('tidy.sql', import.meta.url), 'utf8'))
  } else {
    console.log(await load(db, batches, { publishing: true, requireImage: true, reviewed }))
  }
} finally {
  await db.end()
}
