## Estado vigente — Álbum numismático (2026-12-24)

**Git:** PR #7 abierta y en borrador, sin fusionar. Rama `feature/visual-album-first-pass`, base `main`. La rama contiene el código auditado y las actualizaciones documentales de curación de imágenes; `main` no se ha modificado.

**CI:** SUCCESS en run #205 (51578455496), que validó lint, typecheck, tests, build e integración PostgreSQL sobre el código funcional de esta tanda. Los commits posteriores solo ajustaron documentación y un comentario explicativo.

**Catálogo Supabase:** 60 diseños españoles (44 EUR, 16 ESP), 245 emisiones, 68 registros de cara compartidos, 0 billetes, 17 imágenes y 50 evidencias verificadas de imagen (2.057 evidencias totales).

**Cobertura visual:** matriz de 120 posiciones en `docs/IMAGE_CURATION_MATRIX.md`. Hay 17 imágenes oficiales catalogadas (9 caras nacionales y 8 caras comunes) y 73 posiciones pendientes de 120. Las imágenes nacionales son de 2 c 2002, 10 c 2002, 20 c 2002, 50 c 2003, 1 € 2010, 2 € 2002, 2 € Quijote 2005, 2 € Poblet 2026 y 2 € artículo 49 2026. Las ocho imágenes comunes cubren 1, 2 y 5 c; 10, 20 y 50 c; 1 € (Juan Carlos I y Felipe VI) y 2 €. No hay fotografías personales ni recreaciones IA.

**Código:** filtros cruzados emisor/moneda y persistencia mantenidos; error de `SearchView` corregido. Admisión de imágenes con procedencia documentada y clasificación verificada por `catalog_evidence`. Se distingue fotografía, imagen oficial, reproducción digital y recreación IA. Las imágenes específicas de emisión solo se muestran en el diseño exacto y con el año visible; la cara se vincula mediante evidencia porque `catalog_image` permite emisión o cara, pero no ambas columnas a la vez.

**Derechos:** las 17 imágenes se registran como oficiales BDE/BCE. Para las ocho imágenes comunes BCE, el aviso legal general permite el uso gratuito de información obtenida directamente del sitio si se reproduce con exactitud y se cita al BCE; no es una licencia Creative Commons. Para el resto se mantienen las condiciones documentadas en la auditoría, sin afirmar que sean libres.

**Supabase:** no se han aplicado migraciones ni alterado el esquema. Se incorporaron 9 imágenes nuevas en la tanda nacional inicial y 9 registros comunes en la tanda BCE; después se deduplicó una URL común de 1 €, quedando 17 imágenes. Se añadieron evidencias de tipo, cara, reutilización y ámbito compartido; no se han modificado emisiones, diseños ni posesiones.

**Pendiente:** completar búsqueda y admisión de las 73 posiciones restantes, priorizando caras comunes/reversos, pesetas y conmemorativas; validar visualmente en navegador cuando esté disponible. India y fotografías personales siguen aplazadas.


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


## Actualización de curación visual — 2026-12-25 (auditoría continuada)

- Se mantiene el inventario en 20 imágenes y 20 URL únicas; 60 diseños, 245 emisiones, 68 design_side, 2.063 evidencias y 31 fuentes en Supabase. Cobertura: 50/120 posiciones, 70 pendientes.
- Sustituida la imagen BDE de 1 € Felipe VI de 208×208 px por la imagen institucional BCE de 2015 de 540×540 px. Se enlaza con la emisión de 2015 (no con 2019), que es el año que aparece en la imagen. Evidencias verificadas y fuente ECB añadida.
- Sustituidos los dos GIF de 10 céntimos por PNG de la Comisión Europea: diseño UE-15 y mapa geográfico actualizado. Fuente, atribución y restricciones registradas; el archivo directo no pudo abrirse con el visor disponible, por lo que su inspección visual/resolución sigue pendiente.
- ItemArtwork incorpora encuadres por URL solo para las fotografías BDE panorámicas y verticales. El resto de imágenes utiliza ajuste completo sin recorte. Añadidas pruebas unitarias para verificar la clasificación de encuadre.
- CI del último HEAD aún en cola al registrar esta actualización. No se declara éxito hasta conocer su resultado.
- No se ha ejecutado validación visual en navegador; el responsive sigue sin validar. main permanece intacta y PR #7 continúa Draft.

- Auditoría de código: isCatalogImageDisplayable aceptaba imágenes sin catalog_issue_id, aunque loadAlbumSnapshot ya las descartaba por no poder verificar emisor/moneda/denominación. Se ha endurecido el helper para rechazar cualquier imagen sin emisión de referencia y añadido prueba de regresión. Las imágenes compartidas siguen exigiendo emisión de referencia compatible.

- Reconciliadas las 120 filas de la matriz contra las asociaciones actuales de Supabase: 50 cubiertas y 70 pendientes. Se añadió inventario individual de las 20 imágenes con URL, fuente, resolución disponible, correspondencia y calidad. Dos PNG de 10 céntimos siguen con inspección visual pendiente; la conmemorativa de 2005 necesita una fuente de mayor resolución.

- Corrección numismática: tras contrastar las imágenes individuales enlazadas por el BCE, se detectó que los reversos comunes de 20 céntimos, 1 € y 2 € de 2007+ usaban archivos de la generación anterior. Sustituidos por las tres imágenes newcommon oficiales. Se añadió isCommonSideGenerationCompatible y pruebas que rechazan cruces entre mapa UE-15 y mapa geográfico posterior. Cobertura no cambia (50/120); mejora la exactitud de tres posiciones ya cubiertas.
