## Estado vigente — 2026-12-27

- Auditoría completa y prioridades en `docs/AUDIT_2026-12-27.md`; prevalece sobre las cifras históricas de este documento.
- Corregidos: CI, recorte de anversos panorámicos del BDE, paginación de consultas y aviso de imágenes caídas. Añadida la ficha de pieza con ambas caras a color, procedencia y datos técnicos.
- **No ejecutar `supabase/seed.sql` contra la base real**: desharía la separación de diseños de 2010.
- Pendiente: contraste con Supabase y aplicar allí `supabase/data/20261227_official_ecb_images.sql` (18 imágenes oficiales).

## Piloto técnico inicial de ingesta — 2026-12-25 (última actualización)

- Verificado que el commit de partida indicado por el usuario existe: 95caa53cec6fd143cacf336cce9aa8065ac30075. Se trabajó exclusivamente en feature/visual-album-first-pass; main y Supabase no se modificaron.
- Añadido un extractor Python sin dependencias para paquetes CELLAR/Formex, con salida JSON versionada, trazabilidad por URI/ID externo y extracción conservadora de párrafos, fechas ISO, literales numéricos y referencias de imagen.
- Añadidas cuatro pruebas unittest y un fixture XML sintético. Las pruebas locales equivalentes del extractor ejecutaron correctamente (3/3); todavía no hay ejecución CI confirmada para los commits nuevos.
- Límite deliberado: el extractor NO interpreta automáticamente los párrafos como campos numismáticos, NO crea diseños/emisiones, NO fusiona registros y NO publica. El resultado permanece pendiente de mapeo y revisión. La muestra de test es sintética, no el XML original del CELLAR.
- CELLAR/Formex continúa siendo la fuente más prometedora para monedas euro publicadas en el Diario Oficial: los casos manuales documentados incluyen Lituania y Mónaco; EUR-Lex C/2025/3839 acredita un aviso español de moneda de 2 € en circulación. No demuestra inventario de todas las monedas españolas ni billetes.
- No se ha identificado ni verificado todavía una fuente automatizable, abierta y suficientemente completa para billetes españoles e internacionales. Wikidata CC0 sirve para descubrimiento de entidades, no como catálogo numismático completo ni evidencia primaria de emisión.
- No se ha ejecutado DDL, migración, escritura Supabase ni importación de datos/imágenes. No hay porcentaje honesto de autoimportación publicable: falta medir sobre un corpus original etiquetado y un mapeo semántico multilingüe.
- Bloqueo real: incorporar muestras Formex originales con derechos compatibles/checksum, validar variaciones estructurales y mapear campos en español/lituano/inglés; además seleccionar una fuente abierta verificable para billetes. No activar publicación ni afirmar piloto mundial terminado.

## Reconciliación de arquitectura y políticas existentes — 2026-12-25

- Leídos `AGENTS.md`, `docs/AGENTS.md`, `PRD.md`, `DECISIONS.md`, `BACKLOG.md`, `CATALOG_OPERATIONS.md`, `CATALOG_SOURCES.md` y `DATA_MODEL.md`.
- Hallazgo: ya existía una estrategia conceptual de ingesta/staging y una prueba manual CELLAR/Formex (Lituania y Mónaco). La automatización de importadores sigue aplazada en el backlog; no se parte de cero.
- D-001 fija catálogo mundial progresivo, D-008 excluye Numista y materiales sin licencia compatible, y el modelo no define una puntuación universal de confianza. El diseño técnico nuevo se ha ajustado a estas políticas.
- Los documentos nuevos `GLOBAL_CATALOG_INGESTION_STRATEGY.md` y `GLOBAL_CATALOG_TECHNICAL_DESIGN.md` son complementarios; deberán consolidarse con `CATALOG_OPERATIONS.md` para evitar tres documentos con instrucciones solapadas.
- Sin cambios de código ni Supabase. No se ha autorizado ni iniciado una nueva migración o conector productivo.

## Diseño técnico de ingesta — 2026-12-25

