-- Limpieza del catálogo tras una carga de Wikidata. Idempotente y sin borrados:
-- las casillas sobrantes quedan 'rejected' (la app no las lee) y se recuperan cambiando ese estado.
-- 1) Una subunidad o un alias no es otra moneda. 2) Fuera fantasías, euros sueltos y casillas repetidas.
BEGIN;

-- issuer NULL = cualquier emisor. Valor nuevo = valor * mul / div. to_ref: ISO o Q de Wikidata.
CREATE TEMP TABLE rule(from_q text, issuer text, to_ref text, to_name text, mul int, div int) ON COMMIT DROP;
INSERT INTO rule VALUES
 ('Q104664906',NULL,'AFN',NULL,1,100), ('Q4220767',NULL,'ALL',NULL,1,100), ('Q2377701',NULL,'EUR',NULL,1,100),
 ('Q9285250',NULL,'SAR',NULL,1,100), ('Q4069709',NULL,'AMD',NULL,1,100), ('Q1415602','Bielorrusia','BYN',NULL,1,100),
 ('Q1415602','Rusia','Q15788',NULL,1,100), ('Q4385523',NULL,'MMK','kyat birmano',1,100), ('Q1071508',NULL,'BTN',NULL,1,100),
 ('Q1533172','Dinamarca','DKK',NULL,1,100), ('Q1533172','Noruega','NOK',NULL,1,100), ('Q28320015',NULL,'FIM',NULL,1,100),
 ('Q4100363',NULL,'GMD',NULL,1,100), ('Q2339278',NULL,'GEL','lari georgiano',1,100),
 ('Q134397947',NULL,'GHS','cedi ghanés',1,100), ('Q111709161',NULL,'GHS','cedi ghanés',1,1),
 ('Q1480044',NULL,'INR',NULL,1,100), ('Q142231077',NULL,'CDF',NULL,1,100), ('Q1053637',NULL,'CDF',NULL,1,100),
 ('Q1553039',NULL,'NIO',NULL,1,100), ('Q2641324',NULL,'MNT',NULL,1,100), ('Q9164298',NULL,'OMR',NULL,1,1000),
 ('Q13648227',NULL,'PLN',NULL,1,100), ('Q111080661',NULL,'PLN',NULL,1,1), ('Q112226570',NULL,'LTL',NULL,1,100),
 ('Q121463952',NULL,'LAK','kip laosiano',1,100), ('Q111182533',NULL,'LAK','kip laosiano',1,1),
 ('Q15139341',NULL,'CNY',NULL,1,100), ('Q165717',NULL,'DEM',NULL,1,100), ('Q30747944',NULL,'Q111080352',NULL,1,100),
 ('Q191830','Irán','Q2399673',NULL,1,1000), ('Q1000389','Irán','Q2399673',NULL,1,20), ('Q1550199','Irán','Q2399673',NULL,10,1),
 ('Q2269590',NULL,'JPY',NULL,1,100), ('Q75018551',NULL,'JPY',NULL,1,1000),
 ('Q123560999',NULL,'Q1887019',NULL,1,240), ('Q123717429',NULL,'Q1887019',NULL,1,20),
 ('Q190951','Nueva Zelanda','Q1472704',NULL,1,1),
 ('Q21634156',NULL,'UAH',NULL,1,1), ('Q115216722',NULL,'MVR',NULL,1,1), ('Q111583773',NULL,'HTG',NULL,1,1),
 ('Q14961002',NULL,'TRY',NULL,1,1), ('Q622599',NULL,'CSK',NULL,1,1), ('Q24249808',NULL,'BOB',NULL,1,1),
 ('Q8351983',NULL,'Q32361',NULL,1,1), ('Q111182874',NULL,'MZN','metical mozambiqueño',1,100),
 ('Q191830','Irak','IQD',NULL,1,1),
 ('Q203607',NULL,'NLG',NULL,1,1), ('Q111079828',NULL,'GRD',NULL,1,1);

INSERT INTO currency (name, iso4217_code)
SELECT DISTINCT r.to_name, r.to_ref FROM rule r WHERE r.to_name IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM currency c WHERE c.iso4217_code = r.to_ref);

