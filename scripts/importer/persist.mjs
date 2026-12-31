// Staging (catalog_connector / run / source_record / candidate) and publication.
import { createHash } from 'node:crypto'

export const PARSER_VERSION = '1'
const stable = value => Array.isArray(value) ? value.map(stable)
  : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])])) : value
export const contentHash = payload => createHash('sha256').update(JSON.stringify(stable(payload))).digest('hex')

const row = async (db, sql, params) => (await db.query(sql, params)).rows[0]
const insert = async (db, table, values) => {
  const columns = Object.keys(values)
  return (await row(db, `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING id`, Object.values(values))).id
}

/** What is already catalogued, as needed for deduplication. */
export async function loadCatalogue(db) {
  const identifiers = await db.query('SELECT system, external_id FROM external_identifier')
  const issues = await db.query(`SELECT s.iso3166_1_alpha2 AS alpha2, d.item_type AS "itemType", c.iso4217_code AS iso4217,
      i.face_value_numerator::float AS numerator, i.face_value_denominator::float AS denominator, i.year,
      -- Hand curated rows have no issue_type yet, but their description says so.
      coalesce(i.issue_type, CASE WHEN d.description ILIKE '%conmemorativ%' THEN 'commemorative' END) AS "issueType"
    FROM catalog_issue i JOIN catalog_design d ON d.id = i.design_id JOIN issuer s ON s.id = i.issuer_id JOIN currency c ON c.id = i.currency_id
    WHERE i.face_value_numerator IS NOT NULL`)
  return { identifiers: new Set(identifiers.rows.map(r => `${r.system}:${r.external_id}`)), issues: issues.rows }
}

export async function startRun(db, connector) {
  const known = await row(db, 'SELECT id, source_id FROM catalog_connector WHERE code = $1', [connector.code])
  let sourceId = known?.source_id
  let connectorId = known?.id
  if (!known) {
    sourceId = await insert(db, 'catalog_source', { title: connector.title, publisher: connector.publisher, reference_uri: connector.reference_uri,
      source_type: connector.source_type, license_notes: connector.license_notes, consulted_on: new Date() })
    connectorId = await insert(db, 'catalog_connector', { code: connector.code, source_id: sourceId, access_type: connector.access_type, usage_policy: connector.usage_policy, enabled: true })
  }
  const runId = await insert(db, 'catalog_ingestion_run', { connector_id: connectorId, parser_version: PARSER_VERSION })
  return { runId, connectorId, sourceId, connector }
}

export const finishRun = (db, run, counts, error) => db.query('UPDATE catalog_ingestion_run SET finished_at = now(), status = $2, counts = $3, error_summary = $4 WHERE id = $1',
  [run.runId, error ? 'failed' : counts.failed ? 'partial' : 'succeeded', counts, error ?? null])

/** Stores the raw record and the proposal. The same content never enters twice. */
export async function stage(db, run, record, decision) {
  const sha = contentHash(record.payload)
  const inserted = await row(db, `INSERT INTO catalog_source_record (connector_id, first_run_id, external_id, uri, content_sha256, payload)
    VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (connector_id, external_id, content_sha256) DO NOTHING RETURNING id`,
    [run.connectorId, run.runId, record.external_id, record.uri, sha, record.payload])
  const recordId = inserted?.id ?? (await row(db, 'SELECT id FROM catalog_source_record WHERE connector_id=$1 AND external_id=$2 AND content_sha256=$3', [run.connectorId, record.external_id, sha])).id

  let { status, reason } = decision
  if (status === 'published' && inserted) {
    const previous = await row(db, 'SELECT count(*)::int AS n FROM catalog_source_record WHERE connector_id=$1 AND external_id=$2', [run.connectorId, record.external_id])
    if (previous.n > 1) [status, reason] = ['in_review', 'la fuente ha cambiado desde que se publicó']
  }
  const candidate = await row(db, `INSERT INTO catalog_candidate (source_record_id, entity_type, dedup_key, normalized, status, confidence, review_reason)
    VALUES ($1,'catalog_design',$2,$3,$4,$5,$6)
    ON CONFLICT (source_record_id, entity_type, dedup_key) DO UPDATE SET normalized = EXCLUDED.normalized,
      status = CASE WHEN catalog_candidate.status IN ('published','rejected') THEN catalog_candidate.status ELSE EXCLUDED.status END,
      confidence = EXCLUDED.confidence, review_reason = EXCLUDED.review_reason, updated_at = now()
    RETURNING id, status`, [recordId, decision.key, decision.item, status, decision.confidence, reason])
  return { recordId, candidateId: candidate.id, status: candidate.status, isNew: Boolean(inserted) }
}

