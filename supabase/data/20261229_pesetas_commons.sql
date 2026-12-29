INSERT INTO public.catalog_source (id,title,publisher,reference_uri,source_type,consulted_on,language,license_notes) VALUES
('20000000-0000-4000-8000-000000001229','Fotografías de pesetas','Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Peseta_coins','community_reference','2026-12-29','mul','Licencia libre por fichero.')
ON CONFLICT (id) DO NOTHING;
-- Pesetas: fotos de Wikimedia Commons con licencia libre. Elegidas por el nombre del fichero, SIN revisión visual.
WITH au(c,author) AS (VALUES (1,'Chencho Q.'),
(2,'Fábrica Nacional de Moneda y Timbre (coins), Juan Luis (maravedis.net) (photograph)'),
(3,'Fábrica Nacional de Moneda y Timbre (coin), Juan Luis (maravedis.net) (photograph)'),
(4,'Amfeli'),
(5,'w:ru:user:Дмитрий Никонов'),
(6,'MottaW'),
(7,'Syum90'),
(8,'Unknown'),
(9,'Fábrica Nacional de Moneda y Timbre (coin), Mvllez (photograph)'),
(10,'Albertomos'),
(11,'Joseadolfo'),
(12,'Jolle~commonswiki'),
(13,'Tafol'),
(14,'Paginazero')),
li(c,license) AS (VALUES (1,'CC0'),
(2,'Public domain'),
(3,'CC BY 4.0'),
(4,'CC BY-SA 3.0 / GFDL'),
(5,'CC BY-SA 3.0'),
(6,'CC BY-SA 4.0 / Public domain'),
(7,'GFDL / CC BY 3.0'),
(8,'CC BY 3.0'),
(9,'CC BY 4.0 / Public domain'),
(10,'GFDL / CC BY-SA 3.0')),
f(num,den,yr,name,side,au,li) AS (VALUES
(1,100,1870,'1870_1_Centimo.jpg','both',1,1),
(1,100,1906,'Alfonso13ctm1_1906.jpg','both',2,2),
(1,100,1912,'Alfonso13ctmp_1913.jpg','both',2,2),
(1,50,1904,'Alfonso13ctms2_1904.jpg','both',2,2),
(1,50,1911,'Alfonso13ctms2_1911.jpg','both',2,2),
(1,20,1877,'Alfonso12ctms5.jpg','both',3,2),
(1,20,1941,'1945_5_Centimo.jpg','both',1,1),
(1,10,1959,'1959_10_Centimos.jpg','both',1,1),
(1,4,1925,'Alfonso13ctms25_1925.jpg','both',2,2),
(1,4,1927,'Alfonso13ctms25_1927.jpg','both',2,2),
(1,4,1937,'Moneda_de_25_céntimos_España_1937.jpg','both',4,3),
(1,2,1880,'Alfonso12ctms50.jpg','both',3,2),
(1,2,1889,'Alfonso13ctms50_1892.jpg','both',2,2),
(1,2,1894,'Alfonso13ctms50_1894.jpg','both',2,2),
(1,2,1896,'Alfonso13ctms50_1900.jpg','both',2,2),
(1,2,1904,'Alfonso13ctms50_1904.jpg','both',2,2),
(1,2,1975,'1975_50_Centimos.jpg','both',1,1),
(1,1,1876,'Alfonso12peseta1-a.jpg','both',3,2),
(1,1,1889,'Alfonso13pta1_1891.jpg','both',2,2),
(1,1,1893,'Alfonso13pta1_1893.jpg','both',2,2),
(1,1,1903,'Alfonso13pta1_1903.jpg','both',2,2),
(1,1,1966,'Espana_1_peseta_1966.jpg','obverse',5,4),
(1,1,1966,'Espana_1_peseta_1966-2.jpg','reverse',5,4),
(1,1,1975,'1975_1_Pesetas.jpg','both',1,1),
(1,1,1980,'Ttm-moneda-una-peseta-juan-carlos-i--espanna-82-1980.jpg','obverse',6,3),
(2,1,1870,'2_pesetas_1870_1.JPG','obverse',7,5),
(2,1,1870,'2_pesetas_1870_2.JPG','reverse',7,5),
(2,1,1879,'Spanien,_Alfons_XII._1879,_Inventarnummer_3.2._7658.jpg','obverse',8,3),
(2,1,1879,'Spanien,_Alfons_XII._1879,_Inventarnummer_3.2._7658_(2).jpg','reverse',8,3),
(2,1,1889,'Alfonso13pts2_1889.jpg','both',2,2),
(2,1,1905,'1905_2_Pesetas.jpg','both',1,1),
(2,1,1982,'ESP-2ptas.jpg','both',9,2),
(5,2,1953,'1953_2,5_Pesetas.jpg','both',1,1),
(5,1,1877,'1877-Spagna-5-Pesetas-Alfonso-XII-d.jpg','obverse',10,6),
(5,1,1877,'1877-Spagna-5-Pesetas-Alfonso-XII-r.jpg','reverse',10,6),
(5,1,1885,'5_pesetas_1883.jpg','both',11,7),
(5,1,1892,'Alfonso13pts5_1894.jpg','both',2,2),
(5,1,1896,'Alfonso13pts5_1897.jpg','both',2,2),
(5,1,1949,'1949_5_pesetas.jpg','both',1,1),
(5,1,1975,'1975_5_Pesetas.jpg','both',1,8),
(5,1,1980,'1980-Spagna-5-pesetas-d.jpg','obverse',10,9),
(5,1,1980,'1980-Spagna-5-pesetas-r.jpg','reverse',10,9),
(5,1,1993,'5_pesetas-jacobeo-observe_0001.jpg','obverse',12,10),
(5,1,1993,'5_peseta-jacobeo-reverse.jpg','reverse',12,10),
(5,1,1994,'5_pesetas_1994_aragon.png','both',13,10),
(5,1,1995,'5_pesetas_1995_asturias.png','both',13,10),
(5,1,1996,'5_pesetas_1996_la_rioja.png','both',13,10),
(5,1,1997,'5_pesetas_1997_islas_baleares.png','both',13,10),
(5,1,1999,'5_pesetas_1999_murcia.png','both',13,10),
(25,1,1975,'1975_25_Pesetas.jpg','both',1,1),
(25,1,1980,'1980-Spagna-25-pesetas-d.jpg','obverse',10,9),
(25,1,1980,'1980-Spagna-25-pesetas-r.jpg','reverse',10,9),
(25,1,1991,'25_pesetas_1991_barcelona_92.png','both',13,10),
(25,1,1993,'Spagna_25_ptas_pais_vasco.JPG','both',14,2),
(25,1,1994,'25_pesetas-canarias-real-observe.jpg','both',12,10),
(25,1,1994,'25_pesetas-canaris-real-reverse.jpg','both',12,10),
(25,1,1995,'25_pesetas_1995_castilla_leon.png','both',13,10),
(25,1,1997,'25_pesetas_1997_melilla.png','both',13,10),
(25,1,1998,'25_pesetas_1998_ceuta.png','both',13,10),
(50,1,1975,'1975_50_Pesetas.jpg','both',1,1),
(50,1,1992,'50_pesetas_1992_barcelona_92_pedrera.png','both',13,10),
(200,1,1986,'ESP-200ptas1.jpg','both',9,2),
(2000,1,1996,'Moneda_2000_pesetas_España_1996.jpg','both',4,3),
(2000,1,1997,'Moneda_2000_pesetas_España_1997.jpg','both',4,3),
(2000,1,1998,'1998_2000_Pesetas.jpg','both',1,1),
(2000,1,1999,'Moneda_2000_pesetas_España_1999.jpg','both',4,3),
(2000,1,2000,'2000_2000_Pesetas.jpg','both',1,1),
(2000,1,2001,'2001_2000_Pesetas.jpg','both',1,1)),
x AS (
 SELECT i.id issue, s.side, CASE s.side WHEN 'obverse' THEN d.obverse_side_id ELSE d.reverse_side_id END design_side,
  'https://upload.wikimedia.org/wikipedia/commons/'||left(md5(f.name),1)||'/'||left(md5(f.name),2)||'/'||f.name
   ||CASE WHEN f.side='both' THEN CASE s.side WHEN 'obverse' THEN '#anverso' ELSE '#reverso' END ELSE '' END uri,
  'https://commons.wikimedia.org/wiki/File:'||f.name page, au.author, li.license
 FROM f JOIN au ON au.c=f.au JOIN li ON li.c=f.li
 JOIN public.catalog_design d ON d.currency_id='10000000-0000-4000-8000-000000000002'
 JOIN public.catalog_issue i ON i.design_id=d.id AND i.face_value_numerator=f.num AND i.face_value_denominator=f.den AND i.year=f.yr
 CROSS JOIN (VALUES ('obverse'),('reverse')) s(side)
 WHERE (f.side='both' OR f.side=s.side)
  AND NOT EXISTS (SELECT 1 FROM public.catalog_image z WHERE z.catalog_issue_id=i.id)
), ins AS (
 INSERT INTO public.catalog_image (catalog_issue_id,storage_uri,reference_uri,side,author,license,attribution,restrictions,license_verified_on,image_kind,image_scope,validation_status)
 SELECT issue,uri,page,side,author,license,author||' · Wikimedia Commons','Citar autor y licencia.',DATE '2026-12-29','photograph','issue_specific','validated' FROM x
 RETURNING id, storage_uri
)
INSERT INTO public.catalog_evidence (source_id,subject_type,subject_id,field_name,excerpt,verification_status,reviewed_at,reviewer)
SELECT '20000000-0000-4000-8000-000000001229','catalog_image',ins.id,v.field,v.val,'verified',now(),'commons-por-nombre-sin-revision-visual'
FROM ins JOIN x ON x.uri=ins.storage_uri
CROSS JOIN LATERAL (VALUES ('image_type','photograph'),('image_scope','issue_specific'),('design_side_id',x.design_side::text)) v(field,val);
