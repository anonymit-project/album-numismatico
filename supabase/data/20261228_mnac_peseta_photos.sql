-- Fotos de 3 monedas en pesetas (6 caras) del Museu Nacional d'Art de Catalunya.
-- Requiere las migraciones de PR #9-#10 y el código de imageFraming.ts antes de aplicarlo.
-- Solo añade filas. Cada fichero del museo contiene las dos caras; #anverso/#reverso las distingue.
-- Para deshacer: borrar catalog_evidence y catalog_image con esos id (60000000-...-0000000012xx).
BEGIN;

INSERT INTO public.catalog_source (id,title,publisher,reference_uri,source_type,consulted_on,language,license_notes) VALUES
('20000000-0000-4000-8000-000000001228','Colección de numismática','Museu Nacional d''Art de Catalunya','https://www.museunacional.cat/en/legal-notice','official_institutional','2026-12-28','en','Imágenes bajo CC BY-NC-SA 3.0 citando fuente y URL.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.catalog_image (id,catalog_issue_id,storage_uri,reference_uri,side,author,license,attribution,restrictions,license_verified_on,image_kind,validation_status)
SELECT v.id::uuid, v.issue::uuid, v.uri, v.page, v.side,
  'Museu Nacional d''Art de Catalunya', 'CC BY-NC-SA 3.0',
  'Website of the Museu Nacional d''Art de Catalunya of Barcelona, www.museunacional.cat',
  'No comercial; compartir igual; citar fuente y URL.', DATE '2026-12-28', 'photograph', 'validated'
FROM (VALUES
('60000000-0000-4000-8000-000000001201','50000000-0000-4000-8000-000000000007','https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/151506/305989-000_100636.jpg#anverso','https://www.museunacional.cat/en/colleccio/200-pesetas/juan-carlos-i-king-espana/305989-000','obverse'),
('60000000-0000-4000-8000-000000001202','50000000-0000-4000-8000-000000000007','https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/151506/305989-000_100636.jpg#reverso','https://www.museunacional.cat/en/colleccio/200-pesetas/juan-carlos-i-king-espana/305989-000','reverse'),
('60000000-0000-4000-8000-000000001203','50000000-0000-4000-8000-000000000011','https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/130162/331976-000_100848.jpg#anverso','https://www.museunacional.cat/en/colleccio/2000-pesetas/juan-carlos-i-king-espana/331976-000','obverse'),
('60000000-0000-4000-8000-000000001204','50000000-0000-4000-8000-000000000011','https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/130162/331976-000_100848.jpg#reverso','https://www.museunacional.cat/en/colleccio/2000-pesetas/juan-carlos-i-king-espana/331976-000','reverse'),
('60000000-0000-4000-8000-000000001205','50000000-0000-4000-8000-000000000012','https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/130171/331977-000_100850.jpg#anverso','https://www.museunacional.cat/en/colleccio/2000-pesetas/juan-carlos-i-king-espana/331977-000','obverse'),
('60000000-0000-4000-8000-000000001206','50000000-0000-4000-8000-000000000012','https://www.museunacional.cat/sites/default/files/images/art_piece/first_gallery/130171/331977-000_100850.jpg#reverso','https://www.museunacional.cat/en/colleccio/2000-pesetas/juan-carlos-i-king-espana/331977-000','reverse')
) AS v(id,issue,uri,page,side)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.catalog_evidence (source_id,subject_type,subject_id,field_name,excerpt,verification_status,reviewed_at,reviewer)
SELECT '20000000-0000-4000-8000-000000001228','catalog_image',v.id::uuid,v.field,v.value,'verified',now(),'visual-audit-2026-12-28'
FROM (VALUES
('60000000-0000-4000-8000-000000001201','image_type','photograph'),
('60000000-0000-4000-8000-000000001201','design_side_id','30000000-0000-4000-8000-000000000013'),
('60000000-0000-4000-8000-000000001201','image_scope','issue_specific'),
('60000000-0000-4000-8000-000000001202','image_type','photograph'),
('60000000-0000-4000-8000-000000001202','design_side_id','30000000-0000-4000-8000-000000000014'),
('60000000-0000-4000-8000-000000001202','image_scope','issue_specific'),
('60000000-0000-4000-8000-000000001203','image_type','photograph'),
('60000000-0000-4000-8000-000000001203','design_side_id','30000000-0000-4000-8000-000000000021'),
('60000000-0000-4000-8000-000000001203','image_scope','issue_specific'),
('60000000-0000-4000-8000-000000001204','image_type','photograph'),
('60000000-0000-4000-8000-000000001204','design_side_id','30000000-0000-4000-8000-000000000022'),
('60000000-0000-4000-8000-000000001204','image_scope','issue_specific'),
('60000000-0000-4000-8000-000000001205','image_type','photograph'),
('60000000-0000-4000-8000-000000001205','design_side_id','30000000-0000-4000-8000-000000000023'),
('60000000-0000-4000-8000-000000001205','image_scope','issue_specific'),
('60000000-0000-4000-8000-000000001206','image_type','photograph'),
('60000000-0000-4000-8000-000000001206','design_side_id','30000000-0000-4000-8000-000000000024'),
('60000000-0000-4000-8000-000000001206','image_scope','issue_specific')
) AS v(id,field,value)
WHERE NOT EXISTS (SELECT 1 FROM public.catalog_evidence x WHERE x.subject_id=v.id::uuid AND x.field_name=v.field);

COMMIT;
