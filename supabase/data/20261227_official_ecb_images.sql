-- Sustituye 18 imágenes de baja resolución, caídas o de comercios por las oficiales del BCE (540×540),
-- revisadas una a una el 2026-12-27, y corrige el año de la imagen de 2 € Felipe VI.
-- No crea ni borra piezas. Aborta sin cambios si la base no contiene exactamente lo esperado.
-- APLICADO en producción el 2026-12-27. No volver a ejecutar.
-- Copia previa en la base: backup_20261227.catalog_image y backup_20261227.catalog_evidence. Para deshacer:
--   UPDATE public.catalog_image i SET (catalog_issue_id,storage_uri,author,reference_uri,license,attribution,restrictions,license_verified_on)
--     = (b.catalog_issue_id,b.storage_uri,b.author,b.reference_uri,b.license,b.attribution,b.restrictions,b.license_verified_on)
--     FROM backup_20261227.catalog_image b WHERE b.id = i.id;
--   UPDATE public.catalog_evidence e SET (source_id,excerpt,reviewed_at) = (b.source_id,b.excerpt,b.reviewed_at)
--     FROM backup_20261227.catalog_evidence b WHERE b.id = e.id;
BEGIN;

CREATE TEMP TABLE replacement (old_uri text PRIMARY KEY, new_uri text NOT NULL, shown_year integer NOT NULL) ON COMMIT DROP;
INSERT INTO replacement VALUES
  ('https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/1cent_2_104.jpg',
   'https://www.ecb.europa.eu/euro/coins/common/shared/img/es/Spain_1cent.jpg', 2013),
  ('https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/2cent_2_104.jpg',
   'https://www.ecb.europa.eu/euro/coins/common/shared/img/es/Spain_2cent.jpg', 2014),
  ('https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/5cent_2_104.jpg',
   'https://www.ecb.europa.eu/euro/coins/common/shared/img/es/Spain_5cent.jpg', 2014),
  ('https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/10cent_2_104.jpg',
   'https://www.ecb.europa.eu/euro/coins/common/shared/img/es/Spain_10cent.jpg', 2014),
  ('https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/20cent_2_104.jpg',
   'https://www.ecb.europa.eu/euro/coins/common/shared/img/es/Spain_20cent.jpg', 2014),
  ('https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/50cent_2_104.jpg',
   'https://www.ecb.europa.eu/euro/coins/common/shared/img/es/Spain_50cent_2014.jpg', 2014),
  ('https://www.philantologie.fr/174449-large_default/2-euros-commemorative-espagne-2014-parc-gueell.jpg',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2014/comm_2014_Spain.jpg', 2014),
  ('https://www.numismaticabilbao.com/72336-large_default/espana-2-euros-2014-coronacion-del-rey-felipe-vi-sc.jpg',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2014/comm_2014_Spain_Head.jpg', 2014),
  ('https://www.muenzen-engel.de/media/image/product/4353/lg/spanien-2-euro-2015-hohlen-von-altamira.jpg',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2015/comm_2015_Spain.jpg', 2015),
  ('https://tienda.k-coleccion.com/files/product_images/2023/08/18/espaa-2015-2-euros-conmemorativa-30-aniversario-bandera-ue-kLy8zhmUNY.jpg',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2015/joint_comm_2015_Spain.jpg', 2015),
  ('https://worbes-verlag.de/out/pictures/master/product/1/spa-2e-2016-aqudukt.jpg',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2016/comm_2016_spain.jpg', 2016),
  ('https://www.florinus.lv/resized/eec1c3d0a01a46748072cedb47e39b36-500x500-transparent/2017-spain-santa-maria-del-naranco-2-euro-coin.png',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2017/comm_2017_spain_asturias.jpg', 2017),
  ('https://www.coin-database.com/images/Spain/4490-v.jpg',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2018/comm_2018_spain_santiago.jpg', 2018),
  ('https://cdn.reppa.de/media/bc/45/bc/1750410717/917959-01.webp?ts=1750410717',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2018/comm_2018_spain_felipe.jpg', 2018),
  ('https://www.laposte.fr/ecom/occ/ecommerce/medias/sys_master/productsmedias/h1d/hdb/11173372657694/mp-600013739_media/mp-600013739_media.jpg_600Wx600H',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2019/comm_2019_es_Avila.jpg', 2019),
  ('https://www.fnmt.es/documents/10179/30529/2020%2Bmoneda2E%2BMudejar.jpg/f92aeb7a-57d5-a8ec-53be-7a2c39fbc084?t=1607510629500',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2020/comm_2020_es_unesco_aragon.jpg', 2020),
  ('https://www.fnmt.es/documents/10179/30529/2021%2Bmoneda2E%2BToledo.jpg/5b1d6c3e-0b1c-bdc3-95d2-07446d62c20f?t=1637748592212',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2021/comm_2021_es_unesco_toledo.jpg', 2021),
  ('https://www.fnmt.es/documents/10179/30529/2022%2Bmoneda2E%2BErasmus.jpg/e8e5d738-7375-3458-c951-4b2fd0b6b20f?t=1670598314425',
   'https://www.ecb.europa.eu/euro/coins/comm/html/comm_2022/Spain.jpg', 2022),
  ('https://www.ecb.europa.eu/euro/coins/common/shared/img/es/Spain_2euro_2015.jpg',
   'https://www.ecb.europa.eu/euro/coins/common/shared/img/es/Spain_2euro_2015.jpg', 2015);

INSERT INTO public.catalog_source (id,title,publisher,reference_uri,source_type,consulted_on,language,license_notes) VALUES
('20000000-0000-4000-8000-000000001227','Euro coins — national sides and commemorative coins','European Central Bank','https://www.ecb.europa.eu/euro/coins/html/es.en.html','official_primary','2026-12-27','en','Copyright BCE; reproducción fiel citando la fuente. No es una licencia abierta ni una autorización del Tesoro.')
ON CONFLICT (id) DO NOTHING;

CREATE TEMP TABLE target ON COMMIT DROP AS
SELECT image.id, r.old_uri, r.new_uri, new_issue.id AS issue_id
FROM replacement r
JOIN public.catalog_image image ON image.storage_uri = r.old_uri
JOIN public.catalog_issue old_issue ON old_issue.id = image.catalog_issue_id
JOIN public.catalog_issue new_issue ON new_issue.design_id = old_issue.design_id AND new_issue.year = r.shown_year;

DO $$ BEGIN
  IF (SELECT count(*) FROM target) <> 19 OR (SELECT count(DISTINCT id) FROM target) <> 19 THEN
    RAISE EXCEPTION 'Se esperaban 19 imágenes y se han encontrado %', (SELECT count(*) FROM target);
  END IF;
END $$;

UPDATE public.catalog_image image SET
  storage_uri = t.new_uri,
  catalog_issue_id = t.issue_id,
  author = 'Banco Central Europeo (autor de la fotografía no indicado)',
  reference_uri = CASE WHEN t.new_uri LIKE '%/comm/html/%'
    THEN regexp_replace(t.new_uri, '/(comm_[0-9]{4})/.*$', '/\1.en.html')
    ELSE 'https://www.ecb.europa.eu/euro/coins/html/es.en.html' END,
  license = 'Copyright BCE; reproducción fiel citando la fuente',
  attribution = 'Banco Central Europeo',
  restrictions = 'Uso privado sin redistribución; no equivale a autorización del Tesoro.',
  license_verified_on = DATE '2026-12-27'
FROM target t WHERE image.id = t.id AND t.old_uri <> t.new_uri;

UPDATE public.catalog_image image SET catalog_issue_id = t.issue_id
FROM target t WHERE image.id = t.id AND t.old_uri = t.new_uri;

UPDATE public.catalog_evidence evidence SET
  source_id = '20000000-0000-4000-8000-000000001227',
  excerpt = CASE WHEN evidence.field_name = 'image_type' THEN 'official_image' ELSE evidence.excerpt END,
  reviewed_at = now()
FROM target t
WHERE evidence.subject_type = 'catalog_image' AND evidence.subject_id = t.id
  AND evidence.field_name IN ('image_type','design_side_id','image_scope') AND t.old_uri <> t.new_uri;

COMMIT;
