-- F2-01: world catalogue model (D-049). Strictly additive: no row or column is removed
-- and the current album keeps reading the same tables. See docs/WORLD_CATALOG_MODEL.md.

-- ---------------------------------------------------------------------------
-- Hierarchy: issuer -> currency -> denomination -> series -> issue -> variant
-- ---------------------------------------------------------------------------
CREATE TABLE issuer_relation (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_issuer_id uuid NOT NULL REFERENCES issuer(id) ON DELETE RESTRICT,
  to_issuer_id uuid NOT NULL REFERENCES issuer(id) ON DELETE RESTRICT,
  relation_type text NOT NULL CHECK (relation_type IN ('succeeded_by','dependency_of','member_of','part_of')),
  valid_from date,
  valid_to date,
  CHECK (from_issuer_id <> to_issuer_id),
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to > valid_from)
);

CREATE TABLE denomination (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  currency_id uuid NOT NULL REFERENCES currency(id) ON DELETE RESTRICT,
  item_type text NOT NULL CHECK (item_type IN ('coin','banknote')),
  label text NOT NULL CHECK (btrim(label) <> ''),
  value_numerator bigint CHECK (value_numerator > 0),
  value_denominator bigint CHECK (value_denominator > 0),
  CHECK ((value_numerator IS NULL) = (value_denominator IS NULL)),
  UNIQUE (currency_id, item_type, label),
  UNIQUE (id, currency_id, item_type)
);

CREATE TABLE catalog_series (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issuer_id uuid NOT NULL REFERENCES issuer(id) ON DELETE RESTRICT,
  currency_id uuid NOT NULL REFERENCES currency(id) ON DELETE RESTRICT,
  name text NOT NULL CHECK (btrim(name) <> ''),
  year_from integer CHECK (year_from BETWEEN 1 AND 9999),
  year_to integer CHECK (year_to BETWEEN 1 AND 9999),
  CHECK (year_to IS NULL OR year_from IS NULL OR year_to >= year_from),
  UNIQUE (issuer_id, currency_id, name),
  UNIQUE (id, issuer_id, currency_id)
);

CREATE TABLE producer (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (btrim(name) <> ''),
  producer_type text NOT NULL CHECK (producer_type IN ('mint','printer')),
  issuer_id uuid REFERENCES issuer(id) ON DELETE RESTRICT
);

ALTER TABLE catalog_design
  ADD COLUMN denomination_id uuid,
  ADD COLUMN validation_status text NOT NULL DEFAULT 'discovered',
  ADD COLUMN confidence text,
  ADD CONSTRAINT catalog_design_denomination_fk
    FOREIGN KEY (denomination_id, currency_id, item_type)
    REFERENCES denomination(id, currency_id, item_type) ON DELETE RESTRICT;

ALTER TABLE design_side
  ADD COLUMN designer text,
  ADD COLUMN legend text;

ALTER TABLE catalog_issue
  ADD COLUMN series_id uuid,
  ADD COLUMN issue_type text CHECK (issue_type IN ('circulation','commemorative','collector','pattern','other')),
  ADD COLUMN weight_g numeric(10,4) CHECK (weight_g > 0),
  ADD COLUMN thickness_mm numeric(9,3) CHECK (thickness_mm > 0),
  ADD COLUMN width_mm numeric(9,3) CHECK (width_mm > 0),
  ADD COLUMN height_mm numeric(9,3) CHECK (height_mm > 0),
  ADD COLUMN shape text,
  ADD COLUMN edge_description text,
  ADD COLUMN validation_status text NOT NULL DEFAULT 'discovered',
  ADD COLUMN confidence text,
  ADD CONSTRAINT catalog_issue_series_fk
    FOREIGN KEY (series_id, issuer_id, currency_id)
    REFERENCES catalog_series(id, issuer_id, currency_id) ON DELETE RESTRICT;

CREATE TABLE catalog_issue_producer (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  catalog_issue_id uuid NOT NULL REFERENCES catalog_issue(id) ON DELETE RESTRICT,
  producer_id uuid NOT NULL REFERENCES producer(id) ON DELETE RESTRICT,
  mark text,
  UNIQUE NULLS NOT DISTINCT (catalog_issue_id, producer_id, mark)
);