- Inspección detallada del esquema actual: existen emisores, monedas, autoridades, fuentes/evidencias, diseños, emisiones, imágenes y colección privada; RLS está habilitado en las tablas públicas inspeccionadas.
- Límites confirmados: dos caras fijas en `catalog_design`, año ambiguo en `catalog_issue`, ausencia de entidad de variantes, ausencia de fechas tipadas para emisiones, atributos de billetes insuficientes y sin staging/ejecuciones/IDs externos de conectores.
- Añadido `docs/GLOBAL_CATALOG_TECHNICAL_DESIGN.md` con modelo aditivo propuesto, contrato normalizado de importación, reglas idempotentes, reconciliación, confianza, seguridad y piloto de aceptación.
- No se ha ejecutado DDL, migración ni escritura en Supabase. Es diseño técnico, no implementación.
- Próximo bloque: auditar el código de repositorio y diseñar fixtures/contratos de conectores; después implementar staging en rama y pruebas, sin activar importación pública todavía.

## Auditoría y decisión de arquitectura mundial — 2026-12-25

- PR #7 verificada directamente: abierta, Draft, sin merge, base main; HEAD `df9c1d76fea057d8312744b38e532b558f26d96a`. No se ha modificado main.
- Supabase releído en solo lectura: 68 diseños, 245 emisiones, 60 imágenes, 71 caras, 2.404 evidencias. No hay diseños de billetes. El esquema mantiene RLS habilitado en las tablas públicas inspeccionadas.
- Se ha añadido `docs/GLOBAL_CATALOG_INGESTION_STRATEGY.md`: arquitectura propuesta para un catálogo mundial basado en conectores, extracción/normalización, reconciliación, evidencias, confianza, cola de excepciones, métricas con denominadores y derechos de imagen separados.
- Decisión: NO catalogar el mundo moneda por moneda a mano. La expansión debe ser un pipeline de ingesta reutilizable; la revisión humana se limita a conflictos, variantes especializadas, estatus legal y derechos.
- No existe una fuente universal completa. ISO 4217/3166 ayudan a normalizar, pero no sustituyen catálogos de emisores, bancos centrales, casas de moneda, diarios oficiales y museos.
- No se ha cambiado esquema ni escrito datos en Supabase. No se han ejecutado tests/CI para esta actualización documental.

## Próxima prioridad
1. Convertir la estrategia mundial en diseño técnico de entidades y contrato de importación.
2. Auditar el esquema y el código existentes para comprobar qué partes ya soportan fuentes, fechas, variantes y emisores históricos.
3. Construir un piloto automático pequeño con España y un emisor extranjero de fuentes oficiales estructuradas.
4. Medir porcentaje de importación automática y carga de excepciones antes de ampliar el universo.
5. Mantener inventario histórico español y billetes como caso de prueba de profundidad; no asumir que el modelo actual los cubre.

## Auditoría de relevo — 2026-12-25 22:27 CET (comprobación directa)

Este bloque sustituye las cifras de inventarios/CI anteriores que aparecen en el historial inferior cuando entren en conflicto.

- PR #7: abierta, Draft, base `main`, HEAD `a35510e36cf87dd3abbb998cb6d6bf310f3932c4`; `main` no modificada.
- CI del HEAD: run #260 (`51775638035`) SUCCESS. Job único completó lint, typecheck, tests, build e integración PostgreSQL.
- Supabase releído: 68 diseños (52 EUR, 16 ESP), 245 emisiones, 60 imágenes/60 URL, 2.404 evidencias, 4 registros de colección. No se han ejecutado migraciones ni cambios de esquema.
- Distribución actual: 52 diseños EUR (229 emisiones) y 16 diseños ESP (16 emisiones). No hay diseños de billetes. Los ocho valores ordinarios de peseta solo constan como emisión de 2000; además hay ocho diseños de 2.000 pesetas entre 1994 y 2001.
- Las 60 imágenes tienen evidencia de tipo y cara marcada verificada, pero la revisión encontró seis registros etiquetados erróneamente como `official_image` pese a proceder de catálogos/comercios secundarios. Se corrigió su tipo a `photograph` en `catalog_evidence`; sin cambios en archivos, esquema, diseños, emisiones o posesiones.
- El recuento documental de 104/136 posiciones cubiertas sigue pendiente de recálculo independiente cara por cara; no se considera validación de calidad, resolución ni derechos. Las 32 posiciones de peseta continúan sin imágenes.
- Pendientes críticos: exhaustividad histórica de pesetas (incluidos 2.000 ptas y colección), billetes de peseta/euro, monedas de colección no circulantes, comprobación de cada imagen y dimensiones, resolución de discrepancias en metadatos de año, validación real en navegador/responsive y revisión de derechos/licencias.
- No se ha abierto navegador gráfico ni se declara validación visual. No se ha modificado la PR ni su estado.

