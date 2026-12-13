-- Pin the search_path for trigger functions to prevent object shadowing.
ALTER FUNCTION public.assert_catalog_subject_exists()
  SET search_path = pg_catalog, public, pg_temp;
ALTER FUNCTION public.prevent_catalog_subject_orphan()
  SET search_path = pg_catalog, public, pg_temp;
