// A throwaway local copy of the real catalogue: migrations plus supabase/snapshot.
// node scripts/importer/local-db.mjs [database]   (drops and recreates it; local servers only)
import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { Client } from 'pg'

const connect = async database => {
  const client = new Client({ host: '127.0.0.1', port: Number(process.env.PGPORT ?? 5432), database, user: process.env.PGUSER ?? 'postgres', password: process.env.PGPASSWORD })
  await client.connect()
  return client
}

export async function createLocalDb(database = 'album_pilot') {
  if (!/^album_[a-z_]+$/.test(database)) throw new Error('The database name must start with album_')
  const admin = await connect('postgres')
  await admin.query(`DROP DATABASE IF EXISTS ${database}`)
  await admin.query(`CREATE DATABASE ${database}`)
  await admin.end()
  const client = await connect(database)
  // Minimal stand-ins for the Supabase roles and auth schema.
  await client.query(`
    DO $$ BEGIN CREATE ROLE anon NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN CREATE ROLE authenticated NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    CREATE SCHEMA auth;
    CREATE TABLE auth.users (id uuid PRIMARY KEY);
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $f$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $f$;`)
  const root = new URL('../../supabase/', import.meta.url)
  for (const file of (await readdir(new URL('migrations/', root))).filter(f => f.endsWith('.sql')).sort()) {
    await client.query(await readFile(new URL(`migrations/${file}`, root), 'utf8'))
  }
  await client.query(await readFile(new URL('snapshot/catalog.sql', root), 'utf8'))
  await client.query('SET search_path = public')
  return client
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await (await createLocalDb(process.argv[2])).end()
  console.log('Local database ready.')
}