-- catalog_issue.year stays as the year the piece is catalogued under; every other date
-- is stated here with its meaning, precision and original wording.
CREATE TABLE catalog_issue_date (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  catalog_issue_id uuid NOT NULL REFERENCES catalog_issue(id) ON DELETE RESTRICT,
  date_type text NOT NULL CHECK (date_type IN ('dated_on_piece','minted','printed','issued','circulated','legal_tender_start','legal_tender_end','withdrawn','demonetized')),
  year_from integer CHECK (year_from BETWEEN 1 AND 9999),
  year_to integer CHECK (year_to BETWEEN 1 AND 9999),
  date_from date,
  date_to date,
  date_precision text NOT NULL CHECK (date_precision IN ('day','month','year','period','approximate','unknown')),
  calendar text NOT NULL DEFAULT 'gregorian',
  original_text text,
  CHECK (year_to IS NULL OR year_from IS NULL OR year_to >= year_from),
  CHECK (date_to IS NULL OR date_from IS NULL OR date_to >= date_from)
);
CREATE INDEX catalog_issue_date_issue_idx ON catalog_issue_date(catalog_issue_id, date_type);

-- A variant belongs to a design and, optionally, to one of that design's issues. Side
-- columns are only set when that side differs from the design's side.
CREATE TABLE catalog_variant (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  design_id uuid NOT NULL REFERENCES catalog_design(id) ON DELETE RESTRICT,
  catalog_issue_id uuid,
  code text NOT NULL CHECK (btrim(code) <> ''),
  name text NOT NULL CHECK (btrim(name) <> ''),
  difference_type text NOT NULL CHECK (difference_type IN ('mint_mark','die','edge','legend','composition','signature','mint_error','other')),
  description text,
  obverse_side_id uuid REFERENCES design_side(id) ON DELETE RESTRICT,
  reverse_side_id uuid REFERENCES design_side(id) ON DELETE RESTRICT,
  validation_status text NOT NULL DEFAULT 'discovered',
  confidence text,
  FOREIGN KEY (catalog_issue_id, design_id) REFERENCES catalog_issue(id, design_id) ON DELETE RESTRICT,
  UNIQUE NULLS NOT DISTINCT (design_id, catalog_issue_id, code),
  UNIQUE (id, design_id)
);

-- ---------------------------------------------------------------------------
-- Images: what the file is, which side it shows and how good it is
-- ---------------------------------------------------------------------------
ALTER TABLE catalog_image
  ADD COLUMN catalog_variant_id uuid REFERENCES catalog_variant(id) ON DELETE RESTRICT,
  ADD COLUMN side text CHECK (side IN ('obverse','reverse','edge','other')),
  ADD COLUMN image_kind text CHECK (image_kind IN ('photograph','official_image','digital_reproduction','ai_recreation','placeholder')),
  ADD COLUMN image_scope text CHECK (image_scope IN ('issue_specific','shared_design_side')),
  ADD COLUMN width_px integer CHECK (width_px > 0),
  ADD COLUMN height_px integer CHECK (height_px > 0),
  ADD COLUMN content_sha256 text CHECK (content_sha256 ~ '^[0-9a-f]{64}$'),
  ADD COLUMN validation_status text NOT NULL DEFAULT 'discovered',
  ADD COLUMN confidence text;

ALTER TABLE catalog_image DROP CONSTRAINT catalog_image_check;
ALTER TABLE catalog_image ADD CONSTRAINT catalog_image_one_subject_check
  CHECK (num_nonnulls(design_side_id, catalog_issue_id, catalog_variant_id) = 1);