CREATE TEMP TABLE move ON COMMIT DROP AS
SELECT d.id AS design_id, d.item_type, t.id AS currency_id, r.mul, r.div
FROM catalog_design d
JOIN issuer i ON i.id = d.primary_issuer_id
JOIN external_identifier e ON e.subject_type = 'currency' AND e.subject_id = d.currency_id
JOIN rule r ON r.from_q = e.external_id AND (r.issuer IS NULL OR r.issuer = i.name)
JOIN LATERAL (SELECT c.id FROM currency c LEFT JOIN external_identifier x ON x.subject_type = 'currency' AND x.subject_id = c.id
              WHERE c.iso4217_code = r.to_ref OR x.external_id = r.to_ref ORDER BY c.id LIMIT 1) t ON t.id <> d.currency_id
WHERE d.description LIKE '%(sin confirmar)';

CREATE TEMP TABLE target ON COMMIT DROP AS
SELECT m.design_id, m.item_type, m.currency_id, m.mul, m.div, o.label,
       o.value_numerator * m.mul AS n, o.value_denominator * m.div AS q
FROM move m JOIN catalog_design d ON d.id = m.design_id JOIN denomination o ON o.id = d.denomination_id;

INSERT INTO denomination (currency_id, item_type, label, value_numerator, value_denominator)
SELECT DISTINCT ON (currency_id, item_type, label) currency_id, item_type, label, n / gcd(n, q), q / gcd(n, q)
FROM target ORDER BY currency_id, item_type, label
ON CONFLICT (currency_id, item_type, label) DO NOTHING;

-- Diseño y emisiones en una sola sentencia: la clave ajena compuesta se comprueba al final.
WITH moved AS (
  UPDATE catalog_design d SET currency_id = t.currency_id, denomination_id = o.id
  FROM target t JOIN denomination o ON o.currency_id = t.currency_id AND o.item_type = t.item_type AND o.label = t.label
  WHERE d.id = t.design_id RETURNING d.id)
UPDATE catalog_issue s SET currency_id = t.currency_id,
  face_value_numerator = s.face_value_numerator * t.mul / gcd(s.face_value_numerator * t.mul, s.face_value_denominator * t.div),
  face_value_denominator = s.face_value_denominator * t.div / gcd(s.face_value_numerator * t.mul, s.face_value_denominator * t.div)
FROM target t JOIN moved m ON m.id = t.design_id WHERE s.design_id = t.design_id;

-- Monedas distintas que se llamaban igual: el nombre las separa.
UPDATE currency c SET name = v.name
FROM external_identifier e, (VALUES
 ('Q117325064','peso chileno antiguo'), ('Q110981396','peso mexicano antiguo'), ('Q10366257','real antiguo (réis)'),
 ('Q32361','cruzeiro de 1942'), ('Q10261894','cruzeiro de 1967'), ('Q10261896','cruzeiro de 1990'),
 ('Q110899833','peso uruguayo antiguo'), ('Q1606309','sol de oro'), ('Q115236002','peso argentino antiguo'),
 ('Q111080352','chelín austríaco'), ('Q2399673','qiran iraní (con dinar, shahi y tomán)'),
 ('Q15788','rublo imperial y soviético'), ('Q112309425','rublo de 1992')) AS v(q, name)
WHERE e.subject_type = 'currency' AND e.subject_id = c.id AND e.external_id = v.q AND c.name <> v.name;

-- Un marco de Alemania Oriental es de Alemania Oriental.
WITH moved AS (
  UPDATE catalog_design d SET primary_issuer_id = e.id FROM issuer a, issuer e, currency c
  WHERE d.primary_issuer_id = a.id AND a.name = 'Alemania' AND e.name = 'Alemania Oriental' AND c.id = d.currency_id AND c.iso4217_code = 'DDM'
  RETURNING d.id, d.primary_issuer_id)
UPDATE catalog_issue s SET issuer_id = m.primary_issuer_id FROM moved m WHERE s.design_id = m.id;