## Estado vigente — Álbum numismático (2026-12-25)

**Git:** PR #7 abierta como Draft en `feature/visual-album-first-pass`; no fusionada. `main` permanece intacta. Último código validado: `43ef...`; commits posteriores actualizan catálogo y documentación.

**CI:** SUCCESS en run #251: lint, typecheck, tests, build e integración PostgreSQL. No hay cambios de código posteriores a ese run.

**Supabase:** 68 diseños españoles (52 EUR, 16 ESP), 245 emisiones, 71 caras de diseño, 60 imágenes/60 URL, 54 fuentes y 2.404 evidencias. No se han ejecutado migraciones ni alterado el esquema.

**Cobertura visual:** 136 posiciones; 104 cubiertas y 32 pendientes. Euros: 104/104; pesetas: 0/32. Las 60 imágenes tienen tipo y correspondencia numismática verificados. La resolución exacta sigue sin medirse en 18 recursos.

**Generaciones numismáticas:** separadas las ocho denominaciones españolas en el cambio nacional de 2010. 1/2/5 céntimos: diseño anterior y posterior a 2010; 10/20/50 céntimos: 2001–2006, 2007–2009 y 2010+; 1/2 euros: 2001–2006, 2007–2009, 2010–2014 y 2015+. Los tres reversos comunes de 20 c, 1 € y 2 € posteriores a 2007 usan los archivos BCE newcommon correctos.

**Imágenes recientes:** fotografías Bundesbank de 10 céntimos 2006/2007 (716×716 y 500×500); imagen oficial BCE de 2 € Felipe VI 2015 (540×540); reversos comunes antiguos de 20 c, 1 € y 2 €; diez imágenes FNMT 2020–2025 y dieciséis imágenes de emisiones conmemorativas 2 € 2007–2019 de catálogos numismáticos secundarios.

**Código:** asociación estricta por emisión, emisor, moneda, denominación y cara; guardia contra mezclar los mapas comunes anterior/posterior a 2007, incluidos los nombres de archivo Bundesbank 2006/2007; encuadre específico solo para fotografías BDE verticales/panorámicas. El ajuste predeterminado conserva la imagen completa. Añadidas pruebas de regresión para recursos parcialmente verificados.

**Derechos:** las imágenes oficiales y secundarias no se consideran de licencia abierta salvo evidencia expresa. El Banco de España indica que para reproducir cualquier moneda euro se debe solicitar autorización al Tesoro; no se presume excepción por uso doméstico. No redistribuir las imágenes ni presentar su incorporación como autorización.

**Pendiente:** 32 caras de peseta; medir la resolución de 18 imágenes secundarias/FNMT; mejorar las imágenes BDE de 208×208 y Quijote 2005 de 270×270; validar la aplicación en navegador y responsive. No se ha realizado validación visual real del navegador.


**Actualización de imágenes (2026-12-24):** se añaden ocho imágenes BCE de caras comunes tras deduplicar la URL de 1 euro del euro, vinculadas a emisiones concretas de 1, 2 y 5 céntimos; 10, 20 y 50 céntimos; 1 euro (diseños Juan Carlos I y Felipe VI) y 2 euros. La fuente oficial no declara licencia abierta específica ni autor fotográfico individual. Cobertura actualizada: 47/120 posiciones, quedan 73 pendientes. La CI del código previo terminó SUCCESS (run 51575987537); los commits de esta tanda no modifican código ni esquema.


## Actualización — curación visual y caras compartidas (2026-12-24)

- PR #7 continúa abierta como Draft en feature/visual-album-first-pass; main no se modifica.
- Estado Supabase verificado: 60 diseños, 245 emisiones, 17 imágenes y 50 evidencias verificadas de imagen; total de catalog_evidence: 2.057. Se eliminó una fila duplicada de la misma URL BCE de 1 euro y sus cuatro evidencias.
- Las 8 imágenes BCE de caras comunes se clasifican con ámbito compartido por design_side_id exacto. No se generalizan imágenes nacionales ni fotos ligadas a una emisión.
- Cobertura recalculada: 47/120 posiciones visuales; 73 pendientes. No equivale a 47 fotografías independientes ni a cobertura fotográfica por emisión.
- Imágenes antiguas UE-15 localizadas en la Comisión Europea, pero no importadas por el requisito de autorización de reproducción del Banco de España/Tesoro.
- Posesiones, emisiones, diseños y esquema permanecen intactos; no hay migraciones.


