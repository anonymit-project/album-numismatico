// SQL with the rows a local import added to the catalogue, to review and apply elsewhere.
// node scripts/importer/export-sql.mjs <imported database> <out.sql> [baseline database]
// Without a baseline database, one is rebuilt from the migrations and supabase/snapshot.
import { writeFile } from 'node:fs/promises'
import { Client } from 'pg'
import { createLocalDb } from './local-db.mjs'

// In foreign key order. Staging and history tables stay where the import ran.
const TABLES = ['catalog_source', 'issuer', 'currency', 'denomination', 'design_side', 'catalog_design', 'catalog_issue', 'catalog_issue_date',
  'producer', 'catalog_issue_producer', 'catalog_image', 'catalog_evidence', 'external_identifier']
const QUOTE = '$rows$'

const [database, out, from] = process.argv.slice(2)
if (!database || !out) throw new Error('Usage: export-sql.mjs <imported database> <out.sql>')
const connect = async name => {
  const client = new Client({ host: '127.0.0.1', port: Number(process.env.PGPORT ?? 5432), database: name, user: process.env.PGUSER ?? 'postgres', password: process.env.PGPASSWORD })
  await client.connect()
  return client
}
const baseline = from ? await connect(from) : await createLocalDb('album_baseline')
const imported = await connect(database)
try {
  const lines = ['BEGIN;']
  const summary = {}
  for (const table of TABLES) {
    const known = new Set((await baseline.query(`SELECT id FROM ${table}`)).rows.map(row => row.id))
    const added = (await imported.query(`SELECT id, to_jsonb(t)::text AS data FROM ${table} t ORDER BY id`)).rows.filter(row => !known.has(row.id))
    summary[table] = added.length
    for (let at = 0; at < added.length; at += 200) {
      const json = `[${added.slice(at, at + 200).map(row => row.data).join(',\n')}]`
      if (json.includes(QUOTE)) throw new Error(`Unexpected delimiter in ${table}`)
      lines.push(`INSERT INTO public.${table} SELECT * FROM jsonb_populate_recordset(NULL::public.${table}, ${QUOTE}${json}${QUOTE}::jsonb);`)
    }
  }
  lines.push('COMMIT;', '')
  await writeFile(out, lines.join('\n'))
  console.log(summary)
} finally {
  await imported.end()
  await baseline.end()
}
