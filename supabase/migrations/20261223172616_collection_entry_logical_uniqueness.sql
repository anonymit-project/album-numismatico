-- F1-05: one collection entry per owner/design/issue combination.
-- Separate partial indexes preserve NULL semantics and reject concurrent duplicates.
CREATE UNIQUE INDEX user_collection_entry_owner_design_no_issue_uidx
  ON public.user_collection_entry (owner_id, catalog_design_id)
  WHERE catalog_issue_id IS NULL;

CREATE UNIQUE INDEX user_collection_entry_owner_design_issue_uidx
  ON public.user_collection_entry (owner_id, catalog_design_id, catalog_issue_id)
  WHERE catalog_issue_id IS NOT NULL;

COMMENT ON INDEX public.user_collection_entry_owner_design_no_issue_uidx IS
  'F1-05 logical uniqueness for a design entry without a specific issue.';
COMMENT ON INDEX public.user_collection_entry_owner_design_issue_uidx IS
  'F1-05 logical uniqueness for a design entry tied to a specific issue.';
