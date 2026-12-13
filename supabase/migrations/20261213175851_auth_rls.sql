-- F1-03: bind private rows to Supabase Auth and enforce per-user isolation.
-- Supabase provides auth.users and auth.uid(); no project credentials are needed here.

GRANT USAGE ON SCHEMA public TO authenticated;
REVOKE USAGE ON SCHEMA public FROM anon;

ALTER TABLE user_collection_entry
  ALTER COLUMN owner_id SET DEFAULT auth.uid(),
  ADD CONSTRAINT user_collection_entry_owner_fk
    FOREIGN KEY (owner_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE user_profile
  ALTER COLUMN owner_id SET DEFAULT auth.uid(),
  ADD CONSTRAINT user_profile_owner_fk
    FOREIGN KEY (owner_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE user_preferences
  ALTER COLUMN owner_id SET DEFAULT auth.uid(),
  ADD CONSTRAINT user_preferences_owner_fk
    FOREIGN KEY (owner_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE user_collection_entry ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY user_collection_entry_owner_all
  ON user_collection_entry FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);

CREATE POLICY user_profile_owner_all
  ON user_profile FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);

CREATE POLICY user_preferences_owner_all
  ON user_preferences FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);

REVOKE ALL ON TABLE user_collection_entry, user_profile, user_preferences FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON TABLE user_collection_entry, user_profile, user_preferences TO authenticated;

-- The catalogue is shared, but clients may only read it after authentication.
DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'catalog_source',
    'issuer',
    'issuer_alias',
    'monetary_authority',
    'currency',
    'issuer_currency',
    'monetary_authority_currency',
    'currency_transition',
    'design_side',
    'catalog_design',
    'catalog_issue',
    'catalog_issue_monetary_authority',
    'catalog_image',
    'currency_status_event',
    'catalog_evidence'
  ] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format(
      'CREATE POLICY catalogue_read_authenticated ON %I FOR SELECT TO authenticated USING (true)',
      table_name
    );
    EXECUTE format('REVOKE ALL ON TABLE %I FROM PUBLIC, anon, authenticated', table_name);
    EXECUTE format('GRANT SELECT ON TABLE %I TO authenticated', table_name);
  END LOOP;
END $$;

COMMENT ON TABLE user_collection_entry IS
  'Private user data. Supabase Auth owner FK, default auth.uid(), and owner-only RLS are enforced by F1-03.';
COMMENT ON TABLE user_profile IS
  'Private user data. Supabase Auth owner FK, default auth.uid(), and owner-only RLS are enforced by F1-03.';
COMMENT ON TABLE user_preferences IS
  'Private user data. Supabase Auth owner FK, default auth.uid(), and owner-only RLS are enforced by F1-03.';

-- Personal photographs and user Storage buckets are not part of V1 (D-033/D-039).
