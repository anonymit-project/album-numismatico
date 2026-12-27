import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { Client } from 'pg'
import { assertBackfill, assertWorldModel } from './test-world-catalog.mjs'
import { assertOwnPieces } from './test-own-pieces.mjs'

const client = new Client({
  host: process.env.PGHOST ?? '127.0.0.1',
  port: Number(process.env.PGPORT ?? 5432),
  database: process.env.PGDATABASE ?? 'album_test',
  user: process.env.PGUSER ?? 'postgres',
  password: process.env.PGPASSWORD,
})

await client.connect()

// PostgreSQL CI does not run the Supabase stack. These minimal roles/auth objects
// emulate the Supabase SQL contract for RLS tests; they do not test OAuth or Auth itself.
await client.query(`
  DO $$ BEGIN CREATE ROLE anon NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE ROLE authenticated NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
`)

async function rejected(sql, expectedCode, params = []) {
  await client.query('SAVEPOINT expected_rejection')
  let actual
  try {
    await client.query(sql, params)
  } catch (error) {
    actual = error
  }
  await client.query('ROLLBACK TO SAVEPOINT expected_rejection')
  await client.query('RELEASE SAVEPOINT expected_rejection')
  assert.equal(actual?.code, expectedCode, `expected PostgreSQL error ${expectedCode}; received ${actual?.code ?? 'success'}`)
}

