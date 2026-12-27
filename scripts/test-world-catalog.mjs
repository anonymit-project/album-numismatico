// Checks for the F2-01 world catalogue model, run from test-postgres-schema.mjs.
import assert from 'node:assert/strict'

const count = async (client, sql, params) => (await client.query(`SELECT count(*)::int AS n FROM ${sql}`, params)).rows[0].n

/** Run with the production snapshot loaded: what the F2-01 backfill left in production. */
export async function assertBackfill(client) {
  assert.equal(await count(client, 'catalog_design WHERE denomination_id IS NULL'), 0)
  assert.equal(await count(client, "catalog_design WHERE validation_status = 'discovered'"), 0)
  assert.equal(await count(client, 'catalog_image WHERE image_kind IS NULL OR side IS NULL'), 0)
  assert.equal(await count(client, "catalog_issue_date WHERE date_type = 'dated_on_piece'"), 200)
  assert.equal(await count(client, "catalog_anomaly WHERE anomaly IN ('issue_denomination_mismatch','possible_duplicate_issue','year_before_currency')"), 0)
  assert.equal(await count(client, 'catalog_change_log'), 0, 'loading the snapshot is not history')
}

/** Run as the table owner inside the outer test transaction. */
export async function assertWorldModel(client, rejected) {
  const one = async (sql, params) => (await client.query(`${sql} RETURNING id`, params)).rows[0].id
  const issuer = await one("INSERT INTO issuer (name, issuer_type) VALUES ('World fixture', 'sovereign_state')")
  const currency = await one("INSERT INTO currency (name) VALUES ('Fixture yen')")
  const otherCurrency = await one("INSERT INTO currency (name) VALUES ('Fixture dollar')")
  const side = type => one('INSERT INTO design_side (side_type, description) VALUES ($1, $1)', [type])
  const note = await one("INSERT INTO denomination (currency_id, item_type, label) VALUES ($1, 'banknote', '1000')", [currency])
  const design = await one("INSERT INTO catalog_design (item_type, currency_id, primary_issuer_id, obverse_side_id, reverse_side_id) VALUES ('banknote', $1, $2, $3, $4)", [currency, issuer, await side('obverse'), await side('reverse')])

  await client.query('UPDATE catalog_design SET denomination_id = $1 WHERE id = $2', [note, design])
  const coin = await one("INSERT INTO denomination (currency_id, item_type, label) VALUES ($1, 'coin', '1000')", [currency])
  await rejected('UPDATE catalog_design SET denomination_id = $1 WHERE id = $2', '23503', [coin, design])

  const foreignSeries = await one("INSERT INTO catalog_series (issuer_id, currency_id, name) VALUES ($1, $2, 'D')", [issuer, otherCurrency])
  const issue = await one("INSERT INTO catalog_issue (design_id, currency_id, issuer_id, face_value_original, width_mm, height_mm) VALUES ($1, $2, $3, '1000', 150, 76)", [design, currency, issuer])
  await rejected('UPDATE catalog_issue SET series_id = $1 WHERE id = $2', '23503', [foreignSeries, issue])

  const variant = await one("INSERT INTO catalog_variant (design_id, catalog_issue_id, code, name, difference_type) VALUES ($1, $2, 'sig-a', 'Signature A', 'signature')", [design, issue])
  await rejected("INSERT INTO catalog_variant (design_id, catalog_issue_id, code, name, difference_type) VALUES ($1, $2, 'sig-a', 'again', 'signature')", '23505', [design, issue])

  // External identifiers are unique per system and protect the record they point to.
  const external = "INSERT INTO external_identifier (system, external_id, subject_type, subject_id) VALUES ('wikidata', 'Q1', 'catalog_variant', $1)"
  await client.query(external, [variant])
  await rejected(external, '23505', [variant])
  await rejected(external.replace('Q1', 'Q2'), '23503', [issue])
  await rejected('DELETE FROM catalog_variant WHERE id = $1', '23503', [variant])

  const source = await one("INSERT INTO catalog_source (title, source_type) VALUES ('World fixture', 'official_primary')")
  await client.query("INSERT INTO catalog_evidence (source_id, subject_type, subject_id) VALUES ($1, 'catalog_variant', $2)", [source, variant])
  await rejected("INSERT INTO catalog_evidence (source_id, subject_type, subject_id) VALUES ($1, 'catalog_candidate', $2)", '23514', [source, variant])

  // Re-running a batch cannot duplicate raw records.
  const connector = await one("INSERT INTO catalog_connector (code, access_type) VALUES ('fixture', 'api')")
  const run = await one("INSERT INTO catalog_ingestion_run (connector_id, parser_version) VALUES ($1, '1')", [connector])
  const record = 'INSERT INTO catalog_source_record (connector_id, first_run_id, external_id, content_sha256) VALUES ($1, $2, $3, $4)'
  await client.query(record, [connector, run, 'x', 'a'.repeat(64)])
  await rejected(record, '23505', [connector, run, 'x', 'a'.repeat(64)])

  await client.query("SELECT set_config('app.ingestion_run_id', $1, true)", [run])
  await client.query("UPDATE catalog_issue SET weight_g = 1 WHERE id = $1", [issue])
  const log = await client.query('SELECT ingestion_run_id, new_row->>\'weight_g\' AS weight FROM catalog_change_log WHERE row_id = $1', [issue])
  assert.deepEqual(log.rows, [{ ingestion_run_id: run, weight: '1.0000' }])

  // Specimens: several per owned design, private, and tied to that design.
  const user = '00000000-0000-4000-8000-0000000000c3'
  const stranger = '00000000-0000-4000-8000-0000000000d4'
  await client.query('INSERT INTO auth.users (id) VALUES ($1), ($2)', [user, stranger])
  const as = async id => {
    await client.query('RESET ROLE')
    await client.query('SET LOCAL ROLE authenticated')
    await client.query("SELECT set_config('request.jwt.claim.sub', $1, true)", [id])
  }
  await as(user)
  const entry = await one('INSERT INTO user_collection_entry (catalog_design_id) VALUES ($1)', [design])
  const specimen = 'INSERT INTO user_specimen (entry_id, catalog_design_id, catalog_variant_id) VALUES ($1, $2, $3)'
  await client.query(specimen, [entry, design, variant])
  await client.query(specimen, [entry, design, null])
  assert.equal(await count(client, 'catalog_variant WHERE id = $1', [variant]), 1)
  await rejected('SELECT * FROM catalog_candidate', '42501')
  await rejected('SELECT * FROM catalog_change_log', '42501')
  await rejected("UPDATE catalog_variant SET name = 'x'", '42501')
  await as(stranger)
  assert.equal(await count(client, 'user_specimen'), 0)
  await rejected(specimen, '23503', [entry, design, null])
  await as(user)
  await client.query('DELETE FROM user_collection_entry WHERE id = $1', [entry])
  assert.equal(await count(client, 'user_specimen'), 0)
  await client.query('RESET ROLE')
}
