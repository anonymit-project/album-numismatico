-- F1-03 hardening: remove non-row-scoped privileges from authenticated clients.
-- TRUNCATE bypasses row-level security and must not be granted to client roles.
REVOKE ALL ON TABLE user_collection_entry, user_profile, user_preferences FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON TABLE user_collection_entry, user_profile, user_preferences TO authenticated;