export async function stageImage(db, recordId, image) {
  const complete = image.license && image.author && image.side
  await db.query(`INSERT INTO catalog_candidate (source_record_id, entity_type, dedup_key, normalized, status, review_reason)
    VALUES ($1,'catalog_image',$2,$3,$4,$5) ON CONFLICT (source_record_id, entity_type, dedup_key) DO NOTHING`,
    [recordId, image.sha1 ?? image.file, image, complete ? 'pending_review' : 'pending_normalization',
      complete ? 'falta revisión visual' : 'sin licencia, autoría o cara identificada'])
}

// A row already tied to another Wikidata item is a different thing, whatever it is called.
const unclaimed = (subjectType, qid) => qid
  ? `AND NOT EXISTS (SELECT 1 FROM external_identifier e WHERE e.system = 'wikidata' AND e.subject_type = '${subjectType}' AND e.subject_id = x.id)`
  : ''

async function findOrCreate(db, { subjectType, identifier, find, create }) {
  if (identifier) {
    const known = await row(db, 'SELECT subject_id AS id FROM external_identifier WHERE system=$1 AND external_id=$2 AND subject_type=$3', [identifier.system, identifier.id, subjectType])
    if (known) return known.id
  }
  const found = await row(db, find[0], find[1])
  const id = found?.id ?? await create()
  if (identifier) await db.query('INSERT INTO external_identifier (system, external_id, subject_type, subject_id) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING', [identifier.system, identifier.id, subjectType, id])
  return id
}

// The common side of a euro value is shared by every country. It was redrawn in 2007, so take the one
// catalogued closest to the piece's year, or the current one when the year is unknown.
const commonSide = async (db, currencyId, numerator, denominator, year) => (await row(db, `SELECT d.reverse_side_id AS id
  FROM catalog_design d JOIN catalog_issue i ON i.design_id = d.id
  WHERE d.item_type = 'coin' AND d.currency_id = $1 AND i.face_value_numerator * $3 = i.face_value_denominator * $2
  ORDER BY abs(i.year - $4::int) NULLS LAST, i.year DESC NULLS LAST, d.id LIMIT 1`, [currencyId, numerator, denominator, year]))?.id

const IMAGE_TERMS = {
  author: 'Banco Central Europeo (autor de la fotografía no indicado)', attribution: 'Banco Central Europeo',
  license: 'Copyright BCE; reproducción fiel citando la fuente', restrictions: 'Uso privado sin redistribución; no equivale a autorización del Tesoro.',
}

