-- Las casillas 'rejected' (repetidas o que no son dinero) se conservan, pero la app no las lee.
ALTER POLICY catalogue_read_authenticated ON catalog_design USING (validation_status <> 'rejected');