## Actualización final — deduplicación y CI (2026-12-24)

- Inventario final Supabase: 17 imágenes y 17 URL distintas (9 nacionales y 8 comunes); 50 evidencias verificadas de imagen y 2.057 evidencias totales.
- Eliminada una fila redundante de la imagen común de 1 € vinculada a la emisión de 2015; la imagen de 1 € existente se reutiliza por coincidencia exacta del design_side_id. Eliminadas sus cuatro evidencias redundantes. No se modificó la emisión, el diseño ni la posesión.
- Las ocho imágenes comunes BCE tienen ámbito shared_design_side verificado.
- Cobertura: 47/120 posiciones; 73 pendientes.
- CI run 51578455496 (run #205) SUCCESS: lint, typecheck, tests, build e integración PostgreSQL. Se ejecutó sobre el commit de código eed942e/d9d1af2 (HEAD a7edeb3); los commits posteriores solo ajustaron documentación y añadieron un comentario explicativo al código.
- PR #7 permanece Draft y abierta; main intacta.


## Revisión de relevo — 2026-12-24 (segunda comprobación)

- GitHub confirma PR #7 abierta, Draft, sin fusionar; base `main` en `680e428ac46c60e823c8a0e2ee9d99b18d18ed95`; HEAD de PR `e0354813fbac63775e782e64ac5a06fc01a9baa8`. No hay cambios nuevos en el HEAD de la rama.
- CI adicional asociado al HEAD: run #210 (`51578940801`) SUCCESS. Job completo: lint, typecheck, tests, build e integración PostgreSQL.
- Supabase releído en solo lectura: 60 diseños, 245 emisiones, 17 imágenes; 2 posesiones. Sin migraciones ni escrituras en esta revisión.
- Recuento de conmemorativas españolas de 2 € contrastado con el catálogo Supabase: 29 diseños/emisiones de diseño (2005–2026), desglosados según D-043 en 17 UNESCO, 5 emisiones conjuntas y 7 nacionales. Las 5 conjuntas no tienen un motivo nacional español propio; no deben mezclarse con los 24 diseños de cara nacional española.
- En los 24 diseños con cara nacional española hay 3 imágenes nacionales actualmente vinculadas (Quijote 2005 y las dos emisiones 2026); quedan 21 caras nacionales sin imagen. Las caras comunes no cuentan como cobertura de anverso.
- Las fuentes BCE/FNMT identifican imágenes y descripciones oficiales, pero no aportan permiso de reproducción suficiente para copiar/redistribuir las caras nacionales. El criterio conservador del Banco de España/Tesoro se mantiene; no se han importado imágenes.
- Validación visual en navegador no ejecutada: las herramientas conectadas disponibles permiten inspeccionar GitHub/Supabase, pero no abrir la aplicación ni operar un navegador gráfico. No se declara validado el aspecto responsive.

- Los cambios de documentación de esta revisión dejan la rama en `5a16031456b29bf0182e20e28037ef6bac921e5d`; son exclusivamente documentales. No hay un run CI asociado a ese último commit; el último CI ejecutado sobre el código funcional sin cambios es #210 SUCCESS en el HEAD funcional `e0354813fbac63775e782e64ac5a06fc01a9baa8`.


## Corrección de visualización — 2026-12-25

- Incidencia confirmada por el usuario: algunas denominaciones mostraban imágenes de otra moneda porque varias caras comunes compartían el mismo `design_side_id` aunque la fotografía contiene el valor nominal concreto.
- Código corregido: una imagen de ámbito compartido solo se reutiliza cuando la emisión de referencia coincide en moneda y valor facial con la pieza mostrada. Esto impide cruzar, por ejemplo, 1 c con 2/5 c y 10 c con 2 €.
- UI corregida: anverso y reverso mantienen siempre posiciones separadas; si falta una imagen se muestra un placeholder explícito para esa cara.
- Pruebas de regresión añadidas. No se han modificado filas ni esquema de Supabase.
- **No declarar el álbum completo todavía:** el catálogo solo dispone de 17 imágenes de referencia y muchas caras nacionales siguen pendientes. La corrección garantiza que no se sustituyan por una denominación distinta; no inventa imágenes ausentes. La validación visual real en navegador sigue pendiente.

- Regla afinada: las imágenes de anverso con el mismo identificador exacto de cara pueden compartirse entre denominaciones del mismo emisor y moneda; los reversos exigen además igualdad exacta del valor facial. Esto permite reutilizar el retrato nacional común de 1/2 € sin cruzar los reversos de 1/2/5 c o 10 c/2 €.


## Revisión 2026-12-25 — correspondencia exacta de imágenes

- Se elimina cualquier reutilización de fotografía completa entre denominaciones, aunque el identificador de diseño de la cara nacional sea compartido. Se exige coincidencia exacta de moneda, emisor y valor facial en ambas caras.
- En 1/2/5 céntimos: los reversos BCE están visualmente verificados como 1, 2 y 5 céntimos respectivamente. La imagen BDE nacional disponible en catálogo corresponde a 2 céntimos; no debe aparecer en 1 ni 5 céntimos.
- Se han localizado las imágenes BDE oficiales de 1 c y 5 c y se han contrastado visualmente, pero no se importan por ahora: la reproducción de monedas en euros requiere autorización de la Dirección General del Tesoro y Política Financiera.
- No se han alterado datos de catálogo, emisiones ni posesiones en Supabase.


## Actualización visual — 2026-12-25

- Corregidas las URLs de reversos BCE de 10 y 50 céntimos para separar el diseño UE-15 anterior a 2007 del mapa geográfico actualizado desde 2007.
- Añadidas las caras comunes antiguas de 10 c y 50 c, cada una vinculada a una emisión española anterior a 2007 con evidencia verificada.
- Añadido el anverso BDE de 1 € Felipe VI (moneda fechada 2019) con correspondencia exacta a la cara nacional y emisión de 2019.
- El encuadre de monedas recorta el margen blanco de imágenes panorámicas BDE; billetes conservan su proporción completa.
- Supabase: 20 imágenes/20 URL; cobertura calculada 50/120 posiciones, 70 pendientes. No se han tocado el esquema, diseños, emisiones ni posesiones.
- CI de frontend para el commit `fa04762f2be511f8bd7ed26d2da1256e1186425e` en curso; verificar resultado antes de declarar validado.
- PR #7 permanece Draft y sin fusionar; `main` intacta. La validación visual en navegador aún no está disponible en esta sesión.


## Auditoría visual prioritaria — 2026-12-25 (11:32 CET)

- HEAD de PR #7 al iniciar: dc43c871b66ede76d23558eb24600754a830ab80; PR abierta, Draft, sin fusionar y con base main. CI #226 SUCCESS asociado al commit indicado.
- Supabase releído en solo lectura: 60 diseños, 245 emisiones, 68 design_side, 20 imágenes (20 URL distintas) y 2.063 evidencias totales. No se han ejecutado escrituras ni migraciones.
- Recuento reproducible de cobertura: 50/120 posiciones (70 pendientes), contando únicamente imágenes con evidencia verificada de tipo y cara, procedencia completa y compatibilidad exacta de emisor, moneda y valor facial. Las imágenes comunes compartidas solo se contabilizan cuando la cara y denominación coinciden.
- Corrección aplicada en src/styles.css: eliminado object-fit: cover y el recorte lateral introducido para monedas. Monedas y billetes usan object-fit: contain, proporción natural y altura máxima; nunca se amplían ni deforman para llenar el hueco.
- La validación visual real en navegador sigue pendiente; no se declara resuelta la nitidez ni la apariencia responsive hasta inspeccionar la aplicación renderizada.
- Se mantiene PR #7 como Draft, sin merge; main intacta. No se han modificado datos, diseños, emisiones, posesiones ni esquema de Supabase.


## Actualización de ejecución — 2026-12-25

- Separación de diseños nacionales de 2010 aplicada a las ocho denominaciones españolas: 8 diseños nuevos y 3 caras nacionales compartidas. Las emisiones existentes se reasignaron sin borrar registros ni modificar el esquema.
- Inventario: 60 imágenes/60 URL; todas tienen tipo y correspondencia verificados. Cobertura estricta: 104/136 caras (104/104 EUR; 0/32 ESP); solo quedan pendientes las 32 caras de peseta.
- Reemplazados los recursos de 10 c antiguos/nuevos por fotografías Bundesbank inspeccionadas directamente y 2 € Felipe VI por imagen oficial BCE.
- Añadidos reversos comunes antiguos de 20 c, 1 € y 2 €, diez imágenes FNMT de 2 € 2020–2025 y dieciséis imágenes de conmemorativas 2 € 2007–2019 desde catálogos numismáticos secundarios.
- La matriz contiene 136 posiciones y el inventario de 60 imágenes con URL, fuente, resolución, fecha visible, correspondencia, calidad y estado.
- Supabase: 68 diseños, 71 caras, 245 emisiones, 54 fuentes y 2.404 evidencias. Sin migraciones; main intacta.
- CI #251 SUCCESS: lint, typecheck, tests, build e integración PostgreSQL. No hay cambios de código posteriores.
- La validación visual en navegador y responsive sigue pendiente; no se declara completada.


## Auditoría independiente de exhaustividad — 2026-12-25 22:47 CET

- HEAD de PR #7 comprobado directamente: c6c41e405c642da38217f005cac77c246e8f1755; PR abierta, Draft, base main, sin merge. CI del HEAD: run #261 (51850605241), SUCCESS.
- Supabase activo (PostgreSQL 17) consultado directamente: 68 diseños, 245 emisiones, 60 imágenes, 71 caras, 2.404 evidencias. No hay diseños de billetes. España: 52 EUR/229 emisiones y 16 ESP/16 emisiones.
- Peseta: ocho denominaciones finales con una única emisión/diseño de 2000; ocho diseños adicionales de 2.000 pesetas (1994–2001). No equivale a catálogo histórico. Billetes: cero diseños. El catálogo FNMT Moneda Española 1868–2024 describe 1.016 tipos, 1.834 variantes/defectos/errores y 758 monedas de colección, entre otros conjuntos; confirma la enorme brecha de cobertura.
- Creado docs/NUMISMATIC_COVERAGE_MATRIX.md con inventario contrastado, alcance de investigación, emisores euro, evaluación del modelo y estados conservadores. No se ha modificado Supabase, esquema, migraciones, frontend ni main.
- Modelo: diseño/emisión/cara separados, pero faltan variantes tipadas y fechas con semántica; billetes carecen de modelo específico para series/firmas/numeración. Requiere propuesta aditiva, no DDL improvisado.
- Pendiente: reconstruir catálogo FNMT moneda por moneda y más de 50 emisiones de billetes; reconciliar 33 diseños/54 emisiones españolas de 2 €; completar los emisores euro; inspeccionar las 60 imágenes y validar navegador. Exhaustividad no demostrada.


## Inventario histórico de monedas de peseta — 2026-12-25

- Añadido `docs/PESETA_COIN_INVENTORY.md` con un primer inventario estructurado por periodos (Gobierno Provisional, Amadeo I, Primera República, Restauración, Segunda República/Guerra Civil, Franco, Juan Carlos I y colección).
- Contraste documental directo con la historia y el folleto institucional de FNMT. Se documentan denominaciones iniciales, valores no acuñados, tipos de Hispania/león, Saboya/Borbón, retratos, aleaciones, perforadas, tipos de la Guerra Civil, renovación de 1990 y emisiones de colección.
- Se explicita que es una base de investigación, no un inventario exhaustivo: quedan por resolver tipos y variantes individualmente con decretos, catálogo especializado y evidencia de piezas.
- No se han creado registros en Supabase, ni migraciones, ni cambios de esquema o frontend. PR #7 sigue Draft y sin fusionar; `main` intacta.
- El siguiente trabajo es convertir cada periodo en una matriz de tipos por denominación/fecha/metal/cara/variante, y contrastarla por IDs con Supabase antes de cualquier inserción.

## Fuentes adicionales evaluadas — 2026-12-25

- España: EUR-Lex C/2025/3839 ofrece descripción oficial de una moneda conmemorativa de 2 € y sus campos principales; su ámbito no cubre toda la circulación, las pesetas históricas ni los billetes.
- Mónaco: EUR-Lex C/2026/419 confirma cambio de las ocho denominaciones nacionales y aporta descripción oficial de sus diseños; se suma a la prueba manual Formex ya documentada.
- Alemania: Deutsche Bundesbank publica fichas estructuradas de billetes DEM BBK3/BBK3a con valor, dimensiones, motivos y primera fecha de emisión. Declara gratuitas las imágenes de su archivo, sujetas a condiciones específicas de reproducción. Es el candidato extranjero para el carril de billetes, pero no se ha verificado API/exportación masiva ni licencia de reutilización de datos como conjunto; por ahora es fuente oficial de contraste, no conector aprobado.
- España: BCE enumera denominaciones y motivos de las series de billetes de peseta; es una referencia útil, pero la página consultada no constituye un inventario completo por emisión/variante ni una API de catálogo.
- Resultado: ya hay fuentes oficiales de contraste para monedas y billetes en España y Alemania, pero no un piloto de ingesta de billetes ejecutable y aprobado por D-008. El alcance automatizado demostrado sigue siendo extracción técnica sintética Formex, no ingesta real de catálogo.

\n\n## Importador reproducible CELLAR y piloto multidominio — 2026-12-25 (avance ejecutado)\n\n- Confirmada la rama de trabajo y el código experimental existente. Se añadió `scripts/catalog_ingestion/cellar_fetch.py`: descarga un Item URI CELLAR oficial, limita tamaño, aplica timeout/reintentos, valida ZIP/XML y registra URI final, MIME, bytes y SHA-256. No extrae ni importa imágenes.\n- Se añadió `formex_semantic_import.py` (parser 0.2.0): normalización conservadora de etiquetas en español, inglés, alemán, francés y lituano; conserva valores literales, marca etiquetas repetidas como ambiguas y exige revisión. No crea registros de catálogo ni publica.\n- Se añadieron pruebas unitarias en `tests/catalog_ingestion/test_formex_semantic_import.py` para mapeo, ambigüedad, identidad/hash y rechazo DTD. CI las descubre mediante el workflow existente. No se afirma todavía que hayan pasado: pendiente run CI del HEAD actualizado.\n- Se creó `docs/CATALOG_INGESTION_PILOT_CANDIDATES.json` con 14 candidatos/ámbitos de prueba: 1 España EUR, 8 denominaciones Mónaco EUR, 1 Lituania EUR, 4 denominaciones DEM BBK3 y 1 candidato de descubrimiento para billetes históricos españoles. Son candidatos documentales, no registros importados.\n- Fuentes confirmadas: EUR-Lex C/2025/3839 (España) y C/2026/419 (Mónaco); Deutsche Bundesbank BBK3; Banco de España Gabinete Numismático como índice de investigación, no dataset estructurado.\n- **Bloqueo de evidencia real:** los XML originales CELLAR de España y Mónaco no están todavía descargados ni versionados como fixtures. La documentación existente conserva URI de ejemplo de Lituania y describe la prueba manual de Mónaco, pero no aporta los Item URIs exactos para automatizar ambas descargas. El downloader está implementado, pero falta resolver los Item URIs vía CELLAR/SPARQL y ejecutar descarga desde un entorno con salida de red. No etiquetar los tests sintéticos como regresión auténtica.\n- No se ejecutó DDL, migración ni escritura Supabase. Se confirmó que el esquema actual sigue sin tablas de staging. No se importaron imágenes ni payloads originales.\n

### Verificación de cierre de la iteración — 2026-12-25

- Último commit de esta iteración: `49ef0b9baf579720f42023910eefc6392cdf36d5` (corrección del consumo de valores asociados a etiquetas para no contarlos también como texto no mapeado).
- Se consultaron las ejecuciones de GitHub Actions asociadas al commit; el conector no devuelve runs para eventos push ni pull_request. Por tanto, las pruebas nuevas están añadidas, pero CI no está verificado en esta iteración.
- Supabase sigue ACTIVE_HEALTHY. Consulta de solo lectura confirma que la tabla `catalog_issue` contiene 245 filas; el listado de tablas no muestra ninguna tabla de staging/ingestion. No se ha ejecutado DDL ni se ha escrito ningún dato.
- La PR no se ha fusionado ni se ha cambiado deliberadamente su estado; esta iteración se limitó a commits en la rama indicada.


## Continuación del piloto automático — 2026-12-25 (último bloque)

- CELLAR: corregida la consulta de descubrimiento para seguir los ejemplos oficiales WEMI: resolución del ELI mediante `owl:sameAs` (con fallback `cdm:resource_legal_eli`), expresión/idioma, manifestación/formato e item. Se devuelven formatos reales sin asumir de antemano el identificador Formex; los candidatos Formex se separan después.
- Formex: el mapeador 0.3.0 reconoce pares etiqueta/valor dentro de párrafos con `HT TYPE="BOLD"`, además de etiquetas y valores en bloques adyacentes. No consume una etiqueta siguiente como valor y conserva tres o más observaciones repetidas como ambiguas.
- Bundesbank: añadido extractor de la página BBK3/BBK3a para 8 denominaciones; los resultados son candidatos con revisión obligatoria. No confunde las ocho denominaciones con el archivo visual, que contiene variantes por año para 50, 100 y 200 DEM.
- Añadidas pruebas sintéticas para descubrimiento CELLAR, mapeo Formex inline y extracción Bundesbank. No se afirma que hayan pasado: GitHub Actions no devuelve ejecuciones para los commits nuevos.
- CI ampliada para ejecutar también al hacer push a `feature/visual-album-first-pass`; no se ha podido confirmar run.
- No hay XML CELLAR original descargado, fixture auténtico, ingesta real Bundesbank ni datos insertados en Supabase. No se ha ejecutado DDL ni se han importado imágenes.
- HEAD de este bloque: `4bc850fa7234fb8b760f9d0758eee029a4fe3884`. PR #7 continúa abierta y Draft, sin merge. `main` no se ha modificado.


## Extensión del piloto CELLAR y variantes DEM — 2026-12-25

- Añadido `cellar_pilot.py`: orquesta descubrimiento ELI, descarga de items Formex y extracción semántica. Es un piloto de solo lectura: elimina los binarios temporales al terminar, produce candidatos `needs_review` y declara explícitamente cero escrituras Supabase/cero imágenes importadas.
- Añadido `bundesbank_archive_index.py`: indexa referencias de imágenes del archivo BBK III/IIIa agrupándolas por denominación y año de la pieza, sin descargar las imágenes. El archivo oficial identifica 11 combinaciones denominación/año, no solo ocho valores faciales.
- Pruebas sintéticas añadidas para orquestación CELLAR y emparejamiento de anverso/reverso del archivo DEM.
- La ficha de Bundesbank aporta metadatos estructurados para ocho valores faciales; el archivo visual distingue emisiones/años adicionales en 50, 100 y 200 DEM. Se mantienen como emisiones/variantes separadas.
- Pendiente ejecutar fuentes reales: el entorno actual no permite realizar POST al endpoint SPARQL ni descargar los binarios CELLAR/Bundesbank; la herramienta web puede verificar páginas, pero no sustituye una ejecución de red del pipeline. No afirmar fixtures originales ni regresiones auténticas.
- No se ha modificado Supabase, no hay DDL, no se importaron imágenes y no se tocó `main`. Último commit de código: `439bc168ee532524cc1355b6881994590c8f4f26`; después se actualizará este estado al cerrar el bloque.


## Cierre de esta tanda — 2026-12-25

- Se añadieron `cellar_pilot.py` y `bundesbank_archive_index.py` con sus pruebas; el piloto CELLAR coordina descubrimiento, descarga temporal y extracción sin publicar ni persistir datos.
- Se corrigió el parser semántico Formex para etiquetas en negrita embebidas en párrafos y ambigüedades repetidas.
- La fuente oficial de Mónaco es efectivamente C/2026/419 (publicado 22-01-2026; monedas emitidas septiembre de 2025). La fuente española es C/2025/3839. Los avisos describen diseños, no constituyen por sí solos un inventario completo de monedas de cada país.
- La página Bundesbank BBK3/BBK3a describe ocho denominaciones; el archivo visual identifica once combinaciones de denominación/año. El extractor de fichas y el indexador de variantes son carriles separados.
- El endpoint SPARQL CELLAR y el HTML Bundesbank se han documentado con fuentes oficiales, pero el entorno de esta ejecución no permite completar POST/descargas reales. Tests y CI siguen sin ejecución verificable.
- HEAD de la rama antes de esta actualización: `55241be27992d70c2dd726e719466f8ed23eae1f`. PR #7 abierta, Draft, sin fusionar y mergeable; `main` y Supabase sin cambios.

## Modelo del catálogo mundial — 2026-12-27

- Implementado y probado en PostgreSQL local con la copia del catálogo real (`WORLD_CATALOG_MODEL.md`). Aplicado en Supabase el 2026-12-27 (aprobado por el usuario); copia regenerada.
- Siguiente paso: construir el importador sobre las tablas de staging.
