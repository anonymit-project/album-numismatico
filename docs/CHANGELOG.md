## 2026-12-25 — Diseño técnico de ingesta automatizada

- Añadido `docs/GLOBAL_CATALOG_TECHNICAL_DESIGN.md` tras inspección detallada del esquema real de Supabase.
- Especificadas tablas aditivas de staging, ejecuciones, registros externos, candidatos, IDs externos, variantes, caras múltiples, fechas tipadas y atributos específicos de moneda/billete.
- Definidos contrato de importación versionado, idempotencia, reconciliación conservadora, publicación por confianza, seguridad y piloto de aceptación.
- Solo documentación. Sin DDL, migraciones, datos ni cambios en main.

## 2026-12-25 — Estrategia de ingesta mundial escalable

- Añadida `docs/GLOBAL_CATALOG_INGESTION_STRATEGY.md` para resolver la escalabilidad del catálogo mundial.
- Se establece que la cobertura global debe construirse mediante conectores reutilizables, extracción/normalización, deduplicación con evidencia, validación automática y revisión de excepciones; no mediante investigación manual moneda por moneda.
- Se separan circulación, colección, histórico, pruebas/ensayos, variantes/errores, medios de pago relacionados y billetes.
- Se definen niveles de confianza, derechos de imagen independientes, métricas de cobertura con denominadores y fases de despliegue.
- Solo documentación. Sin cambios en Supabase, esquema, aplicación o main. PR #7 sigue Draft y abierta.



## 2026-11-25

- Consolidación inicial de requisitos y decisiones de producto.
- Añadidos documentos de estado, decisiones, modelo conceptual, backlog, mockups, fuentes y privacidad.
- Incorporado feedback del álbum: selector de país/emisor, orden por denominación, filtros de monedas/billetes y persistencia por usuario.


## 2026-11-26

- Ampliado el prototipo visual con mapamundi esquemático y recorrido de billetes.
- Publicación del prototipo mediante GitHub Pages y envío a un revisor externo, según confirmación del usuario; feedback y pruebas propias en Android/escritorio pendientes.

- Reordenada la Fase 0: el feedback UX se difiere y deja de bloquear; prioridad inmediata pasa a validar el modelo de datos con Andorra, Cuba, Ecuador, euro, XOF/XAF y peseta. CELLAR queda aparcado salvo petición expresa. Fase 0 sigue abierta y el MVP no está autorizado.

## 2026-12-24 — PR #7

- Añadido filtro de moneda combinado con país/emisor y persistencia de preferencias.
- Añadidas pruebas unitarias para combinaciones de filtros.
- Sin cambios de esquema ni operaciones en Supabase.
- Pendiente CI del último commit y endurecimiento de admisión de imágenes antes de importar material.


## 2026-12-24 — Auditoría de imágenes y correcciones PR #7

- Añadida matriz documental de las 120 caras de los 60 diseños españoles.
- Corregido el filtro `currencyId` ausente en la vista Buscar, que rompía el typecheck.
- Reforzada la validación de procedencia de imágenes y el aislamiento de imágenes específicas de emisión.
- Registrados primeros candidatos oficiales del Banco de España y Commons, sin incorporar archivos ni modificar Supabase.
- Añadida clasificación de imágenes mediante el modelo existente `catalog_evidence`; no requiere migración. La UI muestra etiquetas de fotografía, imagen oficial, reproducción digital o recreación IA.


- Añadida clasificación verificada de imágenes mediante `catalog_evidence` y etiquetas visibles para fotografía, imagen oficial, reproducción digital y recreación IA.
- Las recreaciones IA quedan permitidas únicamente como último recurso y siempre identificadas.
- La ausencia de una licencia abierta perfecta no bloquea por sí sola el uso doméstico; se documentan las condiciones conocidas sin afirmar derechos inexistentes.


## 2026-12-24 — Primer lote de imágenes oficiales

- Incorporadas 9 imágenes oficiales del Banco de España y del BCE, vinculadas a emisiones concretas.
- Registradas 18 evidencias verificadas por imagen: clasificación `official_image` y cara exacta.
- La interfaz etiqueta el año fotografiado y evita reutilizar imágenes de una emisión en otros diseños.
- Cobertura visual inicial: 9/120 posiciones; 111 pendientes.


## 2026-12-24 — Segundo lote de imágenes oficiales (caras comunes)