-- One vocabulary for validation state and confidence everywhere.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['catalog_design','catalog_issue','catalog_variant','catalog_image'] LOOP
    EXECUTE format($f$ALTER TABLE %I
      ADD CONSTRAINT %I CHECK (validation_status IN ('discovered','pending_normalization','pending_review','in_review','validated','publishable','rejected')),
      ADD CONSTRAINT %I CHECK (confidence IN ('high','medium','low'))$f$,
      t, t || '_validation_status_check', t || '_confidence_check');
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- External identifiers, ingestion staging and change history
-- ---------------------------------------------------------------------------
CREATE TABLE external_identifier (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Include the scope when a numbering is not globally unique, e.g. 'km:ES'.
  system text NOT NULL CHECK (btrim(system) <> ''),
  external_id text NOT NULL CHECK (btrim(external_id) <> ''),
  subject_type text NOT NULL CHECK (subject_type IN ('issuer','monetary_authority','currency','denomination','catalog_series','catalog_design','catalog_issue','catalog_variant','catalog_image','producer')),
  subject_id uuid NOT NULL,
  uri text,
  UNIQUE (system, external_id, subject_type)
);
CREATE INDEX external_identifier_subject_idx ON external_identifier(subject_type, subject_id);

CREATE TABLE catalog_connector (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (btrim(code) <> ''),
  source_id uuid REFERENCES catalog_source(id) ON DELETE RESTRICT,
  access_type text NOT NULL CHECK (access_type IN ('api','bulk_download','web_page','manual_file')),
  usage_policy text,
  -- How long raw payloads may be kept; NULL means no limit set by the source's terms.
  payload_retention_days integer CHECK (payload_retention_days >= 0),
  enabled boolean NOT NULL DEFAULT false
);

CREATE TABLE catalog_ingestion_run (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_id uuid NOT NULL REFERENCES catalog_connector(id) ON DELETE RESTRICT,
  parser_version text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  status text NOT NULL DEFAULT 'running' CHECK (status IN ('running','succeeded','partial','failed')),
  counts jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_summary text
);

-- One row per distinct content of an external record: re-running a batch adds nothing.
CREATE TABLE catalog_source_record (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_id uuid NOT NULL REFERENCES catalog_connector(id) ON DELETE RESTRICT,
  first_run_id uuid NOT NULL REFERENCES catalog_ingestion_run(id) ON DELETE RESTRICT,
  external_id text NOT NULL,
  uri text,
  content_sha256 text NOT NULL CHECK (content_sha256 ~ '^[0-9a-f]{64}$'),
  payload jsonb,
  payload_expires_at timestamptz,
  captured_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (connector_id, external_id, content_sha256)
);

CREATE TABLE catalog_candidate (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_record_id uuid NOT NULL REFERENCES catalog_source_record(id) ON DELETE RESTRICT,
  entity_type text NOT NULL,
  dedup_key text NOT NULL,
  normalized jsonb NOT NULL,
  status text NOT NULL DEFAULT 'discovered' CHECK (status IN ('discovered','pending_normalization','pending_review','in_review','validated','publishable','published','rejected')),
  confidence text CHECK (confidence IN ('high','medium','low')),
  matched_subject_id uuid,
  review_reason text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_record_id, entity_type, dedup_key)
);
CREATE INDEX catalog_candidate_dedup_idx ON catalog_candidate(entity_type, dedup_key);
CREATE INDEX catalog_candidate_status_idx ON catalog_candidate(status);

CREATE TABLE catalog_change_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  table_name text NOT NULL,
  row_id uuid NOT NULL,
  operation text NOT NULL CHECK (operation IN ('UPDATE','DELETE')),
  changed_at timestamptz NOT NULL DEFAULT now(),
  changed_by text NOT NULL DEFAULT current_user,
  ingestion_run_id uuid,
  old_row jsonb NOT NULL,
  new_row jsonb
);
CREATE INDEX catalog_change_log_row_idx ON catalog_change_log(table_name, row_id);

-- ---------------------------------------------------------------------------
-- Backfill, only from data already recorded (nothing inferred from names)
-- ---------------------------------------------------------------------------
INSERT INTO denomination (currency_id, item_type, label, value_numerator, value_denominator)
SELECT DISTINCT d.currency_id, d.item_type, i.face_value_original, i.face_value_numerator, i.face_value_denominator
FROM catalog_issue i JOIN catalog_design d ON d.id = i.design_id
ON CONFLICT (currency_id, item_type, label) DO NOTHING;

