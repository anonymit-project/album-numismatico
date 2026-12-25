# Auditoría de derechos de las imágenes del catálogo español

**Fecha de consulta:** 2026-12-25  
**Alcance:** 60 registros de imagen (60 URL), todos con tipo y correspondencia verificados. No se han solicitado permisos a los titulares.

## Inventario actual

Consulta de Supabase `cjwbupbdwnekngbgdfok`:

| Moneda | Diseños | Emisiones | Diseños con imágenes |
|---|---:|---:|---:|
| Euro español | 52 | 229 | 52 |
| Peseta española | 16 | 16 | 0 |
| **Total** | **68** | **245** | **52 diseños con imagen** |

- 71 registros de cara de diseño, 54 fuentes y 2.404 evidencias.
- 136 posiciones visuales (anverso/reverso): 104 cubiertas y 32 pendientes (104/104 EUR; 0/32 ESP).
- Las 60 imágenes están habilitadas por evidencia verificada. Las dos caras comunes de 10 céntimos usan fotografías Bundesbank inspeccionadas directamente; la cara nacional de 2 € Felipe VI usa imagen oficial BCE. Diez imágenes FNMT cubren emisiones 2020–2025 y dieciséis imágenes secundarias cubren emisiones conmemorativas 2 € 2007–2019.
- La separación de diseños nacionales de 2010 está respaldada por la [Orden EHA/2472/2009](https://app.bde.es/clf_www/leyes.jsp?fc=19-04-2026&id=85630&idart=85630) y por las imágenes actuales/anteriores publicadas por el Banco de España.
- No hay imágenes generadas por IA ni fotografías personales.

## Hallazgos sobre derechos

### Monedas euro

- La Comisión Europea establece que la cara común está protegida por derechos de la UE, con derechos cedidos a los Estados de la zona euro para su territorio. Permite reproducciones planas (sin relieve) fieles y que no perjudiquen la imagen del euro. Las caras nacionales se rigen por la legislación del Estado emisor; para la cara nacional de una conmemorativa remite a la autoridad nacional competente.
- El Banco de España indica que, para reproducir cualquier moneda euro, debe solicitarse autorización a la Dirección General del Tesoro y Política Financiera, conforme a los artículos 9 y 10 de la Ley 10/1975.
- Estas páginas oficiales deben leerse conjuntamente. La indicación española es más estricta que la regla general de reproducción plana de la cara común. No se presume que una licencia CC0/CC BY de la fotografía resuelva los derechos del diseño monetario subyacente.
- **Criterio operativo actual:** el usuario destina el álbum a uso doméstico y no se redistribuyen los archivos. Esto documenta el contexto de uso, pero no equivale a autorización legal ni convierte las imágenes en material de licencia abierta. Antes de publicar o distribuir el álbum debe obtenerse la autorización que corresponda.

Fuentes:
- Comisión Europea, reglas de copyright y reproducción de monedas y billetes: https://economy-finance.ec.europa.eu/euro/euro-coins-and-notes/copyright-and-reproduction-rules-euro-coins-and-notes_en
- Banco de España, preguntas frecuentes sobre billetes y monedas euro (apartado «Necesito reproducir una moneda de euro»): https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/monedas-euros/preguntas-frecuentes-sobre-billetes-y-monedas-en-euros.html
- Comisión Europea, documento sobre derechos de las caras nacionales (XLSX enlazado desde la página anterior): https://economy-finance.ec.europa.eu/document/download/2d5c4f98-07e0-450c-995a-d1655af47c72_en?filename=copyright_national_sides_euro_coins_info_for_europa_website.xlsx

### Billetes euro

- Los diseños de los billetes euro pertenecen al BCE. La Decisión BCE/2013/10 define cuándo una reproducción es lícita.
- Para reproducciones digitales completas se exige la palabra «SPECIMEN» en diagonal (longitud mínima 75 % de la longitud de la reproducción y altura mínima 15 % de su anchura) y resolución máxima de 72 dpi al 100 % del tamaño original.
- El BCE ofrece descargas oficiales de baja resolución ya marcadas «SPECIMEN». Es la vía preferente si se incorpora en el futuro un billete euro completo; no eliminar la marca ni sustituirla por una fotografía limpia.
- El Banco de España publica también su página de requisitos y autorización. Antes de importar una imagen concreta se verificará el encaje exacto con BCE/2013/10 y con el uso digital previsto.

Fuentes:
- BCE, imágenes y normas de reproducción: https://www.ecb.europa.eu/euro/banknotes/images/html/index.es.html
- BCE, preguntas frecuentes: https://www.ecb.europa.eu/euro/banknotes/images/html/ecb.faq_reproduction_rules_euro_banknotes.es.html
- Banco de España, normas de reproducción: https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/billetes-euros/contenido/normas-reproduccion/

### Peseta española

- Las condiciones del sitio de FNMT-RCM reservan a la entidad los derechos sobre los contenidos de su web y limitan la descarga/visualización/impresión a fines personales y no comerciales. Por tanto, las imágenes alojadas en FNMT no se copiarán al álbum por el mero hecho de estar publicadas allí.
- La ficha de una fotografía en Wikimedia Commons puede declarar CC0, CC BY u otra licencia para la fotografía del usuario que la subió. Esa licencia no demuestra por sí sola que el diseño monetario fotografiado esté libre de derechos.
- Cada candidato deberá superar dos comprobaciones independientes: (1) licencia de la fotografía; (2) situación de derechos y condiciones de reproducción del diseño de la moneda concreta. Si cualquiera queda ambigua, se descarta.

Fuente:
- FNMT-RCM, aviso legal: https://www.fnmt.es/aviso-legal

### Ejemplos de candidatos en Commons (no aprobados)

Estos ejemplos demuestran que existen fotografías con licencias abiertas declaradas, pero no se incorporan hasta resolver también los derechos del diseño monetario:

- 1 euro español 2020, CC0 declarado por el fotógrafo: https://commons.wikimedia.org/wiki/File:Espagne_-_Pi%C3%A8ce_de_1_euro_2020.jpg
- 2 euros España 2015, CC BY 4.0 declarado por el fotógrafo: https://commons.wikimedia.org/wiki/File:Moneda_2_euros_Espa%C3%B1a_2015.jpg
- 1 euro español 2019, CC0 declarado por el fotógrafo: https://commons.wikimedia.org/wiki/File:Espagne_-_Pi%C3%A8ce_de_1_euro_-_2019.jpg

## Revisión estática de PR #7

El código consulta `catalog_image` y exige URL HTTPS, `license` no vacía y `license_verified_on`. Sin embargo, antes de poblar datos debe reforzarse la admisión:

- La consulta no selecciona `author`, pese a que el esquema lo contiene.
- La lógica no exige autor/titular, atribución ni `reference_uri`; tampoco interpreta `restrictions`.
- Una licencia no vacía y una fecha no prueban por sí solas que los derechos del diseño subyacente estén cubiertos.
- Debe definirse explícitamente cómo se tratan imágenes ligadas a una emisión concreta mediante `catalog_issue_id`, para impedir que una fotografía anual se use como imagen común de un diseño si no representa exactamente esa cara.

No insertar datos de imagen hasta corregir y probar estos criterios. No requiere migración: los campos necesarios ya existen.

## Plan de curación para los 60 diseños

1. Exportar el inventario exacto de 60 diseños y sus dos caras desde el catálogo actual, conservando IDs y descripciones; no crear fichas por año.
2. Crear una matriz por cara (hasta 120 posiciones), con columnas: diseño, denominación, cara, candidato, URL original, autor/titular de la fotografía, licencia de la fotografía, titular/derechos del diseño, condiciones de reproducción, atribución, URL de referencia, decisión, fecha de verificación.
3. Priorizar fuentes institucionales para identificar exactamente el diseño y sus caras. Separar siempre «fuente de identificación» de «fuente de imagen» y «prueba de permiso».
4. Evaluar Commons solo archivo por archivo y licencia por licencia; descartar imágenes que no coincidan exactamente con la cara y variante del catálogo o que no permitan la reutilización prevista.
5. Registrar solo imágenes con derechos claros para fotografía y diseño, atribución y restricciones documentadas. Guardar la imagen en una ubicación estable y completar todos los metadatos de `catalog_image`.
6. Ejecutar una revisión visual de cada pareja anverso/reverso y validar la URL antes de publicar. Las caras sin imagen válida permanecen con el placeholder neutro previsto en D-047.

## Orden de trabajo propuesto

- **Bloque A:** completar la matriz de las 120 caras e investigar primero las 16 monedas de peseta y las 44 de euro por separado.
- **Bloque B:** implementar validación estricta de metadatos en el frontend y tests unitarios para imágenes incompletas, restricciones y asociación a emisión.
- **Bloque C:** incorporar únicamente el subconjunto de imágenes aprobado documentalmente; el resto mantiene placeholder.
- **Bloque D:** India se investigará después como catálogo separado de monedas y billetes, con normas RBI/legislación india específicas. No extrapolar las reglas europeas.

**Estado:** investigación inicial completada; matriz exhaustiva y selección de archivos pendientes. No se ha aprobado ni importado ninguna imagen.


## Actualización — criterio doméstico y primera búsqueda visual (2026-12-24)

El usuario confirma que el álbum tendrá un uso personal/doméstico. Se elimina el requisito de una auditoría jurídica desproporcionada o de licencia abierta perfecta como condición previa para investigar y documentar candidatos. **No se debe afirmar que un archivo es libre de derechos cuando no consta.** Para cada candidato basta con conservar una trazabilidad razonable: origen, autor/titular si aparece, URL de referencia, condiciones/licencia conocidas, atribución, restricciones y fecha de consulta. Cuando las condiciones no estén especificadas, indicarlo expresamente; no inventar una licencia.

### Candidatos oficiales inspeccionados

La página oficial del Banco de España presenta imágenes actuales y anteriores de las ocho caras nacionales y confirma el cambio de la cara común en las denominaciones de 10 céntimos a 2 euros desde 2007. Se inspeccionaron imágenes concretas:

- 1 céntimo (Catedral de Santiago, moneda fechada 2000): https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda1c_esp_n.jpg
- 2 céntimos (Catedral de Santiago, 2002): https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda2c_esp_n.jpg
- 5 céntimos (Catedral de Santiago, 1999): https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda5c_esp_n.jpg
- 10 céntimos (Cervantes, 2002): https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda10c_esp_n.jpg
- 1 euro Juan Carlos I (2010–2014): https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda1e_b_n.jpg
- 2 euros Juan Carlos I (1999–2009): https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda2e2_esp_n.jpg
- 2 euros generación posterior, pendiente de inspección: https://www.bde.es/f/webbe/EFE/BilletesYMonedas/IMAGENES/moneda2e2b_esp_n.jpg

Son candidatos de cara nacional y no deben asignarse a la cara común. Tampoco se deben generalizar a diseños con retrato o generación diferente. La página institucional es fuente de identificación, pero no declara en la ficha consultada una licencia abierta específica.

### Commons: coincidencias y descartes

- `ESP-1pta4.jpg` es una fotografía de una moneda de 1 peseta fechada en 1986, atribuida al fotógrafo Mvllez y con declaración de dominio público para la fotografía. **No coincide con el diseño catalogado de 1 peseta de 2000**; se descarta para ese registro.
- La categoría de monedas conmemorativas españolas de 2 € consultada solo contiene seis archivos; es un punto de partida, no una cobertura suficiente de los 29 diseños.
- El archivo «Moneda de 2000 pesetas España 1998» es un candidato nominal para el diseño de 2.000 pesetas de 1998, pero debe inspeccionarse cada cara y su ficha de derechos antes de asignarlo.

### Implementación

El frontend ya exige autor, referencia HTTPS, licencia/condiciones documentadas, atribución y fecha de verificación. Acepta que `restrictions` registre «uso personal» u otras condiciones conocidas, sin interpretarlas como licencia libre. Las imágenes vinculadas a una emisión concreta no se muestran como imagen general del diseño.

La tabla `catalog_image` no contiene una columna de tipo de activo, pero el esquema actual de `catalog_evidence` sí admite `subject_type='catalog_image'`. Se utilizará `field_name='image_type'` y `excerpt` con los valores controlados `photograph`, `official_image`, `digital_reproduction` o `ai_recreation`. La aplicación solo mostrará una imagen si esta clasificación tiene evidencia `verified`. No se necesita migración.


### Candidatos específicos adicionales inspeccionados (2026-12-24)

- Commons: existe una categoría específica para las 2.000 pesetas con imágenes de 1994 a 2001; varias fichas incluyen licencia CC0 del fotógrafo. Los archivos se deben revisar individualmente y dividir por cara si vienen como montaje.
- Commons: 1 peseta 2000–2001 en montaje CC BY-SA 3.0; 10 pesetas 2000 y 25 pesetas 2000 con fotografías identificadas por año y atribuidas a Mvllez. Se consideran candidatos de coincidencia más exacta, pendientes de revisión de cara.
- BCE: imagen oficial de 2 € España 2005 (Quijote), 2 € Poblet 2026 y 2 € artículo 49 2026 inspeccionadas visualmente y coincidentes con los diseños de catálogo.
- El índice anual del BCE cubre las páginas 2004–2026 y debe usarse para completar las conmemorativas españolas. Sus páginas incluyen créditos fotográficos; conservarlos y no asumir licencia abierta.



## Incorporación inicial de imágenes oficiales (2026-12-24)

Se incorporaron 9 imágenes de referencia en `catalog_image`, cada una asociada a un `catalog_issue_id` concreto. Como el esquema impone que `design_side_id` y `catalog_issue_id` sean excluyentes, la cara exacta se registra mediante evidencia `catalog_evidence.field_name='design_side_id'`; el tipo se registra como `image_type='official_image'`. La UI valida ambos datos antes de mostrar la imagen y muestra el año de la emisión fotografiada.

**Banco de España (6):** 2 c 2002, 10 c 2002, 20 c 2002, 50 c 2003, 1 € 2010 y 2 € 2002.
**BCE (3):** 2 € Quijote 2005, 2 € Poblet 2026 y 2 € artículo 49 2026.

Las fichas no publican una licencia abierta explícita para todos estos activos. Se registran titular/autor no indicado cuando corresponda, URL, fuente, atribución, condiciones no especificadas, uso doméstico privado y fecha de revisión. No se afirma que sean libres ni se redistribuyen.

Cobertura: 9/120 posiciones visuales (todas anversos/caras nacionales); 111 siguen pendientes. No se ha incorporado ninguna recreación IA ni fotografía personal.


## Segunda incorporación — caras comunes del euro (2026-12-24)

Se incorporan nueve imágenes oficiales publicadas por el BCE para las caras comunes de 1, 2, 5, 10, 20 y 50 céntimos, 1 euro y 2 euros. Incluye las dos variantes de 1 euro vinculadas a los diseños nacionales españoles de Juan Carlos I y Felipe VI. La imagen de 10 céntimos enlazada por el BCE es GIF; las restantes son JPG.

La página oficial identifica a Luc Luycx como diseñador de las caras comunes y publica los archivos de imagen, pero no identifica un fotógrafo individual ni declara una licencia abierta específica para las fotografías. Se registra explícitamente esa limitación: `author` indica que el autor fotográfico no consta, `license` indica copyright BCE y ausencia de licencia abierta declarada, y `restrictions` señala que no se ha verificado autorización específica y que el uso previsto es doméstico privado sin redistribución. No se afirma que los activos sean libres.

Cada imagen está vinculada a un `catalog_issue_id` español concreto; la cara se documenta mediante evidencia verificada `field_name='design_side_id'`, y el tipo mediante `field_name='image_type'` con `official_image`. No se ha modificado el esquema.

**Cobertura:** 18/120 posiciones visuales cubiertas (9 nacionales y 9 comunes); 102 pendientes. Quedan fuera deliberadamente las caras comunes antiguas de mapa UE-15 y las caras comunes de las demás emisiones conmemorativas de 2 euros hasta disponer de imágenes exactas y específicas.


## Aclaración sobre las condiciones generales de reutilización del BCE (2026-12-24)

Se ha revisado además el aviso legal y de copyright del BCE: https://www.ecb.europa.eu/services/using-our-site/disclaimer/html/index.en.html. Su apartado de copyright indica que se puede hacer uso gratuito de la información obtenida directamente del sitio, siempre que se reproduzca con exactitud y se cite al BCE como fuente. Si esa información se incorpora a documentos vendidos, deben comunicarse a los compradores las condiciones indicadas por el BCE.

Esta condición general del sitio **no es una licencia Creative Commons ni una declaración de dominio público**. La página de caras comunes publica directamente los archivos y no muestra un crédito fotográfico individual ni una condición específica adicional. Por ello, las nueve imágenes comunes se han actualizado en Supabase para registrar la base de reutilización general, las condiciones de reproducción exacta y atribución, y una evidencia verificable por imagen que enlaza al aviso legal. Si posteriormente aparece un crédito o condición particular asociado a un archivo, deberá revisarse individualmente.


## Actualización de auditoría — estado real y mapa antiguo UE-15 (2026-12-24)

Esta sección sustituye los recuentos del inventario inicial y documenta el estado después de la incorporación de 18 imágenes en Supabase.

### Inventario comprobado

Consulta directa de solo lectura y comprobación posterior de asociaciones:

- catalog_image: 18 registros, 17 URL distintas (la URL de la cara común de 1 € aparece en dos registros vinculados a emisiones de 2010 y 2015).
- Evidencias verificadas de imagen: 18 image_type, 18 design_side_id, 9 reuse_conditions; se añaden 9 image_scope para las caras comunes compartidas.
- Posiciones visuales con imagen: 47/120; pendientes: 73. El recuento cuenta cada posición de cara de cada diseño y permite reutilizar una imagen solo cuando la evidencia acredita que el design_side_id es idéntico. No equivale a 47 fotografías independientes ni a cobertura fotográfica por emisión.
- Sin migraciones ni cambios de esquema. Posesiones y emisiones no modificadas.

### Mapa antiguo de la UE-15: cinco denominaciones

La Comisión Europea ofrece una página oficial comparativa con las imágenes de primer diseño y nuevo diseño para €2, €1, 50, 20 y 10 céntimos. La página del Banco de España confirma que el primer diseño muestra los 15 Estados miembros y corresponde a monedas acuñadas hasta 2006; el diseño actualizado representa Europa geográfica y se introduce desde 2007. El DOUE 2006/C 225/05 describe la decisión y las nuevas caras comunes.

Candidatos oficiales localizados (imágenes pequeñas del primer diseño en la página de la Comisión Europea):

- 10 céntimos: https://economy-finance.ec.europa.eu/sites/default/files/styles/oe_theme_medium_no_crop/public/2017-01/common_side_cent10.png?itok=QOHeyqxo
- 20 céntimos: https://economy-finance.ec.europa.eu/sites/default/files/styles/oe_theme_medium_no_crop/public/2017-01/common_side_cent20.png?itok=1Ezs_HFi
- 50 céntimos: https://economy-finance.ec.europa.eu/sites/default/files/styles/oe_theme_medium_no_crop/public/2017-01/common_side_cent50.png?itok=TfhtVdwK
- 1 euro: https://economy-finance.ec.europa.eu/sites/default/files/styles/oe_theme_medium_no_crop/public/2017-01/common_side_euro1.png?itok=lQT7CIlf
- 2 euros: https://economy-finance.ec.europa.eu/sites/default/files/styles/oe_theme_medium_no_crop/public/2017-01/common_side_euro2.png?itok=-FUXuqcF

Las miniaturas se han localizado en la página institucional y se identifican como primer diseño, pero son pequeñas y no se han importado ni asociado a diseños. El Banco de España indica expresamente que para reproducir cualquier moneda euro debe solicitarse autorización a la Dirección General del Tesoro y Política Financiera (FAQ «Necesito reproducir una moneda de euro»). Por tanto, las cinco posiciones antiguas siguen pendientes de imagen reutilizable. La localización de un archivo oficial no se interpreta como permiso de reproducción. No se ha solicitado autorización.

Fuentes de verificación:
- Comisión Europea, caras comunes (comparativa de primer y nuevo diseño): https://economy-finance.ec.europa.eu/euro/euro-coins-and-notes/euro-coins/common-sides-euro-coins_en
- Banco de España, aspecto de las monedas y cronología del mapa UE-15: https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/monedas-euros/contenido/serie-moneda/
- Banco de España, FAQ sobre autorización de reproducción: https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/monedas-euros/preguntas-frecuentes-sobre-billetes-y-monedas-en-euros.html
- DOUE 2006/C 225/05, nueva cara común: https://www.bde.es/f/webbde/EYC/billemone/euro/monedas/ficheros/es/Nuevas_caras_comunes_monedas.pdf

### Asociaciones de caras comunes de las conmemorativas de 2 €

La base de datos contiene 32 diseños de 2 € (30 con cara común nueva y 2 con cara común antigua) y 54 emisiones. El reverso común actualizado tiene un único design_side_id compartido por 28 diseños conmemorativos y los diseños ordinarios correspondientes. La imagen BCE de 2 € ya catalogada se marca como shared_design_side y la aplicación la reutiliza en todos los diseños que referencian exactamente ese lado. Esto solo cubre el reverso común: no significa que las 28 caras nacionales conmemorativas tengan imagen ni que cada emisión tenga una fotografía individual.

Un diseño conmemorativo que conserva el reverso UE-15 no queda cubierto por la imagen nueva. La cara común antigua sigue pendiente por el bloqueo de autorización indicado arriba.

### Reglas de derechos — conclusión operativa

- La página BCE de caras comunes y su aviso legal registran condiciones generales de uso gratuito de información del sitio con reproducción exacta y atribución al BCE; no es una licencia Creative Commons ni una declaración de dominio público.
- Esa condición general no resuelve por sí sola el requisito español de autorización del Tesoro para reproducir monedas euro. No se incorporarán más imágenes de monedas euro al catálogo mientras la autorización no esté acreditada para el uso previsto.
- Las 18 imágenes existentes siguen catalogadas y visibles según la decisión de producto anterior, pero no se consideran jurídicamente autorizadas por esta auditoría: sus metadatos describen procedencia y condiciones conocidas, no una autorización del Tesoro. No se han retirado ni alterado.
- No se ha descargado ni incorporado ninguna imagen del mapa UE-15. No se ha creado ninguna recreación ni fotografía sintética.


## Corrección de duplicado — cara común de 1 euro (2026-12-24)

Se detectaron dos filas de catalog_image que apuntaban a la misma URL BCE de 1 euro, la misma cara común y los mismos metadatos, vinculadas a emisiones españolas de 2010 y 2015. Como ambas representan exactamente el mismo design_side_id y el ámbito compartido permite reutilizar una sola imagen en ambos diseños, se eliminó la fila redundante de 2015 y sus cuatro evidencias. No se eliminó ni modificó la emisión de 2015 ni su diseño; la cara común se resuelve por el lado compartido.

**Inventario final tras deduplicación:**
- 17 imágenes y 17 URL distintas: 9 imágenes de caras nacionales y 8 imágenes de caras comunes.
- Evidencias verificadas de imagen: 17 image_type, 17 design_side_id, 8 reuse_conditions y 8 image_scope (50 en total).
- Total de catalog_evidence: 2.057.
- Cobertura visual: 47/120 posiciones; 73 pendientes.
- Dos registros de posesión intactos; sin migraciones ni cambios de esquema.


## Revisión específica — caras nacionales de conmemorativas españolas de 2 € (2026-12-24)

### Comprobación de integridad del catálogo

La consulta directa a Supabase confirma 29 diseños conmemorativos españoles de 2 € entre 2005 y 2026. El desglose de F1-04/D-043 es coherente: 17 emisiones de la serie UNESCO, 5 diseños conjuntos de la zona euro y 7 diseños nacionales especiales. Las cinco emisiones conjuntas (Tratado de Roma 2007, UEM 2009, 10.º aniversario del euro 2012, bandera europea 2015 y Erasmus 2022) tienen un motivo común, no una cara nacional exclusiva de España. Por tanto, la curación de caras nacionales españolas debe abarcar 24 diseños, no 29.

### Cobertura real en Supabase

- 24 diseños con motivo nacional español.
- 3 imágenes nacionales vinculadas y verificadas: Don Quijote 2005, Monasterio de Poblet 2026 y artículo 49 de la Constitución 2026.
- 21 caras nacionales pendientes.
- La imagen de cara común de 2 € reutilizada por `design_side_id` no cubre ninguno de esos 21 anversos.
- No se ha modificado el catálogo ni las posesiones durante esta revisión.

### Fuentes primarias de identificación y candidatos

- BCE, índice anual de monedas conmemorativas y fichas por año (2005–2026): https://www.ecb.europa.eu/euro/coins/comm/html/index.es.html
- BCE 2025 — Salamanca: https://www.ecb.europa.eu/euro/coins/comm/html/comm_2025.es.html
- BCE 2026 — Poblet y artículo 49: https://www.ecb.europa.eu/euro/coins/comm/html/comm_2026.es.html
- FNMT, catálogo de emisiones españolas de 2 € (paginado; incluye descripción de anversos y referencias BOE): https://www.fnmt.es/productos-y-servicios/moneda-y-billetes/moneda-circulante/emisiones-de-2-euros
- Banco de España, serie de monedas euro: https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/monedas-euros/contenido/serie-moneda/
- Banco de España, FAQ sobre reproducción de monedas euro: https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/monedas-euros/preguntas-frecuentes-sobre-billetes-y-monedas-en-euros.html

Las páginas BCE muestran imágenes de los motivos y créditos fotográficos (por ejemplo, créditos anuales a colecciones numismáticas de Bundesbank y fotógrafos). FNMT ofrece imágenes y descripciones oficiales. Son fuentes adecuadas para identificar el diseño exacto, pero la publicación en esas webs no equivale a una licencia de reproducción. El Banco de España indica que para reproducir monedas euro debe solicitarse autorización a la Dirección General del Tesoro y Política Financiera. No se encontró una autorización pública aplicable a estas 21 caras.

### Decisión

No copiar ni insertar los 21 candidatos en `catalog_image` hasta disponer de autorización o de una licencia/permiso inequívoco que cubra también el diseño monetario. No utilizar recreaciones IA para imitar una cara oficial. Mantener el placeholder neutro y la trazabilidad de fuente. Las fichas oficiales enlazadas pueden utilizarse como referencia externa, sin presentarlas como imágenes integradas en el álbum.


## Revisión de imágenes de euros — 2026-12-25

El Banco de España indica que para reproducir cualquier moneda en euros debe solicitarse autorización a la Dirección General del Tesoro y Política Financiera. Las imágenes BDE de 1/2/5 céntimos se han identificado y contrastado, pero no se incorporan a Supabase ni se sirven en la aplicación hasta obtener esa autorización. Fuente: https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/monedas-euros/preguntas-frecuentes-sobre-billetes-y-monedas-en-euros.html.


## Uso privado del álbum — actualización 2026-12-25

- Por decisión expresa del usuario, el álbum doméstico continúa utilizando imágenes oficiales publicadas por BCE y Banco de España, sin tramitar una solicitud formal en esta fase.
- Se han añadido los reversos BCE de 10 c y 50 c (diseños UE-15 y mapa actualizado) y el anverso BDE de 1 € Felipe VI (imagen fechada 2019). Se mantienen las fuentes, atribuciones y condiciones registradas en `catalog_image`.
- Esto documenta la procedencia y la decisión de uso privado; no declara que exista autorización del Tesoro ni convierte las imágenes en material de licencia abierta. No se redistribuyen los archivos ni se presentan como dominio público.


## Auditoría de presentación — 2026-12-25

- El CSS aplicaba object-fit: cover y object-position: left center a todas las monedas, lo que podía cortar el borde opuesto y elementos de los anversos. Se elimina el recorte; monedas y billetes se presentan completos mediante object-fit: contain y proporción natural.
- Esta corrección es exclusivamente visual. No cambia la titularidad, licencia, autorización ni restricciones de ninguna imagen. Las condiciones de reproducción del BCE/Banco de España siguen siendo las descritas en esta auditoría; no se afirma que la decisión de uso doméstico constituya autorización legal.


## Fuentes incorporadas y revisión de derechos — 2026-12-25

- 1 € Felipe VI: imagen institucional del BCE de 2015 (540×540 px), publicada en la página de España. No se identifica autor individual ni licencia Creative Commons; se registra copyright BCE, atribución y uso privado sin redistribución. El cambio no constituye autorización de reproducción de moneda.
- 10 céntimos común: dos imágenes institucionales de la Comisión Europea (primer diseño UE-15 y diseño actualizado). La página oficial enlaza ambas imágenes bajo sus respectivas etiquetas. No se identifica licencia abierta específica; la evidencia de reutilización se ha corregido para no atribuirlas al BCE.
- El Banco de España indica que para reproducir cualquier moneda en euros debe solicitarse autorización a la Dirección General del Tesoro y Política Financiera. La utilización doméstica sin redistribución no se presenta como excepción legal ni como autorización. Mantener el aviso y no redistribuir las imágenes hasta disponer de permiso.
- La mejora de fuente no cambia el estado de derechos de las restantes imágenes ni concede derechos sobre ellas.


## Actualización de derechos — 2026-12-25

- El [Banco de España, en sus preguntas frecuentes](https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/monedas-euros/preguntas-frecuentes-sobre-billetes-y-monedas-en-euros.html), indica expresamente que para reproducir cualquier moneda en euros se debe solicitar autorización a la Dirección General del Tesoro y Política Financiera. No se presume una excepción por uso doméstico.
- La Ley 10/1975 recoge infracciones específicas por reproducción publicitaria o comercial sin autorización; no se interpreta aquí el alcance de una eventual excepción privada. La orientación del Banco de España se conserva como restricción en las 31 imágenes.
- Las imágenes BCE, BDE y Bundesbank se atribuyen a sus instituciones. No se ha identificado una licencia abierta general para estos archivos; la atribución y la URL de origen no sustituyen el permiso de reproducción.
- Las imágenes parcialmente verificadas no se muestran. No redistribuir archivos ni afirmar que el álbum tiene autorización de reproducción.


## Actualización de inventario — 2026-12-25

- 60 imágenes/60 URL; 60 con tipo y correspondencia verificados; ninguna con correspondencia parcialmente verificada.
- Cobertura estricta: 104/136 caras (104/104 EUR; 0/32 ESP). Las 32 pendientes son las caras de los 16 diseños de peseta, sin imágenes compatibles verificadas.
- Se sustituyeron los recursos PNG de 10 céntimos por fotografías Bundesbank 2006/2007 inspeccionadas directamente (716×716 y 500×500), y el anverso de 2 € Felipe VI por imagen oficial BCE 2015 (540×540). Se añadieron dieciséis imágenes de emisiones conmemorativas 2 € 2007–2019 desde catálogos secundarios y diez imágenes FNMT 2020–2025.
- Se añadieron imágenes BCE de los reversos comunes antiguos de 20 c, 1 € y 2 €. La moneda conmemorativa de 2 € de 2005 queda cubierta por ambas caras.
- La calidad visual sigue siendo desigual: seis imágenes BDE de la generación nacional actual tienen 208×208 px y el Quijote 2005 270×270 px. Están verificadas en correspondencia, pero se deben mejorar por resolución cuando se encuentre una fuente institucional mejor.

- La resolución exacta no se ha medido todavía en 18 recursos secundarios/FNMT; están visualmente inspeccionados y su correspondencia está verificada. Se mantiene la mejora de resolución como tarea separada.


## Revisión de clasificación de procedencia — 2026-12-25 (auditoría directa)

La consulta de evidencias verificadas encontró seis imágenes con tipo `official_image` cuyo autor registrado era un catálogo o comercio secundario: Coin Database (2), Florinus (1), K-Colección (1), Münzenversandhaus Reppa GmbH (1) y Worbes-Verlag (1). Se corrigió el campo de clasificación a `photograph` en `catalog_evidence`. Esta corrección no concede derechos de reproducción ni modifica la atribución, titularidad o restricciones: siguen siendo recursos de terceros sin licencia abierta identificada. La clasificación fotográfica describe la naturaleza del archivo, no su autorización de uso.

La consulta también confirma 60 registros de imagen y 60 URL. El estado `verification_status='verified'` no debe interpretarse como licencia autorizada: significa que la evidencia registrada fue revisada, no que exista permiso de reproducción. La revisión de dimensiones y visualización directa de los 60 archivos sigue pendiente.


## Alcance de la auditoría histórica — 2026-12-25

La existencia de una fuente institucional que identifique una moneda o billete no prueba que el archivo visual esté autorizado para reproducción. La matriz NUMISMATIC_COVERAGE_MATRIX separa identificación histórica, registro numismático, disponibilidad de imagen e inspección visual. La FNMT publica un catálogo amplio de tipos y variantes de moneda española; sus datos bibliográficos no constituyen licencia para reproducir fotografías o diseños. Las 60 imágenes actuales no se han vuelto a inspeccionar físicamente en esta revisión y su estado de evidencia no debe interpretarse como autorización.