- Incorporadas 9 imágenes oficiales del BCE para las caras comunes de las ocho denominaciones euro, con una segunda asociación para el diseño de 1 euro de Felipe VI.
- Cada imagen queda vinculada a una emisión española representativa y a su cara común mediante evidencias verificadas: 9 evidencias de tipo y 9 evidencias de cara.
- Se documenta que el BCE no identifica fotógrafo individual ni declara licencia abierta específica para estas fotografías; no se afirma que sean libres.
- Supabase queda con 18 imágenes y 36 evidencias verificadas de imagen; sin migraciones ni cambios de esquema.
- Cobertura visual documental: 18/120 posiciones; 102 pendientes. Se mantienen pendientes el mapa UE-15 antiguo y las asociaciones específicas para las restantes conmemorativas.


- Aclaradas las condiciones generales de copyright del BCE para las nueve imágenes comunes: uso gratuito de información del sitio con reproducción exacta y cita del BCE; no se presenta como licencia CC. Añadidas nueve evidencias de condiciones de reutilización en Supabase.


## 2026-12-24 — Reutilización controlada de caras comunes

- Localizadas las cinco imágenes institucionales del diseño antiguo UE-15 en la página de la Comisión Europea; no incorporadas por requerir autorización de reproducción conforme a la FAQ del Banco de España.
- Añadido ámbito de imagen shared_design_side mediante evidencia verificada en catalog_evidence, sin migración.
- El álbum reutiliza imágenes BCE de caras comunes en diseños con el mismo design_side_id; las imágenes ligadas a emisión siguen restringidas por defecto.
- 9 evidencias de ámbito añadidas en Supabase; 18 imágenes se mantienen, 54 evidencias verificadas de imagen, 47/120 posiciones cubiertas y 73 pendientes.
- La cara común actualizada de 2 € cubre el reverso compartido de 28 diseños conmemorativos y ordinarios; no se contabiliza como cobertura de sus caras nacionales ni como foto de cada emisión.


## 2026-12-24 — Deduplicación de imagen común de 1 €

- Eliminada una fila redundante de catalog_image que reutilizaba la misma URL BCE y la misma cara común de 1 € para la emisión 2015; se conserva una única imagen con ámbito compartido.
- Eliminadas las cuatro evidencias asociadas al registro duplicado; la emisión y el diseño de 2015 permanecen intactos.
- Inventario final: 17 imágenes, 17 URL, 50 evidencias verificadas de imagen, 2.057 evidencias totales, 47/120 posiciones cubiertas y 73 pendientes.


## 2026-12-24 — Revisión de conmemorativas españolas y estado real

- Confirmado mediante consulta Supabase: 29 diseños de 2 € conmemorativos entre 2005 y 2026; 17 UNESCO, 5 conjuntos y 7 nacionales especiales.
- Separadas 24 caras nacionales españolas: 3 imágenes vinculadas (2005 y dos de 2026), 21 pendientes. Los reversos comunes no se contabilizan como anversos cubiertos.
- Identificados el índice anual BCE y el catálogo FNMT como fuentes primarias de diseño. No se incorporan nuevas imágenes al no constar autorización de reproducción para las caras nacionales.
- CI #210 SUCCESS sobre HEAD de PR #7. Sin escrituras ni migraciones en Supabase.


## 2026-12-25 — Corrección de asociación visual por denominación

- Corregido un defecto de selección: las caras comunes compartían identificadores de diseño entre varias denominaciones y el frontend escogía la primera imagen coincidente, pudiendo mostrar el reverso de 1 c en fichas de 2/5 c o el de 10 c en fichas de 2 €.
- Las imágenes compartidas ahora requieren coincidencia exacta de moneda y valor facial con alguna emisión del diseño mostrado.
- El álbum mantiene siempre dos espacios independientes (anverso y reverso); una cara sin imagen queda marcada como pendiente, sin desplazar ni ocultar la otra.
- Añadidas pruebas de regresión para 1/2/5 c, 1/2 € y separación entre monedas.
- La corrección no cambia emisiones, diseños, posesiones ni datos de Supabase. Sigue pendiente completar imágenes auténticas de las caras nacionales que aún no tienen fuente/derechos verificados y validar en navegador.

- Ajuste adicional: una fotografía de anverso puede compartirse entre diseños/denominaciones únicamente cuando el identificador de cara nacional es exactamente el mismo y coinciden emisor y moneda (p. ej., el retrato español común de 1 y 2 euros). Los reversos siguen exigiendo coincidencia exacta de valor facial.


## 2026-12-25 — Asociación estricta por denominación

- Corregido el último punto de reutilización: ninguna fotografía de moneda completa se comparte entre denominaciones, ni siquiera cuando el anverso nacional tiene el mismo motivo (1/2/5 céntimos o 1/2 euros). Se exige moneda, emisor y valor facial exactos para anverso y reverso.
- Pruebas de regresión cubren 1/2/5 céntimos y 1/2 euros.
- Identificadas y comprobadas visualmente las imágenes oficiales BDE de los anversos de 1, 2 y 5 céntimos. No se cargan nuevas imágenes hasta disponer de autorización de reproducción.
- Los reversos BCE de 1, 2 y 5 céntimos se han abierto y comprobado visualmente: cada uno muestra su denominación correcta.


