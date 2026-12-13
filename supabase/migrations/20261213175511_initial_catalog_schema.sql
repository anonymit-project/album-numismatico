-- F1-02: physical representation of the approved conceptual model.
-- No authentication provider, external project, or credentials are required.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE catalog_source (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (btrim(title) <> ''),
  publisher text,
  reference_uri text,
  source_type text NOT NULL CHECK (source_type IN ('official_primary','official_institutional','academic_or_museum','reputable_secondary','community_reference','user_supplied')),
  published_on date,
  consulted_on date,
  language text,
  license_notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE issuer (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (btrim(name) <> ''),
  issuer_type text NOT NULL CHECK (issuer_type IN ('sovereign_state','subnational_entity','dependent_territory','monetary_union','historical_polity','other')),
  description text,
  iso3166_1_alpha2 text CHECK (iso3166_1_alpha2 IS NULL OR iso3166_1_alpha2 ~ '^[A-Z]{2}$'),
  iso3166_1_alpha3 text CHECK (iso3166_1_alpha3 IS NULL OR iso3166_1_alpha3 ~ '^[A-Z]{3}$'),
  iso3166_1_numeric text CHECK (iso3166_1_numeric IS NULL OR iso3166_1_numeric ~ '^[0-9]{3}$'),
  iso3166_3_code text CHECK (iso3166_3_code IS NULL OR iso3166_3_code ~ '^[A-Z]{4}$'),
  valid_from date,
  valid_to date,
  continent text,
  latitude numeric(9,6) CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  longitude numeric(9,6) CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to > valid_from)
);

CREATE TABLE issuer_alias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issuer_id uuid NOT NULL REFERENCES issuer(id) ON DELETE RESTRICT,
  alias text NOT NULL CHECK (btrim(alias) <> ''),
  language text,
  valid_from date,
  valid_to date,
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to > valid_from)
);
CREATE INDEX issuer_alias_issuer_idx ON issuer_alias(issuer_id);

CREATE TABLE monetary_authority (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (btrim(name) <> ''),
  authority_type text NOT NULL CHECK (authority_type IN ('central_bank','currency_board','treasury','supranational_authority','other_monetary_authority')),
  jurisdiction text,
  valid_from date,
  valid_to date,
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to > valid_from)
);

CREATE TABLE currency (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (btrim(name) <> ''),
  iso4217_code text CHECK (iso4217_code IS NULL OR iso4217_code ~ '^[A-Z]{3}$'),
  symbol text,
  major_unit text,
  minor_unit text,
  valid_from date,
  valid_to date,
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to > valid_from)
);
CREATE INDEX currency_iso4217_code_idx ON currency(iso4217_code) WHERE iso4217_code IS NOT NULL;
COMMENT ON COLUMN currency.iso4217_code IS 'Temporal code reuse is reviewed against external specification; null validity endpoints are ambiguous under V-05, so no global uniqueness constraint is imposed.';

CREATE TABLE issuer_currency (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issuer_id uuid NOT NULL REFERENCES issuer(id) ON DELETE RESTRICT,
  currency_id uuid NOT NULL REFERENCES currency(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('uses','legally_issues','has_authorized_coinage')),
  use_basis text CHECK (use_basis IS NULL OR use_basis IN ('official','de_facto')),
  valid_from date,
  valid_to date,
  notes text,
  CHECK (role = 'uses' OR use_basis IS NULL),
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to > valid_from)
);
CREATE INDEX issuer_currency_lookup_idx ON issuer_currency(issuer_id, currency_id, role);

CREATE TABLE monetary_authority_currency (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monetary_authority_id uuid NOT NULL REFERENCES monetary_authority(id) ON DELETE RESTRICT,
  currency_id uuid NOT NULL REFERENCES currency(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('monetary_policy','banknote_issuer','currency_authority')),
  valid_from date,
  valid_to date,
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to > valid_from)
);

CREATE TABLE currency_transition (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_currency_id uuid NOT NULL REFERENCES currency(id) ON DELETE RESTRICT,
  to_currency_id uuid NOT NULL REFERENCES currency(id) ON DELETE RESTRICT,
  transition_type text NOT NULL CHECK (transition_type IN ('replacement','redenomination')),
  valid_from date,
  valid_to date,
  factor_numerator bigint,
  factor_denominator bigint,
  notes text,
  CHECK (from_currency_id <> to_currency_id),
  CHECK ((factor_numerator IS NULL) = (factor_denominator IS NULL)),
  CHECK (factor_numerator IS NULL OR factor_numerator > 0),
  CHECK (factor_denominator IS NULL OR factor_denominator > 0),
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to > valid_from)
);
CREATE INDEX currency_transition_from_idx ON currency_transition(from_currency_id);
CREATE INDEX currency_transition_to_idx ON currency_transition(to_currency_id);

CREATE TABLE design_side (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  side_type text NOT NULL CHECK (side_type IN ('obverse','reverse','other')),
  description text NOT NULL CHECK (btrim(description) <> '')
);