try {
  await client.query('BEGIN')
  await client.query(`
    CREATE SCHEMA auth;
    CREATE TABLE auth.users (id uuid PRIMARY KEY);
    CREATE FUNCTION auth.uid() RETURNS uuid
      LANGUAGE sql STABLE
      AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    GRANT USAGE ON SCHEMA auth TO authenticated;
    GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated;
    CREATE SCHEMA storage;
    CREATE TABLE storage.buckets (id text PRIMARY KEY, name text NOT NULL, public boolean NOT NULL, file_size_limit bigint, allowed_mime_types text[]);
    CREATE TABLE storage.objects (bucket_id text NOT NULL REFERENCES storage.buckets(id), name text NOT NULL, PRIMARY KEY (bucket_id, name));
    ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
    GRANT USAGE ON SCHEMA storage TO authenticated, anon;
    GRANT SELECT, INSERT, DELETE ON storage.objects TO authenticated, anon;
  `)
  const migrationDirectory = resolve('supabase/migrations')
  const migrationFiles = (await readdir(migrationDirectory)).filter(file => file.endsWith('.sql')).sort()
  assert.ok(migrationFiles.length > 0, 'at least one SQL migration must exist')
  for (const file of migrationFiles) {
    await client.query(await readFile(resolve(migrationDirectory, file), 'utf8'))
  }

  // The production catalogue snapshot must load into an empty migrated database.
  await client.query('SAVEPOINT snapshot')
  await client.query(await readFile(resolve('supabase/snapshot/catalog.sql'), 'utf8'))
  const loaded = await client.query('SELECT (SELECT count(*) FROM catalog_design)::int AS designs, (SELECT count(*) FROM catalog_image)::int AS images, (SELECT count(*) FROM user_collection_entry)::int AS entries')
  assert.deepEqual(loaded.rows[0], { designs: 68, images: 60, entries: 0 })
  await assertBackfill(client)
  await client.query('ROLLBACK TO SAVEPOINT snapshot')

  const source = await client.query(`INSERT INTO catalog_source (title, source_type) VALUES ('F1-02 structural fixture', 'official_institutional') RETURNING id`)
  const createIssuer = async (name, issuer_type = 'sovereign_state') => (await client.query('INSERT INTO issuer (name, issuer_type) VALUES ($1, $2) RETURNING id', [name, issuer_type])).rows[0].id
  const createAuthority = async name => (await client.query("INSERT INTO monetary_authority (name, authority_type) VALUES ($1, 'central_bank') RETURNING id", [name])).rows[0].id
  const createCurrency = async (name, code) => (await client.query('INSERT INTO currency (name, iso4217_code) VALUES ($1, $2) RETURNING id', [name, code])).rows[0].id
  const createDesignAndIssue = async ({ issuerId, currencyId, year, face, numerator = null, denominator = null, intent = null }) => {
    const obverse = (await client.query("INSERT INTO design_side (side_type, description) VALUES ('obverse', 'fixture obverse') RETURNING id")).rows[0].id
    const reverse = (await client.query("INSERT INTO design_side (side_type, description) VALUES ('reverse', 'fixture reverse') RETURNING id")).rows[0].id
    const design = (await client.query('INSERT INTO catalog_design (item_type, currency_id, primary_issuer_id, obverse_side_id, reverse_side_id) VALUES ($1, $2, $3, $4, $5) RETURNING id', ['coin', currencyId, issuerId, obverse, reverse])).rows[0].id
    return (await client.query('INSERT INTO catalog_issue (design_id, currency_id, issuer_id, year, circulation_intent, face_value_original, face_value_numerator, face_value_denominator) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id', [design, currencyId, issuerId, year, intent, face, numerator, denominator])).rows[0].id
  }

  // Andorra: de-facto uses remain distinct from official use/authorized coinage;
  // a nominal diner amount does not require inventing a currency or rational value.
  const andorra = await createIssuer('Andorra')
  await client.query("INSERT INTO issuer_alias (issuer_id,alias,language) VALUES ($1,'Principality of Andorra','en')", [andorra])
  const esp = await createCurrency('Spanish peseta', 'ESP')
  const frf = await createCurrency('French franc', 'FRF')
  const eur = await createCurrency('Euro', 'EUR')
  await client.query("INSERT INTO issuer_currency (issuer_id,currency_id,role,use_basis) VALUES ($1,$2,'uses','de_facto'),($1,$3,'uses','de_facto'),($1,$4,'uses','official'),($1,$4,'has_authorized_coinage',NULL)", [andorra, esp, frf, eur])
  assert.equal((await client.query("SELECT count(*)::int AS count FROM currency WHERE lower(name) LIKE '%diner%' OR iso4217_code='DIN'")).rows[0].count, 0)
  await rejected(`INSERT INTO issuer_currency (issuer_id,currency_id,role,use_basis) VALUES ('${andorra}','${eur}','legally_issues','de_facto')`, '23514')

  // Cuba: CUP and CUC remain separate; replacement does not require a conversion factor.
  const cuba = await createIssuer('Cuba')
  const cup = await createCurrency('Cuban peso', 'CUP')
  const cuc = await createCurrency('Cuban convertible peso', 'CUC')
  await client.query("INSERT INTO issuer_currency (issuer_id,currency_id,role,use_basis) VALUES ($1,$2,'uses','official'),($1,$3,'uses','official')", [cuba, cup, cuc])
  await client.query("INSERT INTO currency_transition (from_currency_id,to_currency_id,transition_type) VALUES ($1,$2,'replacement')", [cuc, cup])

  // Ecuador: exact destination/source factor and non-circulating intention are representable.
  const ecuador = await createIssuer('Ecuador')
  const ecs = await createCurrency('Ecuadorian sucre', null)
  const usd = await createCurrency('United States dollar', 'USD')
  await client.query("INSERT INTO currency_transition (from_currency_id,to_currency_id,transition_type,factor_numerator,factor_denominator) VALUES ($1,$2,'replacement',1,25000)", [ecs, usd])
  await createDesignAndIssue({ issuerId: ecuador, currencyId: usd, year: 2000, face: '50 centavos', numerator: 50, denominator: 100 })
  const sucreIssue = await createDesignAndIssue({ issuerId: ecuador, currencyId: ecs, year: 2000, face: '1 sucre', intent: 'not_intended_for_circulation' })
  await client.query("INSERT INTO catalog_evidence (source_id,subject_type,subject_id,verification_status) VALUES ($1,'catalog_issue',$2,'partially_verified')", [source.rows[0].id, sucreIssue])
  await rejected(`DELETE FROM catalog_issue WHERE id='${sucreIssue}'`, '23503')
  const ecb = await createAuthority('Central Bank of Ecuador')
  await client.query("INSERT INTO catalog_issue_monetary_authority (catalog_issue_id,monetary_authority_id,role) VALUES ($1,$2,'operational_issuer')", [sucreIssue, ecb])

  // Euro: an authority may have separate legal and operational attribution per issue.
  const spain = await createIssuer('Spain')
  const euroIssue = await createDesignAndIssue({ issuerId: spain, currencyId: eur, year: 2002, face: '1 euro', numerator: 1, denominator: 1 })
  const ecbEu = await createAuthority('European Central Bank')
  await client.query("INSERT INTO catalog_issue_monetary_authority (catalog_issue_id,monetary_authority_id,role) VALUES ($1,$2,'legal_issuer'),($1,$2,'operational_issuer')", [euroIssue, ecbEu])
  await rejected(`UPDATE catalog_issue SET face_value_denominator=0 WHERE id='${euroIssue}'`, '23514')

  // XOF/XAF: distinct currencies and authorities; no transition is implied.
  const senegal = await createIssuer('Senegal')
  const xof = await createCurrency('West African CFA franc', 'XOF')
  const xaf = await createCurrency('Central African CFA franc', 'XAF')
  const bceao = await createAuthority('BCEAO')
  const beac = await createAuthority('BEAC')
  await client.query("INSERT INTO monetary_authority_currency (monetary_authority_id,currency_id,role) VALUES ($1,$2,'banknote_issuer'),($3,$4,'banknote_issuer')", [bceao, xof, beac, xaf])
  await client.query("INSERT INTO issuer_currency (issuer_id,currency_id,role,use_basis) VALUES ($1,$2,'uses','official')", [senegal, xof])
  assert.equal((await client.query('SELECT count(*)::int AS count FROM currency_transition WHERE (from_currency_id=$1 AND to_currency_id=$2) OR (from_currency_id=$2 AND to_currency_id=$1)', [xof, xaf])).rows[0].count, 0)

  // Peseta: rational exact factor is destination EUR units per source ESP unit.
  await client.query("INSERT INTO currency_transition (from_currency_id,to_currency_id,transition_type,factor_numerator,factor_denominator) VALUES ($1,$2,'replacement',500,83193)", [esp, eur])
  assert.equal((await client.query("SELECT factor_numerator || '/' || factor_denominator AS factor FROM currency_transition WHERE from_currency_id=$1 AND to_currency_id=$2", [esp, eur])).rows[0].factor, '500/83193')

  // Core rejection checks: closed vocabularies, exact rational integrity, references,
  // directed transitions and evidence targets are enforced by PostgreSQL itself.
  await rejected("INSERT INTO currency (name,iso4217_code) VALUES ('Invalid','EURO')", '23514')
  await rejected(`INSERT INTO currency_transition (from_currency_id,to_currency_id,transition_type,factor_numerator,factor_denominator) VALUES ('${eur}','${eur}','replacement',1,0)`, '23514')
  await rejected(`INSERT INTO catalog_evidence (source_id,subject_type,subject_id) VALUES ('${source.rows[0].id}','catalog_issue','00000000-0000-0000-0000-000000000099')`, '23503')
  await rejected("INSERT INTO currency_status_event (event_type,subject_type,subject_id,date_precision) VALUES ('legal_tender_started','currency','00000000-0000-0000-0000-000000000099','unknown')", '23503')
  await rejected("INSERT INTO design_side (side_type,description) VALUES ('mint','not an approved side')", '23514')

  // RLS isolation: two authenticated identities cannot read or mutate each other's rows.
  const userA = '10000000-0000-4000-8000-000000000001'
  const userB = '20000000-0000-4000-8000-000000000002'
  await client.query('INSERT INTO auth.users (id) VALUES ($1), ($2)', [userA, userB])

  const rlsObverse = (await client.query("INSERT INTO design_side (side_type,description) VALUES ('obverse','RLS fixture obverse') RETURNING id")).rows[0].id
  const rlsReverse = (await client.query("INSERT INTO design_side (side_type,description) VALUES ('reverse','RLS fixture reverse') RETURNING id")).rows[0].id
  const rlsDesign = (await client.query(
    'INSERT INTO catalog_design (item_type,currency_id,primary_issuer_id,obverse_side_id,reverse_side_id) VALUES ($1,$2,$3,$4,$5) RETURNING id',
    ['coin', eur, spain, rlsObverse, rlsReverse],
  )).rows[0].id

  const rlsIssueA = (await client.query(
    "INSERT INTO catalog_issue (design_id,currency_id,issuer_id,year,face_value_original) VALUES ($1,$2,$3,2025,'1 euro') RETURNING id",
    [rlsDesign, eur, spain],
  )).rows[0].id
  const rlsIssueB = (await client.query(
    "INSERT INTO catalog_issue (design_id,currency_id,issuer_id,year,face_value_original) VALUES ($1,$2,$3,2026,'1 euro') RETURNING id",
    [rlsDesign, eur, spain],
  )).rows[0].id

  await client.query('SET LOCAL ROLE authenticated')
  const setIdentity = async id => client.query("SELECT set_config('request.jwt.claim.sub', $1, true)", [id])

  await setIdentity(userA)
  const ownedA = await client.query(
    'INSERT INTO user_collection_entry (catalog_design_id) VALUES ($1) RETURNING owner_id',
    [rlsDesign],
  )
  assert.equal(ownedA.rows[0].owner_id, userA, 'owner_id defaults to auth.uid()')
  await rejected(
    'INSERT INTO user_collection_entry (catalog_design_id) VALUES ($1)',
    '23505',
    [rlsDesign],
  )

  await rejected(
    'INSERT INTO user_collection_entry (catalog_design_id,catalog_issue_id) VALUES ($1,$2)',
    '23505',
    [rlsDesign, rlsIssueA],
  )
  await rejected(
    'INSERT INTO user_collection_entry (catalog_design_id,catalog_issue_id) VALUES ($1,$2)',
    '23505',
    [rlsDesign, rlsIssueB],
  )
  await client.query('INSERT INTO user_profile (language) VALUES ($1)', ['es'])
  await client.query("INSERT INTO user_preferences DEFAULT VALUES")

  await setIdentity(userB)
  const ownedB = await client.query(
    'INSERT INTO user_collection_entry (catalog_design_id) VALUES ($1) RETURNING owner_id',
    [rlsDesign],
  )
  assert.equal(ownedB.rows[0].owner_id, userB)
  await client.query('INSERT INTO user_profile (language) VALUES ($1)', ['en'])
  await client.query("INSERT INTO user_preferences DEFAULT VALUES")

  await setIdentity(userA)
  assert.equal((await client.query('SELECT id FROM user_collection_entry')).rowCount, 1)
  assert.equal((await client.query('SELECT owner_id FROM user_profile')).rows[0].owner_id, userA)
  assert.equal((await client.query('SELECT owner_id FROM user_preferences')).rows[0].owner_id, userA)
  assert.equal((await client.query('SELECT id FROM issuer')).rowCount > 0, true, 'authenticated users can read the shared catalogue')
  assert.equal((await client.query('UPDATE user_collection_entry SET notes=$1 WHERE owner_id=$2', ['tamper', userB])).rowCount, 0)
  assert.equal((await client.query('DELETE FROM user_collection_entry WHERE owner_id=$1', [userB])).rowCount, 0)
  assert.equal((await client.query('UPDATE user_collection_entry SET notes=$1 WHERE owner_id=$2', ['owned update', userA])).rowCount, 1)
  await rejected('INSERT INTO user_profile (owner_id) VALUES ($1)', '42501', [userB])
  await rejected("INSERT INTO issuer (name,issuer_type) VALUES ('Untrusted client write','sovereign_state')", '42501')

  await setIdentity(userB)
  assert.equal((await client.query('SELECT id FROM user_collection_entry')).rowCount, 1)
  await rejected(
    'INSERT INTO user_collection_entry (catalog_design_id,catalog_issue_id) VALUES ($1,$2)',
    '23505',
    [rlsDesign, rlsIssueB],
  )
  assert.equal((await client.query('SELECT id FROM user_collection_entry')).rowCount, 1)
  assert.equal((await client.query('SELECT owner_id FROM user_profile')).rows[0].owner_id, userB)
  assert.equal((await client.query('SELECT owner_id FROM user_preferences')).rows[0].owner_id, userB)

  await client.query('RESET ROLE')
  await client.query('SET LOCAL ROLE anon')
  await rejected('SELECT * FROM user_collection_entry', '42501')
  await rejected('SELECT * FROM issuer', '42501')
  await client.query('RESET ROLE')

  // Deleting an Auth user cascades only that user's private records.
  await client.query('DELETE FROM auth.users WHERE id=$1', [userA])
  assert.equal((await client.query('SELECT count(*)::int AS count FROM user_collection_entry WHERE owner_id=$1', [userA])).rows[0].count, 0)
  assert.equal((await client.query('SELECT count(*)::int AS count FROM user_profile WHERE owner_id=$1', [userA])).rows[0].count, 0)
  assert.equal((await client.query('SELECT count(*)::int AS count FROM user_preferences WHERE owner_id=$1', [userA])).rows[0].count, 0)

  await assertWorldModel(client, rejected)
  await assertOwnPieces(client, rejected)

  await client.query('ROLLBACK')
  console.log('PostgreSQL schema, logical collection uniqueness, and two-user RLS isolation checks passed.')
} catch (error) {
  await client.query('ROLLBACK').catch(() => {})
  throw error
} finally {
  await client.end()
}
