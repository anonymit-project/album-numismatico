-- D-052: personal pieces outside the shared catalogue, and private photographs.

CREATE TABLE user_own_piece (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type text NOT NULL CHECK (item_type IN ('coin','banknote')),
  country_name text NOT NULL CHECK (btrim(country_name) <> '' AND length(country_name) <= 120),
  denomination text NOT NULL CHECK (btrim(denomination) <> '' AND length(denomination) <= 120),
  year integer CHECK (year BETWEEN 1 AND 9999),
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  condition_grade smallint CHECK (condition_grade BETWEEN 1 AND 5),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, owner_id)
);
CREATE INDEX user_own_piece_owner_idx ON user_own_piece(owner_id);

ALTER TABLE user_collection_entry
  ADD CONSTRAINT user_collection_entry_owner_key UNIQUE (id, owner_id);

-- A photo belongs either to an own piece or to a possession of a catalogue design.
CREATE TABLE user_photo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  own_piece_id uuid,
  entry_id uuid,
  side text NOT NULL CHECK (side IN ('obverse','reverse')),
  storage_path text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(own_piece_id, entry_id) = 1),
  CHECK (split_part(storage_path, '/', 1) = owner_id::text),
  UNIQUE (own_piece_id, side),
  UNIQUE (entry_id, side),
  FOREIGN KEY (own_piece_id, owner_id) REFERENCES user_own_piece(id, owner_id) ON DELETE CASCADE,
  FOREIGN KEY (entry_id, owner_id) REFERENCES user_collection_entry(id, owner_id) ON DELETE CASCADE
);
CREATE INDEX user_photo_owner_idx ON user_photo(owner_id);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['user_own_piece','user_photo'] LOOP
    EXECUTE format('REVOKE ALL ON TABLE %I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY %I ON %I FOR ALL TO authenticated USING ((SELECT auth.uid()) = owner_id) WITH CHECK ((SELECT auth.uid()) = owner_id)', t || '_owner_all', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE %I TO authenticated', t);
  END LOOP;
END $$;

-- Private bucket: every object lives under a folder named after its owner.
-- Plain PostgreSQL has no Storage schema, so this block only runs where it exists.
DO $$
BEGIN
  IF to_regclass('storage.objects') IS NULL THEN RETURN; END IF;

  INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  VALUES ('user-photos', 'user-photos', false, 5242880, ARRAY['image/jpeg']);

  CREATE POLICY user_photos_read ON storage.objects FOR SELECT TO authenticated
    USING (bucket_id = 'user-photos' AND split_part(name, '/', 1) = (SELECT auth.uid())::text);
  CREATE POLICY user_photos_insert ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'user-photos' AND split_part(name, '/', 1) = (SELECT auth.uid())::text);
  CREATE POLICY user_photos_delete ON storage.objects FOR DELETE TO authenticated
    USING (bucket_id = 'user-photos' AND split_part(name, '/', 1) = (SELECT auth.uid())::text);
END $$;