## 2026-12-25 — Reversos 10/50 céntimos y encuadre de 1 euro

- Corregida la correspondencia de las caras comunes de 10 y 50 céntimos: `common` representa el mapa UE-15 anterior a 2007 y `newcommon` el mapa geográfico actualizado desde 2007. Las URLs BCE ahora coinciden con el identificador de cara de cada emisión.
- Añadidas imágenes BCE de reverso antiguo para 10 c (emisión 2002) y 50 c (emisión 2002); corregidas las URLs de los reversos actualizados de 10 c y 50 c.
- Añadida imagen oficial BDE del anverso de 1 € Felipe VI, enlazada a la emisión de 2019 y a su cara nacional exacta.
- Ajustado el CSS de monedas para recortar el margen editorial derecho de fotografías oficiales panorámicas y dar protagonismo a la moneda; los billetes mantienen su encuadre completo.
- Inventario: 20 imágenes y 20 URL; cobertura estimada 50/120 posiciones (70 pendientes). Sin cambios de esquema, diseños, emisiones ni posesiones. PR #7 continúa Draft; `main` intacta.


## 2026-12-25 — Integridad del encuadre de imágenes

- Auditoría del CSS identificó la causa directa de los anversos cortados: object-fit: cover y object-position: left center en todas las imágenes de monedas.
- Sustituido el recorte por object-fit: contain, proporción natural y límites de altura diferenciados para monedas y billetes. No se fuerza el relleno del marco ni se recortan márgenes de fotografías oficiales.
- Recuento Supabase actualizado por consulta de solo lectura: 20 imágenes/20 URL; 50 de 120 posiciones visuales cubiertas y 70 pendientes.
- La validación de navegador, nitidez individual y responsive permanece pendiente. PR #7 continúa Draft; main y Supabase sin cambios.


## 2026-12-25 — Mejora de fuentes y encuadre de imágenes

- Sustituida la imagen BDE de 1 € Felipe VI de 208×208 px por imagen institucional BCE de 540×540 px, asociada a la emisión 2015 que representa.
- Sustituidos los GIF de los reversos común antiguo y actualizado de 10 céntimos por PNG institucionales de la Comisión Europea, con las variantes UE-15 y mapa ampliado diferenciadas.
- Añadidas fuentes, atribuciones, condiciones y restricciones a Supabase; corregida la evidencia de reutilización que aún mencionaba al BCE para la imagen de 10 céntimos de la Comisión Europea.
- Añadido encuadre de origen para cuatro fotografías BDE verticales y dos panorámicas; el encuadre predeterminado sigue siendo completo y sin recorte.
- Añadidas pruebas unitarias de clasificación del encuadre. Pendientes inspección directa de los PNG de 10 céntimos, resolución de la conmemorativa 2005 y validación visual en navegador.

- Endurecida la validación para rechazar imágenes sin emisión de referencia; se evita que el helper acepte registros que la carga real no puede validar por denominación.

- Reconciliadas las 120 posiciones de diseño/cara con Supabase y añadida una ficha de inventario para cada una de las 20 imágenes, incluyendo URL, fuente, resolución, correspondencia y calidad. Cobertura actual documentada: 50/120; 70 pendientes.

- Corregidos tres reversos comunes: 20 céntimos, 1 € y 2 € posteriores a 2007 utilizaban los archivos BCE del mapa antiguo. Actualizados a los archivos newcommon oficiales y añadidas pruebas de regresión para la frontera 2007.








## 2026-12-25 — Separación de diseños nacionales de 2010 y cobertura completa del euro

- Separadas las ocho denominaciones españolas por el cambio nacional de 2010; se crearon ocho diseños y tres caras nacionales compartidas. Las emisiones existentes se reasignaron sin borrar registros ni modificar el esquema.
- Inventario final: 60 imágenes/60 URL; todas con tipo y correspondencia numismática verificados. Cobertura estricta: 104/136 caras: **104/104 euros cubiertos** y 32/32 caras de peseta pendientes.
- Fotografías Bundesbank verificadas para los reversos comunes de 10 céntimos 2006/2007; imagen oficial BCE para 2 € Felipe VI 2015; reversos comunes antiguos añadidos para 20 c, 1 € y 2 €.
- Añadidas diez imágenes FNMT de 2 € 2020–2025 y dieciséis imágenes de conmemorativas 2 € 2007–2019 desde catálogos numismáticos secundarios cuando no se ha localizado un archivo oficial directo.
- Corregidos los reversos BCE de 20 c, 1 € y 2 € posteriores a 2007; guardia automática para impedir la mezcla de los mapas comunes anterior/posterior a 2007, incluidos los archivos Bundesbank 2006/2007.
- Documentadas resolución, fecha visible, procedencia, correspondencia, calidad y restricciones. La resolución exacta sigue sin medirse en 18 imágenes.
- CI #251 SUCCESS: lint, typecheck, tests, build e integración PostgreSQL. Sin migraciones; main intacta.