-- Un mismo país no sale dos veces con el nombre de una etapa histórica.
WITH moved AS (
  UPDATE catalog_design d SET primary_issuer_id = n.id FROM issuer o, issuer n, (VALUES
    ('Hong Kong británico','Hong Kong'), ('isla de Irlanda','Irlanda'), ('Primer Imperio francés','Francia'),
    ('Tercera República Francesa','Francia'), ('Alemania nazi','Alemania'), ('República de Weimar','Alemania'),
    ('Imperio ruso','Rusia'), ('Zarato de Polonia (1815-1915)','Polonia'), ('República de las Dos Naciones','Polonia'),
    ('shogunato Tokugawa','Japón')) AS v(old, new)
  WHERE d.primary_issuer_id = o.id AND o.name = v.old AND n.name = v.new RETURNING d.id, d.primary_issuer_id)
UPDATE catalog_issue s SET issuer_id = m.primary_issuer_id FROM moved m WHERE s.design_id = m.id;

-- Nunca se oculta una casilla marcada o con pieza propia.
CREATE TEMP TABLE candidate ON COMMIT DROP AS
SELECT d.* FROM catalog_design d WHERE d.description LIKE '%(sin confirmar)'
  AND NOT EXISTS (SELECT 1 FROM user_collection_entry u WHERE u.catalog_design_id = d.id);

CREATE TEMP TABLE hide ON COMMIT DROP AS
-- los euros ya están, completos, desde la fuente oficial
SELECT c.id FROM candidate c JOIN currency m ON m.id = c.currency_id WHERE m.iso4217_code = 'EUR'
UNION
-- fantasías «valor - ciudad», fichas de balneario y personajes
SELECT c.id FROM candidate c WHERE c.description ~ '^\d+ (Dollar|Franc|Pfennig|Yen|Pound|Yuan)s? - (Beijing|Bern|Paris|Berlin|Tokyo|Rome|Vienna|Madrid|London) \(|Merki|Tio Patinhas|Polish Radio'
UNION
-- billete genérico cuando ya hay uno oficial del mismo valor
SELECT c.id FROM candidate c JOIN catalog_issue s ON s.design_id = c.id WHERE c.item_type = 'banknote'
  AND NOT EXISTS (SELECT 1 FROM catalog_image g WHERE g.catalog_issue_id = s.id) AND EXISTS (
  SELECT 1 FROM catalog_design o JOIN catalog_issue os ON os.design_id = o.id
  WHERE o.item_type = 'banknote' AND (o.description NOT LIKE '%(sin confirmar)' OR EXISTS (SELECT 1 FROM catalog_image g WHERE g.catalog_issue_id = os.id))
    AND o.id <> c.id AND o.primary_issuer_id = c.primary_issuer_id
    AND o.currency_id = c.currency_id AND os.face_value_numerator * s.face_value_denominator = os.face_value_denominator * s.face_value_numerator)
UNION
-- misma casilla repetida. En monedas el año, el metal y la palabra «coin» no hacen otro anverso.
SELECT id FROM (
  SELECT c.id, row_number() OVER (PARTITION BY c.primary_issuer_id, c.currency_id, c.item_type,
    CASE WHEN c.item_type = 'coin' THEN regexp_replace(regexp_replace(regexp_replace(lower(replace(c.description, ' (sin confirmar)', '')),
        '\s*\(([\d\s–,/-]+|((non[- ]?)?magnetic|steel|copper|nickel|brass|bronze|aluminium|aluminum|plated|clad|zinc|iron|[ ;,-])+)\)', '', 'g'),
        '\s+coin\M', '', 'g'), '[\s,]+(1[5-9]|20)\d\d\s*$', '') ELSE lower(c.description) END,
    (SELECT string_agg(DISTINCT face_value_numerator || '/' || face_value_denominator
       || CASE WHEN c.item_type = 'coin' THEN '' ELSE ':' || coalesce(year::text, '') END, ',') FROM catalog_issue WHERE design_id = c.id)
    ORDER BY length(c.description), c.id) AS n
  FROM candidate c JOIN currency m ON m.id = c.currency_id
  WHERE c.validation_status <> 'rejected' AND m.iso4217_code IS DISTINCT FROM 'ESP') x WHERE n > 1