UPDATE catalog_design d SET denomination_id = n.id
FROM denomination n
WHERE n.currency_id = d.currency_id AND n.item_type = d.item_type
  AND n.label = (SELECT min(face_value_original) FROM catalog_issue i WHERE i.design_id = d.id
                 HAVING count(DISTINCT face_value_original) = 1);

INSERT INTO catalog_issue_date (catalog_issue_id, date_type, year_from, year_to, date_precision, original_text)
SELECT id, 'dated_on_piece', year, year, 'year', series FROM catalog_issue
WHERE series = 'Acuñación con fecha de cuño ' || year;

-- A record is 'validated' only when all of its evidence is verified.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['catalog_design','catalog_issue','catalog_image'] LOOP
    EXECUTE format($f$UPDATE %1$I x SET validation_status = e.status
      FROM (SELECT subject_id, CASE WHEN bool_and(verification_status = 'verified') THEN 'validated' ELSE 'pending_review' END AS status
            FROM catalog_evidence WHERE subject_type = %1$L GROUP BY subject_id) e
      WHERE e.subject_id = x.id$f$, t);
  END LOOP;
END $$;

UPDATE catalog_image m SET
  image_kind = (SELECT min(excerpt) FROM catalog_evidence e WHERE e.subject_type = 'catalog_image' AND e.subject_id = m.id
      AND e.field_name = 'image_type' AND e.verification_status = 'verified'
      AND e.excerpt IN ('photograph','official_image','digital_reproduction','ai_recreation')
      HAVING count(DISTINCT excerpt) = 1),
  image_scope = (SELECT min(excerpt) FROM catalog_evidence e WHERE e.subject_type = 'catalog_image' AND e.subject_id = m.id
      AND e.field_name = 'image_scope' AND e.verification_status = 'verified'
      AND e.excerpt IN ('issue_specific','shared_design_side')
      HAVING count(DISTINCT excerpt) = 1),
  side = (SELECT s.side_type FROM design_side s WHERE s.id::text = coalesce(m.design_side_id::text,
      (SELECT min(excerpt) FROM catalog_evidence e WHERE e.subject_type = 'catalog_image' AND e.subject_id = m.id
         AND e.field_name = 'design_side_id' AND e.verification_status = 'verified'
         HAVING count(DISTINCT excerpt) = 1)));

-- ---------------------------------------------------------------------------
-- Evidence, existence checks and history cover the new entities
-- ---------------------------------------------------------------------------
ALTER TABLE catalog_evidence DROP CONSTRAINT catalog_evidence_subject_type_check;
ALTER TABLE catalog_evidence ADD CONSTRAINT catalog_evidence_subject_type_check CHECK (subject_type IN (
  'issuer','issuer_alias','monetary_authority','currency','issuer_currency','monetary_authority_currency','currency_transition',
  'design_side','catalog_design','catalog_issue','catalog_issue_monetary_authority','catalog_image','currency_status_event',
  'issuer_relation','denomination','catalog_series','producer','catalog_issue_producer','catalog_issue_date','catalog_variant'));

-- subject_type is the table name; the trigger runs before the CHECK constraints, so it validates it too.
CREATE OR REPLACE FUNCTION assert_catalog_subject_exists() RETURNS trigger LANGUAGE plpgsql
SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE target_exists boolean;
BEGIN
  IF NEW.subject_type NOT IN ('issuer','issuer_alias','monetary_authority','currency','issuer_currency','monetary_authority_currency','currency_transition',
      'design_side','catalog_design','catalog_issue','catalog_issue_monetary_authority','catalog_image','currency_status_event',
      'issuer_relation','denomination','catalog_series','producer','catalog_issue_producer','catalog_issue_date','catalog_variant') THEN
    RAISE EXCEPTION 'Unsupported catalog subject type: %', NEW.subject_type USING ERRCODE = '23514';
  END IF;
  EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.%I WHERE id = $1)', NEW.subject_type) INTO target_exists USING NEW.subject_id;
  IF NOT target_exists THEN RAISE EXCEPTION 'Missing referenced % row: %', NEW.subject_type, NEW.subject_id USING ERRCODE = '23503'; END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER external_identifier_subject_fk BEFORE INSERT OR UPDATE OF subject_type, subject_id ON external_identifier
  FOR EACH ROW EXECUTE FUNCTION assert_catalog_subject_exists();

