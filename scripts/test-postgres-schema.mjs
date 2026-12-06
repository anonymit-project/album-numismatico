import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { Client } from 'pg'

const migration = await readFile(resolve('supabase/migrations/20261206000000_initial_catalog_schema.sql'), 'utf8')
const client = new Client({
  host: process.env.PGHOST ?? '127.0.0.1',
  port: Number(process.env.PGPORT ?? 5432),
  database: process.env.PGDATABASE ?? 'album_test',
  user: process.env.PGUSER ?? 'postgres',
  password: process.env.PGPASSWORD,
})

await client.connect()

async function rejected(sql, expectedCode) {
  await client.query('SAVEPOINT expected_rejection')
  let actual
  try {
    await client.query(sql)
  } catch (error) {
    actual = error
  }
  await client.query('ROLLBACK TO SAVEPOINT expected_rejection')
  await client.query('RELEASE SAVEPOINT expected_rejection')
  assert.equal(actual?.code, expectedCode, `expected PostgreSQL error ${expectedCode}; received ${actual?.code ?? 'success'}`)
}

try {
  await client.query('BEGIN')
  await client.query(migration)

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

  await client.query('ROLLBACK')
  console.log('PostgreSQL schema integration checks passed (six conceptual cases plus constraint failures).')
} catch (error) {
  await client.query('ROLLBACK').catch(() => {})
  throw error
} finally {
  await client.end()
}