UNION
-- ficha genérica de una denominación («Moneda de un yen», «Canadian fifty-cent coin») si ya hay monedas de ese valor
SELECT c.id FROM candidate c JOIN catalog_issue s ON s.design_id = c.id
WHERE c.item_type = 'coin' AND c.description ~ '^(Moneda de |(Australian|Bangladeshi|Canadian|Hong Kong|Indian|New Zealand) [^()]*coin |(Five|One) [Gg]uilder coin|(quarter|dime|nickel|penny)( de Roosevelt)? \()'
  AND EXISTS (SELECT 1 FROM catalog_design o JOIN catalog_issue os ON os.design_id = o.id
    WHERE o.id <> c.id AND o.validation_status <> 'rejected' AND o.item_type = 'coin' AND o.primary_issuer_id = c.primary_issuer_id AND o.currency_id = c.currency_id
      AND o.description !~ '^(Moneda de |(Australian|Bangladeshi|Canadian|Hong Kong|Indian|New Zealand) |(Five|One) [Gg]uilder coin|(quarter|dime|nickel|penny)( de Roosevelt)? \()'
      AND os.face_value_numerator * s.face_value_denominator = os.face_value_denominator * s.face_value_numerator)
UNION
-- el mismo billete ya está desde el banco emisor, con otro nombre de serie
SELECT c.id FROM candidate c JOIN issuer i ON i.id = c.primary_issuer_id JOIN catalog_issue s ON s.design_id = c.id
JOIN catalog_image g ON g.catalog_issue_id = s.id AND g.side = 'obverse'
WHERE c.item_type = 'banknote' AND EXISTS (SELECT 1 FROM catalog_design o JOIN catalog_issue os ON os.design_id = o.id
  WHERE o.item_type = 'banknote' AND o.description NOT LIKE '%(sin confirmar)' AND o.primary_issuer_id = c.primary_issuer_id
    AND o.currency_id = c.currency_id AND os.face_value_numerator = s.face_value_numerator AND os.face_value_denominator = s.face_value_denominator
    AND ((i.name = 'Japón' AND g.storage_uri ~ ('Series_' || substring(o.description FROM 'serie ([A-F])$') || '_'))
      OR (i.name = 'Australia' AND c.description LIKE '%2.ª serie (1992–2016)%' AND o.description LIKE '%primera serie de polímero%')));

UPDATE catalog_design d SET validation_status = 'rejected' FROM hide h WHERE d.id = h.id AND d.validation_status <> 'rejected';

-- Monedas sin foto: una casilla por país, moneda y valor (decisión de Cristian, 2026-12-29).
CREATE TEMP TABLE one_box ON COMMIT DROP AS
SELECT *, bool_or(pic OR marked) OVER g AS covered, count(*) OVER g AS size, row_number() OVER (g ORDER BY pic DESC, marked DESC, (description ~ ' - '), length(description), id) AS n
FROM (SELECT d.id, d.primary_issuer_id, d.currency_id, d.description, s.v, s.label,
    EXISTS (SELECT 1 FROM catalog_image i JOIN catalog_issue x ON x.id = i.catalog_issue_id WHERE x.design_id = d.id)
      OR EXISTS (SELECT 1 FROM catalog_image i WHERE i.design_side_id = d.obverse_side_id) AS pic,
    EXISTS (SELECT 1 FROM user_collection_entry u WHERE u.catalog_design_id = d.id) AS marked
  FROM catalog_design d JOIN currency c ON c.id = d.currency_id
  JOIN LATERAL (SELECT face_value_numerator::numeric / face_value_denominator AS v, face_value_original AS label
    FROM catalog_issue WHERE design_id = d.id ORDER BY 1, id LIMIT 1) s ON true
  WHERE d.item_type = 'coin' AND d.validation_status <> 'rejected' AND c.iso4217_code IS DISTINCT FROM 'EUR' AND c.iso4217_code IS DISTINCT FROM 'ESP') x
WINDOW g AS (PARTITION BY primary_issuer_id, currency_id, v);
-- La que queda no puede llevar el nombre de un gobernante o de un año concreto.
UPDATE catalog_design d SET description = o.label || ' (sin confirmar)' FROM one_box o
WHERE d.id = o.id AND o.n = 1 AND o.size > 1 AND NOT o.pic AND NOT o.marked AND d.description LIKE '%(sin confirmar)';
UPDATE catalog_design d SET validation_status = 'rejected' FROM one_box o
WHERE d.id = o.id AND NOT o.pic AND NOT o.marked AND (o.covered OR o.n > 1) AND d.description LIKE '%(sin confirmar)';

COMMIT;