CREATE TABLE catalog_design (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_type text NOT NULL CHECK (item_type IN ('coin','banknote')),
  currency_id uuid NOT NULL REFERENCES currency(id) ON DELETE RESTRICT,
  primary_issuer_id uuid NOT NULL REFERENCES issuer(id) ON DELETE RESTRICT,
  obverse_side_id uuid NOT NULL REFERENCES design_side(id) ON DELETE RESTRICT,
  reverse_side_id uuid NOT NULL REFERENCES design_side(id) ON DELETE RESTRICT,
  description text,
  CHECK (obverse_side_id <> reverse_side_id),
  UNIQUE (id, currency_id, primary_issuer_id)
);

CREATE TABLE catalog_issue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  design_id uuid NOT NULL,
  currency_id uuid NOT NULL REFERENCES currency(id) ON DELETE RESTRICT,
  issuer_id uuid NOT NULL REFERENCES issuer(id) ON DELETE RESTRICT,
  year integer CHECK (year IS NULL OR year BETWEEN 1 AND 9999),
  series text,
  mintage bigint CHECK (mintage IS NULL OR mintage >= 0),
  circulation_intent text CHECK (circulation_intent IS NULL OR circulation_intent IN ('intended_for_circulation','not_intended_for_circulation')),
  face_value_original text NOT NULL CHECK (btrim(face_value_original) <> ''),
  face_value_numerator bigint,
  face_value_denominator bigint,
  metal text,
  diameter_mm numeric(9,3) CHECK (diameter_mm IS NULL OR diameter_mm > 0),
  notes text,
  FOREIGN KEY (design_id, currency_id, issuer_id) REFERENCES catalog_design(id, currency_id, primary_issuer_id) ON DELETE RESTRICT,
  CHECK ((face_value_numerator IS NULL) = (face_value_denominator IS NULL)),
  CHECK (face_value_denominator IS NULL OR face_value_denominator > 0),
  UNIQUE (id, design_id)
);
CREATE INDEX catalog_issue_design_idx ON catalog_issue(design_id);

CREATE TABLE catalog_issue_monetary_authority (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  catalog_issue_id uuid NOT NULL REFERENCES catalog_issue(id) ON DELETE RESTRICT,
  monetary_authority_id uuid NOT NULL REFERENCES monetary_authority(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('legal_issuer','operational_issuer')),
  valid_from date,
  valid_to date,
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to > valid_from)
);

CREATE TABLE catalog_image (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  design_side_id uuid REFERENCES design_side(id) ON DELETE RESTRICT,
  catalog_issue_id uuid REFERENCES catalog_issue(id) ON DELETE RESTRICT,
  storage_uri text,
  author text,
  reference_uri text,
  license text,
  attribution text,
  restrictions text,
  license_verified_on date,
  CHECK ((design_side_id IS NOT NULL)::integer + (catalog_issue_id IS NOT NULL)::integer = 1)
);

CREATE TABLE currency_status_event (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL CHECK (event_type IN ('introduced','entered_circulation','legal_tender_started','legal_tender_ended','withdrawn_from_circulation','exchange_period_ended','demonetized')),
  subject_type text NOT NULL CHECK (subject_type IN ('currency','issuer_currency','catalog_issue')),
  subject_id uuid NOT NULL,
  jurisdiction text,
  occurred_on date,
  date_precision text NOT NULL CHECK (date_precision IN ('day','month','year','period','approximate','unknown')),
  original_date_text text,
  ended_on date,
  end_date_precision text CHECK (end_date_precision IS NULL OR end_date_precision IN ('day','month','year','period','approximate','unknown')),
  notes text,
  CHECK (ended_on IS NULL OR occurred_on IS NULL OR ended_on > occurred_on),
  CHECK ((ended_on IS NULL) = (end_date_precision IS NULL))
);
CREATE INDEX currency_status_event_subject_idx ON currency_status_event(subject_type, subject_id, event_type);

CREATE TABLE catalog_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid NOT NULL REFERENCES catalog_source(id) ON DELETE RESTRICT,
  subject_type text NOT NULL CHECK (subject_type IN ('issuer','issuer_alias','monetary_authority','currency','issuer_currency','monetary_authority_currency','currency_transition','design_side','catalog_design','catalog_issue','catalog_issue_monetary_authority','catalog_image','currency_status_event')),
  subject_id uuid NOT NULL,
  field_name text,
  locator text,
  excerpt text,
  verification_status text NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('verified','partially_verified','unverified','disputed')),
  supersedes_evidence_id uuid REFERENCES catalog_evidence(id) ON DELETE RESTRICT,
  reviewed_at timestamptz,
  reviewer text
);
CREATE INDEX catalog_evidence_subject_idx ON catalog_evidence(subject_type, subject_id);
CREATE INDEX catalog_evidence_source_idx ON catalog_evidence(source_id);