## 2026-12-25 — Auditoría de estado real y corrección de clasificación de imágenes

- Relectura directa de GitHub y Supabase: PR #7 Draft, HEAD `a35510e36cf87dd3abbb998cb6d6bf310f3932c4`; CI #260 SUCCESS (lint, typecheck, tests, build e integración PostgreSQL).
- Inventario real: 68 diseños (52 EUR y 16 ESP), 245 emisiones, 60 imágenes/URL, 2.404 evidencias y 4 registros de colección. No existen diseños de billetes.
- Detectadas seis imágenes de catálogos/comercios etiquetadas incorrectamente como `official_image`. Corregida su evidencia de tipo a `photograph` en Supabase. Se mantienen procedencia y restricciones; no se han declarado licencias abiertas.
- Se mantiene pendiente recalcular independientemente la cobertura visual y auditar exhaustividad histórica, especialmente pesetas, monedas de colección y billetes. Sin migraciones ni cambios de esquema; `main` intacta.
- Validación visual real en navegador no ejecutada.


## 2026-12-25 — Auditoría independiente de exhaustividad numismática

- Añadida docs/NUMISMATIC_COVERAGE_MATRIX.md con cobertura inicial por periodo, denominación, grupo de emisión y emisor euro; estados conservadores y fuentes oficiales.
- Contraste directo de Supabase: 68 diseños, 245 emisiones, 60 imágenes, 71 caras y 2.404 evidencias; cero diseños de billetes; 16 diseños ESP (ocho denominaciones de 2000 y ocho emisiones de 2.000 pesetas de 1994–2001).
- La referencia de FNMT Moneda Española 1868–2024 (1.016 tipos, 1.834 variantes/defectos/errores y 758 monedas de colección) evidencia que la cobertura actual de pesetas es muy incompleta.
- Documentadas limitaciones del modelo para variantes tipadas, semántica de fechas y series/firmas de billetes. No se ha ejecutado DDL ni se han alterado datos.
- PR #7 sigue Draft; CI #261 SUCCESS en el HEAD auditado. No se ha validado visualmente el navegador ni inspeccionado físicamente el conjunto de imágenes.


## 2026-12-25 — Inventario inicial de monedas de peseta

- Añadido `docs/PESETA_COIN_INVENTORY.md`, inventario de investigación sustentado en fuentes institucionales FNMT y Banco de España.
- Se documentan los periodos históricos, denominaciones previstas/acuñadas, cambios iconográficos, metales, pruebas y ámbito de colección, así como reglas para distinguir diseño, emisión, variante y cara.
- No se han escrito datos en Supabase ni modificado esquema, aplicación o posesiones. El documento marca expresamente lo pendiente de verificación y no declara cobertura completa.


## 2026-12-25 — Contraste con el decreto monetario original de 1868

- Consultada la Gaceta de Madrid núm. 294 (20-10-1868), Ministerio de Hacienda: se ha incorporado al inventario una tabla de las 14 denominaciones legalmente previstas, con metal/ley, peso y diámetro.
- Corregida la distinción entre las cinco denominaciones de plata (5, 2 y 1 pesetas; 50 y 20 céntimos) y las cuatro de bronce (10, 5, 2 y 1 céntimos); las 5 pesetas de plata eran de 900‰ y las restantes de 835‰.
- Documentada la diferencia entre denominación decretada y moneda efectivamente acuñada, así como los atributos exigidos por el artículo 6.
- Auditoría de solo lectura de Supabase: se han inspeccionado los 16 diseños y sus 16 emisiones ESP por identificador. Se confirma que el catálogo actual solo contiene ocho diseños ordinarios de 2000 y ocho monedas de 2.000 pesetas de 1994–2001; no contiene tipos históricos anteriores.
- Sin escrituras ni migraciones en Supabase. Sin cambios en la aplicación ni en `main`.

## 2026-12-27 — Modelo del catálogo mundial

- Migración aditiva `20261227205720` (D-049). Aplicada en Supabase; sin cambios en la interfaz.
