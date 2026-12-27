// Loads the euro banknotes into a local database (never a remote one).
// node scripts/importer/banknotes.mjs <database>; then export-sql.mjs to get the SQL to apply.
import { readFile } from 'node:fs/promises'
import { Client } from 'pg'
import { load } from './pipeline.mjs'
import { banknotes, connector } from './sources/ecb-banknotes.mjs'

const database = process.argv[2]
if (!database?.startsWith('album_')) throw new Error('Usage: banknotes.mjs <local album_ database>')
const reviewed = JSON.parse(await readFile(new URL('reviewed-images.json', import.meta.url), 'utf8'))
const db = new Client({ host: '127.0.0.1', port: Number(process.env.PGPORT ?? 5432), database, user: process.env.PGUSER ?? 'postgres', password: process.env.PGPASSWORD })
await db.connect()
try {
  await db.query('SET search_path = public')
  const notes = banknotes()
  console.log(await load(db, [{ connector, records: notes.map(n => n.record), items: notes.map(n => n.item) }], { publishing: true, requireImage: true, reviewed }))
} finally {
  await db.end()
}