-- These two approved relationships use a subject type + UUID because their target
-- is deliberately one of several existing domain entities. Triggers preserve FK-like
-- existence checks without inventing a new domain entity or collapsing those tables.
CREATE FUNCTION assert_catalog_subject_exists() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target_table text;
DECLARE target_exists boolean;
BEGIN
  target_table := CASE NEW.subject_type
    WHEN 'issuer' THEN 'issuer'
    WHEN 'issuer_alias' THEN 'issuer_alias'
    WHEN 'monetary_authority' THEN 'monetary_authority'
    WHEN 'currency' THEN 'currency'
    WHEN 'issuer_currency' THEN 'issuer_currency'
    WHEN 'monetary_authority_currency' THEN 'monetary_authority_currency'
    WHEN 'currency_transition' THEN 'currency_transition'
    WHEN 'design_side' THEN 'design_side'
    WHEN 'catalog_design' THEN 'catalog_design'
    WHEN 'catalog_issue' THEN 'catalog_issue'
    WHEN 'catalog_issue_monetary_authority' THEN 'catalog_issue_monetary_authority'
    WHEN 'catalog_image' THEN 'catalog_image'
    WHEN 'currency_status_event' THEN 'currency_status_event'
    ELSE NULL END;
  IF target_table IS NULL THEN RAISE EXCEPTION 'Unsupported catalog subject type: %', NEW.subject_type USING ERRCODE = '23514'; END IF;
  EXECUTE format('SELECT EXISTS (SELECT 1 FROM %I WHERE id = $1)', target_table) INTO target_exists USING NEW.subject_id;
  IF NOT target_exists THEN RAISE EXCEPTION 'Missing referenced % row: %', target_table, NEW.subject_id USING ERRCODE = '23503'; END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER catalog_evidence_subject_fk BEFORE INSERT OR UPDATE OF subject_type, subject_id ON catalog_evidence FOR EACH ROW EXECUTE FUNCTION assert_catalog_subject_exists();
CREATE TRIGGER currency_status_event_subject_fk BEFORE INSERT OR UPDATE OF subject_type, subject_id ON currency_status_event FOR EACH ROW EXECUTE FUNCTION assert_catalog_subject_exists();

CREATE FUNCTION prevent_catalog_subject_orphan() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM catalog_evidence WHERE subject_type = TG_TABLE_NAME AND subject_id = OLD.id)
     OR EXISTS (SELECT 1 FROM currency_status_event WHERE subject_type = TG_TABLE_NAME AND subject_id = OLD.id) THEN
    RAISE EXCEPTION 'Cannot delete % % while evidence or status events reference it', TG_TABLE_NAME, OLD.id USING ERRCODE = '23503';
  END IF;
  RETURN OLD;
END $$;

DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['issuer','issuer_alias','monetary_authority','currency','issuer_currency','monetary_authority_currency','currency_transition','design_side','catalog_design','catalog_issue','catalog_issue_monetary_authority','catalog_image','currency_status_event'] LOOP
    EXECUTE format('CREATE TRIGGER catalog_subject_delete_guard BEFORE DELETE ON %I FOR EACH ROW EXECUTE FUNCTION prevent_catalog_subject_orphan()', table_name);
  END LOOP;
END $$;

CREATE TABLE user_collection_entry (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  catalog_design_id uuid NOT NULL REFERENCES catalog_design(id) ON DELETE RESTRICT,
  catalog_issue_id uuid,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  specific_year integer CHECK (specific_year IS NULL OR specific_year BETWEEN 1 AND 9999),
  condition_grade smallint CHECK (condition_grade IS NULL OR condition_grade BETWEEN 1 AND 5),
  acquired_on date,
  notes text,
  physical_location text,
  estimated_value_amount numeric CHECK (estimated_value_amount IS NULL OR estimated_value_amount >= 0),
  estimated_value_currency_id uuid REFERENCES currency(id) ON DELETE RESTRICT,
  FOREIGN KEY (catalog_issue_id, catalog_design_id) REFERENCES catalog_issue(id, design_id) ON DELETE RESTRICT,
  CHECK ((estimated_value_amount IS NULL) = (estimated_value_currency_id IS NULL))
);
CREATE INDEX user_collection_owner_idx ON user_collection_entry(owner_id);
CREATE INDEX user_collection_design_idx ON user_collection_entry(catalog_design_id);

CREATE TABLE user_profile (
  owner_id uuid PRIMARY KEY,
  language text,
  theme text CHECK (theme IS NULL OR theme IN ('light','dark','system'))
);

CREATE TABLE user_preferences (
  owner_id uuid PRIMARY KEY,
  album_issuer_filter uuid REFERENCES issuer(id) ON DELETE RESTRICT,
  album_item_type_filter text CHECK (album_item_type_filter IS NULL OR album_item_type_filter IN ('coin','banknote')),
  album_order text,
  active_filters jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(active_filters) = 'object')
);

COMMENT ON TABLE user_collection_entry IS 'Private user data. Authentication FK and RLS are intentionally deferred to F1-03; owner_id is never populated by the catalogue layer.';
