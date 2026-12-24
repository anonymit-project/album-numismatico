-- D-045: one private collection entry per owner and visual design.
-- Years, mintages and issue metadata do not create additional album pieces.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.user_collection_entry
    GROUP BY owner_id, catalog_design_id
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot switch to design-level collection uniqueness: duplicate owner/design entries require manual consolidation.';
  END IF;
END $$;

-- Preserve a linked issue year as optional specimen metadata before removing
-- the issue relationship from collection identity.
UPDATE public.user_collection_entry AS entry
SET specific_year = COALESCE(entry.specific_year, issue.year),
    catalog_issue_id = NULL
FROM public.catalog_issue AS issue
WHERE entry.catalog_issue_id = issue.id;

DROP INDEX IF EXISTS public.user_collection_entry_owner_design_no_issue_uidx;
DROP INDEX IF EXISTS public.user_collection_entry_owner_design_issue_uidx;

CREATE UNIQUE INDEX user_collection_entry_owner_design_uidx
  ON public.user_collection_entry (owner_id, catalog_design_id);

COMMENT ON INDEX public.user_collection_entry_owner_design_uidx IS
  'One collection entry per owner and visual design; issue year and mintage are not separate album pieces.';