export async function publish(db, run, { candidateId, decision, reviewed = {} }) {
  const { item } = decision
  const issuerId = await findOrCreate(db, {
    subjectType: 'issuer', identifier: item.issuer.qid && { system: 'wikidata', id: item.issuer.qid },
    find: [`SELECT id FROM issuer x WHERE (iso3166_1_alpha2 = $1 OR lower(name) = lower($2)) ${unclaimed('issuer', item.issuer.qid)}`, [item.issuer.alpha2 ?? null, item.issuer.name]],
    create: () => insert(db, 'issuer', { name: item.issuer.name, issuer_type: item.issuer.type ?? (item.issuer.sovereign === false ? 'other' : 'sovereign_state'),
      iso3166_1_alpha2: item.issuer.alpha2 ?? null, iso3166_1_alpha3: item.issuer.alpha3 ?? null }),
  })
  const currencyId = await findOrCreate(db, {
    subjectType: 'currency', identifier: item.currency.qid && { system: 'wikidata', id: item.currency.qid },
    find: [`SELECT id FROM currency x WHERE (iso4217_code = $1 OR (lower(name) = lower($2) AND $1::text IS NULL AND iso4217_code IS NULL)) ${unclaimed('currency', item.currency.qid)}`, [item.currency.iso4217 ?? null, item.currency.name]],
    create: () => insert(db, 'currency', { name: item.currency.name, iso4217_code: item.currency.iso4217 ?? null, valid_from: item.currency.inception ?? null }),
  })
  const { numerator, denominator } = item.face
  const faceLabel = item.face.label ?? `${item.face.amount} ${item.currency.name}`
  const denominationId = await findOrCreate(db, {
    subjectType: 'denomination',
    find: ['SELECT id FROM denomination WHERE currency_id=$1 AND item_type=$2 AND (value_numerator * $4 = value_denominator * $3 OR label = $5)', [currencyId, item.itemType, numerator, denominator, faceLabel]],
    create: () => insert(db, 'denomination', { currency_id: currencyId, item_type: item.itemType, label: faceLabel, value_numerator: numerator, value_denominator: denominator }),
  })

  const side = (side_type, name, description) => insert(db, 'design_side', { side_type, description: description ?? `${name} de «${item.title}» (sin descripción en la fuente)` })
  const obverseId = await side('obverse', 'Anverso', item.obverseDescription)
  const reverseId = (item.commonReverse && await commonSide(db, currencyId, numerator, denominator, item.yearFrom))
    || await side('reverse', 'Reverso', item.reverseDescription)
  const designId = await insert(db, 'catalog_design', {
    item_type: item.itemType, currency_id: currencyId, primary_issuer_id: issuerId, denomination_id: denominationId,
    obverse_side_id: obverseId, reverse_side_id: reverseId,
    description: item.title, validation_status: decision.status, confidence: decision.confidence,
  })
  const fields = {
    year: item.yearFrom !== null && item.yearFrom === item.yearTo ? item.yearFrom : null,
    issue_type: item.issueType, mintage: item.mintage, metal: item.material, weight_g: item.weightG, diameter_mm: item.diameterMm,
    thickness_mm: item.thicknessMm, width_mm: item.widthMm, height_mm: item.heightMm, shape: item.shape,
  }
  const issueId = await insert(db, 'catalog_issue', { design_id: designId, currency_id: currencyId, issuer_id: issuerId, face_value_original: faceLabel,
    face_value_numerator: numerator, face_value_denominator: denominator, ...fields, validation_status: decision.status, confidence: decision.confidence })

  if (item.issueDate) {
    await insert(db, 'catalog_issue_date', { catalog_issue_id: issueId, date_type: 'issued', year_from: item.yearFrom, year_to: item.yearTo,
      date_from: item.issueDate.date, date_precision: item.issueDate.precision, original_text: item.issueDate.original })
  } else if (item.yearFrom !== null) {
    await insert(db, 'catalog_issue_date', { catalog_issue_id: issueId, date_type: 'issued', year_from: item.yearFrom, year_to: item.yearTo,
      date_precision: item.yearFrom === item.yearTo ? 'year' : 'period' })
  }
  for (const name of item.producers) {
    const type = item.itemType === 'coin' ? 'mint' : 'printer'
    const producerId = await findOrCreate(db, { subjectType: 'producer',
      find: ['SELECT id FROM producer WHERE lower(name)=lower($1) AND producer_type=$2', [name, type]],
      create: () => insert(db, 'producer', { name, producer_type: type }) })
    await db.query('INSERT INTO catalog_issue_producer (catalog_issue_id, producer_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [issueId, producerId])
  }

  const verification = run.connector.official ? 'verified' : 'unverified'
  const evidence = (subject_type, subject_id, field_name, excerpt) => insert(db, 'catalog_evidence', {
    source_id: run.sourceId, subject_type, subject_id, field_name, excerpt, locator: item.uri, verification_status: verification })
  await evidence('catalog_design', designId, null, item.title)
  await evidence('catalog_issue', issueId, null, faceLabel)
  for (const [field, value] of Object.entries(fields)) if (value !== null) await evidence('catalog_issue', issueId, field, String(value))

  // Only pictures someone has looked at (reviewed-images.json) enter the album.
  for (const picture of item.officialImages ?? []) {
    const checked = reviewed[picture.url]
    // `only` names the one record a picture belongs to when the source reuses it on another.
    if (!checked || (checked.only && checked.only !== item.title)) continue
    const imageId = await insert(db, 'catalog_image', { catalog_issue_id: issueId, storage_uri: picture.url, reference_uri: picture.referenceUri ?? item.uri, ...(picture.terms ?? item.imageTerms ?? IMAGE_TERMS),
      license_verified_on: checked.reviewedOn, side: picture.side, image_kind: 'official_image', image_scope: 'issue_specific',
      width_px: checked.width, height_px: checked.height, content_sha256: checked.sha256, validation_status: checked.status ?? 'validated', confidence: checked.confidence ?? 'high' })
    for (const [field, value] of [['image_type', 'official_image'], ['design_side_id', picture.side === 'reverse' ? reverseId : obverseId], ['image_scope', 'issue_specific']]) {
      // The app only places a picture whose side is verified: here, by the source's own front/back order.
      await insert(db, 'catalog_evidence', { source_id: run.sourceId, subject_type: 'catalog_image', subject_id: imageId, field_name: field, excerpt: value,
        locator: picture.referenceUri ?? item.uri, verification_status: picture.terms ? 'verified' : verification })
    }
  }
  for (const { system, id } of item.identifiers) {
    await db.query('INSERT INTO external_identifier (system, external_id, subject_type, subject_id, uri) VALUES ($1,$2,$3,$4,$5)',
      [system, id, 'catalog_design', designId, system === run.connector.code ? item.uri : null])
  }
  await db.query("UPDATE catalog_candidate SET status='published', matched_subject_id=$2, updated_at=now() WHERE id=$1", [candidateId, designId])
  return designId
}