CREATE OR REPLACE FUNCTION prevent_catalog_subject_orphan() RETURNS trigger LANGUAGE plpgsql
SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM catalog_evidence WHERE subject_type = TG_TABLE_NAME AND subject_id = OLD.id)
     OR EXISTS (SELECT 1 FROM currency_status_event WHERE subject_type = TG_TABLE_NAME AND subject_id = OLD.id)
     OR EXISTS (SELECT 1 FROM external_identifier WHERE subject_type = TG_TABLE_NAME AND subject_id = OLD.id) THEN
    RAISE EXCEPTION 'Cannot delete % % while evidence, status events or external identifiers reference it', TG_TABLE_NAME, OLD.id USING ERRCODE = '23503';
  END IF;
  RETURN OLD;
END $$;

CREATE FUNCTION log_catalog_change() RETURNS trigger LANGUAGE plpgsql
SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND to_jsonb(OLD) = to_jsonb(NEW) THEN RETURN NULL; END IF;
  INSERT INTO public.catalog_change_log (table_name, row_id, operation, ingestion_run_id, old_row, new_row)
  VALUES (TG_TABLE_NAME, OLD.id, TG_OP, nullif(current_setting('app.ingestion_run_id', true), '')::uuid,
          to_jsonb(OLD), CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(NEW) END);
  RETURN NULL;
END $$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['issuer_relation','denomination','catalog_series','producer','catalog_issue_producer','catalog_issue_date','catalog_variant'] LOOP
    EXECUTE format('CREATE TRIGGER catalog_subject_delete_guard BEFORE DELETE ON %I FOR EACH ROW EXECUTE FUNCTION prevent_catalog_subject_orphan()', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['issuer','currency','denomination','catalog_series','design_side','catalog_design','catalog_issue','catalog_issue_date','catalog_variant','catalog_image','external_identifier'] LOOP
    EXECUTE format('CREATE TRIGGER catalog_change_history AFTER UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION log_catalog_change()', t);
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- Personal specimens: optional detail under the one-entry-per-design rule (D-045)
-- ---------------------------------------------------------------------------
ALTER TABLE user_collection_entry
  ADD CONSTRAINT user_collection_entry_identity_key UNIQUE (id, owner_id, catalog_design_id);

CREATE TABLE user_specimen (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL,
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  catalog_design_id uuid NOT NULL,
  catalog_issue_id uuid,
  catalog_variant_id uuid,
  specific_year integer CHECK (specific_year BETWEEN 1 AND 9999),
  condition_grade smallint CHECK (condition_grade BETWEEN 1 AND 5),
  acquired_on date,
  acquired_from text,
  price_amount numeric CHECK (price_amount >= 0),
  price_currency_code text CHECK (price_currency_code ~ '^[A-Z]{3}$'),
  personal_rating smallint CHECK (personal_rating BETWEEN 1 AND 5),
  notes text,
  physical_location text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((price_amount IS NULL) = (price_currency_code IS NULL)),
  FOREIGN KEY (entry_id, owner_id, catalog_design_id)
    REFERENCES user_collection_entry(id, owner_id, catalog_design_id) ON DELETE CASCADE,
  FOREIGN KEY (catalog_issue_id, catalog_design_id) REFERENCES catalog_issue(id, design_id) ON DELETE RESTRICT,
  FOREIGN KEY (catalog_variant_id, catalog_design_id) REFERENCES catalog_variant(id, design_id) ON DELETE RESTRICT
);
CREATE INDEX user_specimen_owner_idx ON user_specimen(owner_id);
CREATE INDEX user_specimen_entry_idx ON user_specimen(entry_id);

-- ---------------------------------------------------------------------------
-- Automatic anomaly detection
-- ---------------------------------------------------------------------------
CREATE VIEW catalog_anomaly WITH (security_invoker = true) AS
  SELECT 'design_without_denomination' AS anomaly, 'catalog_design' AS subject_type, d.id AS subject_id
  FROM catalog_design d WHERE d.denomination_id IS NULL
UNION ALL
  SELECT 'issue_denomination_mismatch', 'catalog_issue', i.id
  FROM catalog_issue i JOIN catalog_design d ON d.id = i.design_id JOIN denomination n ON n.id = d.denomination_id
  WHERE i.face_value_numerator * n.value_denominator <> n.value_numerator * i.face_value_denominator
UNION ALL
  SELECT 'record_without_evidence', x.subject_type, x.id
  FROM (SELECT 'catalog_design' AS subject_type, id FROM catalog_design
        UNION ALL SELECT 'catalog_issue', id FROM catalog_issue
        UNION ALL SELECT 'catalog_variant', id FROM catalog_variant
        UNION ALL SELECT 'catalog_image', id FROM catalog_image) x
  WHERE NOT EXISTS (SELECT 1 FROM catalog_evidence e WHERE e.subject_type = x.subject_type AND e.subject_id = x.id)
UNION ALL
  SELECT 'possible_duplicate_issue', 'catalog_issue', i.id
  FROM catalog_issue i
  WHERE EXISTS (SELECT 1 FROM catalog_issue o WHERE o.id <> i.id AND o.design_id = i.design_id
                AND o.year IS NOT DISTINCT FROM i.year AND o.series IS NOT DISTINCT FROM i.series)
UNION ALL
  SELECT 'year_outside_series', 'catalog_issue', i.id
  FROM catalog_issue i JOIN catalog_series s ON s.id = i.series_id
  WHERE i.year < s.year_from OR i.year > s.year_to
UNION ALL
  SELECT 'year_before_currency', 'catalog_issue', i.id
  FROM catalog_issue i JOIN currency c ON c.id = i.currency_id
  WHERE i.year < extract(year FROM c.valid_from)
UNION ALL
  SELECT 'design_missing_side_image', 'design_side', s.id
  FROM catalog_design d JOIN design_side s ON s.id IN (d.obverse_side_id, d.reverse_side_id)
  WHERE NOT EXISTS (SELECT 1 FROM catalog_image m WHERE m.design_side_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM catalog_evidence e WHERE e.subject_type = 'catalog_image'
                    AND e.field_name = 'design_side_id' AND e.excerpt = s.id::text)
UNION ALL
  SELECT 'duplicate_image_file', 'catalog_image', m.id
  FROM catalog_image m
  WHERE EXISTS (SELECT 1 FROM catalog_image o WHERE o.id <> m.id AND o.content_sha256 = m.content_sha256
                AND o.side IS DISTINCT FROM m.side);

-- ---------------------------------------------------------------------------
-- Access. Supabase grants new public objects to client roles by default: revoke first.
-- ---------------------------------------------------------------------------
DO $$
DECLARE t text;
BEGIN
  -- Shared catalogue: authenticated users read, only the backend writes.
  FOREACH t IN ARRAY ARRAY['issuer_relation','denomination','catalog_series','producer','catalog_issue_producer','catalog_issue_date','catalog_variant','external_identifier'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY catalogue_read_authenticated ON %I FOR SELECT TO authenticated USING (true)', t);
    EXECUTE format('REVOKE ALL ON TABLE %I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('GRANT SELECT ON TABLE %I TO authenticated', t);
  END LOOP;
  -- Ingestion and history: backend only.
  FOREACH t IN ARRAY ARRAY['catalog_connector','catalog_ingestion_run','catalog_source_record','catalog_candidate','catalog_change_log'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE %I FROM PUBLIC, anon, authenticated', t);
  END LOOP;
END $$;

REVOKE ALL ON TABLE catalog_anomaly FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE user_specimen FROM PUBLIC, anon, authenticated;
ALTER TABLE user_specimen ENABLE ROW LEVEL SECURITY;
CREATE POLICY user_specimen_owner_all ON user_specimen FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE user_specimen TO authenticated;
