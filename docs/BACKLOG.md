## Catálogo mundial automatizado — estado tras primer piloto (2026-12-25)

- [x] Auditoría documental y del esquema real.
- [x] Contrato preliminar de salida normalizada y extractor conservador CELLAR/Formex con CLI.
- [x] Pruebas unitarias sintéticas para extracción, identidad repetible, selección del XML principal ZIP y rechazo de DTD/entities.
- [x] Integración de unittest en el workflow CI.
- [ ] Reconciliar el contenido duplicado entre estrategia, operaciones y diseño técnico sin perder políticas aprobadas.
- [ ] Añadir muestras Formex originales verificables y pruebas de regresión contra C/2026/406 (Lituania) y C/2026/419 (Mónaco).
- [ ] Implementar mapeo semántico multilingüe validado; mantener staging, reconciliación e importación idempotente.
- [ ] Encontrar y validar fuente abierta automatizable de billetes para España y un emisor extranjero.
- [ ] Construir corpus de evaluación con inventario de referencia y medir autoaceptación, excepciones y cobertura por campo.
- [ ] Diseñar DDL aditivo de staging/ejecuciones/IDs externos; no aplicar migraciones sin revisión explícita.

## Catálogo mundial automatizado — investigación y diseño (2026-12-25)

- [x] Auditar la arquitectura documental y el esquema real existente.
- [x] Documentar estrategia mundial escalable y diseño técnico de ingesta/staging.
- [x] Identificar límites del esquema actual: variantes, caras múltiples, fechas tipadas, atributos de billetes y ausencia de staging/ejecuciones/IDs externos.
- [ ] Consolidar los documentos nuevos con `CATALOG_OPERATIONS.md`, `CATALOG_SOURCES.md` y `VALIDATION_RULES.md`; resolver duplicidades y mantener D-001/D-008.
- [ ] Reutilizar la prueba CELLAR/Formex existente para definir el primer contrato de conector y fixtures reproducibles.
- [ ] Diseñar el piloto de ingesta idempotente y medir excepciones/manualidad antes de ampliar emisores.
- [ ] No ejecutar DDL ni activar importadores productivos hasta revisar el diseño y confirmar el alcance de implementación.

# Backlog

Prioridad orientativa. Este bloque es la única planificación activa; las secciones posteriores se conservan como registro histórico y no prevalecen sobre D-033/D-034.

## Fase 0 — cerrada formalmente (2026-12-02; D-035)

- [x] F0-01 a F0-08 completados documentalmente.
- [x] P64–P72 aprobadas y registradas en D-034.
- [x] Cierre formal autorizado y registrado en D-035.
- [x] Cadena documental integrada en `main`: PR #1–#3 y PR #5; PR #4 sustituida y cerrada.

## Fase 1 — iniciada (2026-12-04; D-036)

- [x] F1-00 Preparación técnica, registro de autorización y plan de implementación.
- [x] F1-01 Fundación frontend completado (2026-12-06; D-038): scaffold React + TypeScript + Vite, vistas, responsive, lint, typecheck, Vitest, CI y manifest PWA; lockfile versionado y CI con `npm ci`. GitHub Actions #25 terminó correctamente con Node.js 26.13.1; `npm ci`, lint, typecheck, 2 tests y build verificados. Sin credenciales ni backend real.
- [x] F1-02 Esquema físico PostgreSQL completado (2026-12-06; D-039): migración versionada y fixtures de los seis casos; Frontend CI #28 (`47634124334`) pasó checks e integración PostgreSQL 17.12 en `825e39c8d5e7f8e8de8a8277328e45b29b951ac6`.
- [x] F1-03 Autenticación y aislamiento cerrado documentalmente (2026-12-23; D-041): Supabase desplegado, Google OAuth y sesión persistente probados con dos cuentas reales; aislamiento de perfiles en ambos sentidos y rechazo de `owner_id` falsificado comprobados desde la aplicación. Perfiles temporales eliminados. CI #48 y migraciones desplegadas. No ampliar la auditoría por rutina; CRUD de posesiones/preferencias se validará al implementar F1-05. Storage personal no aplica a V1.
- [x] F1-04 Catálogo semilla curado y trazable completado (2026-12-23; D-043): catálogo español de peseta existente y catálogo euro ampliado en Git/Supabase. 8 denominaciones, 15 diseños ordinarios, 200 emisiones ordinarias 2001–2025 y 29 conmemorativas de 2 € 2005–2026 (17 UNESCO, 5 conjuntas, 7 nacionales). Recuentos: 28 fuentes, 68 caras, 60 diseños, 245 emisiones y 2.007 evidencias. Seed repetido; cero duplicados y referencias huérfanas. Frontend CI #115 pasó lint, typecheck, tests, build e integración PostgreSQL. Sin imágenes no autorizadas ni metales/acabados exclusivos de colección.
- [ ] F1-05 Álbum, búsqueda y gestión manual de posesiones; progreso por piezas distintas. **En validación funcional:** PR #6 fusionada en `main` (squash `0f88b5a3f12a01dec330a05aaf4ee5b1a342c7f9`); CI #153 SUCCESS. D-045 aplicada: una posesión por diseño visual, sin fichas por año/emisión. Migración `20261224101324_collection_entry_visual_design_uniqueness` aplicada y verificada en Supabase. Pendiente validar en navegador y probar CRUD/aislamiento real con dos cuentas. No cerrar hasta completar.
- [ ] F1-05b Álbum visual documental, fotos personales e India: PR #7 implementa la primera capa visual; CI #172 SUCCESS. Pendiente validación visual local. Inventario actual: 44 diseños EUR + 16 ESP, sin billetes ni imágenes. Antes de poblar `catalog_image`, completar auditoría de derechos y reforzar la admisión de metadatos (autor/titular, referencia, atribución, licencia, restricciones y verificación); ver `docs/IMAGE_RIGHTS_AUDIT.md`. Fotos personales privadas (Storage/RLS) siguen aplazadas; India se aborda después.
- [ ] F1-06 Globo ortográfico simplificado con D3-geo/Natural Earth y fallback.
- [ ] F1-07 Exportación, eliminación, backups/restauración, privacidad y preparación de producción.

## Condiciones activas de ejecución

- [ ] Mantener gasto en 0 €; no contratar ni activar facturación.
- [ ] No crear nuevos proyectos cloud ni desplegar a producción sin guiar al usuario y confirmar cada paso externo.
- [x] Proyecto Supabase existente creado y configurado por el usuario; migraciones F1-03 aplicadas. No contratar planes ni activar facturación.
- [ ] No declarar producción lista hasta completar las pruebas de seguridad, privacidad, backups, restauración y aceptación Android/escritorio.

## Aplazado / fuera de V1

- Importación masiva CSV/XLSX y asistentes por lotes.
- Conversión FX en interfaz y valoración manual.
- Fotografías propias, adquisición y ubicación física.
- Mapa plano, capas históricas, métricas cartográficas avanzadas y terreno 3D.
- Offline, idiomas adicionales, escáner/identificación por foto.
- Wishlist, intercambio, funciones sociales, compartición, contribuciones y gamificación.
- Importadores automáticos del catálogo y valoración de mercado automática.
- Automatización avanzada del mantenimiento y ampliación mundial acelerada.

## Situación de Git

- PR #1–#3 están fusionadas; todo el contenido de PR #4 quedó integrado mediante PR #5. PR #4 se cerró como sustituida y PR #5 está fusionada.
- Las ramas de origen se conservan; no se han eliminado.
- La rama habitual de trabajo es `main`; las ramas temporales se usarán solo por una razón concreta.
- Fase 1/MVP está iniciada por autorización expresa D-036; Fase 0 y la integración documental están cerradas.

---

## Registro histórico — planificación y evidencias anteriores

Las secciones siguientes documentan el trabajo histórico de investigación. Las tareas antiguas, siguientes pasos y hojas de ruta que contradigan el bloque activo superior quedan supersedidos por D-033 y D-034.

## Investigación operativa — siguiente bloque técnico (sin código de producto)

- [x] Ejecutar en el editor oficial la consulta SPARQL preparada para C/2026/406; confirmar URIs de Expression, Manifestation e Item y formatos PDF/A, Formex y XHTML en español y lituano.
- [x] Recuperar el XML Formex por navegador/descarga y validar manualmente el mapeo de campos en dos expresiones lingüísticas del mismo aviso. Evidencia en [`docs/CELLAR_POC.md`](CELLAR_POC.md).
- [x] Validar un segundo aviso: C/2026/419 (Mónaco). SPARQL localizó Work/Expressions/Manifestations/Items; la Expression ENG ofrece `pdfa2a`, `fmx4` y `xhtml`; Formex descargado como ZIP con 3 XML y 8 TIFF. El XML principal `C_202600419EN.000101.fmx.xml` contiene ocho denominaciones y datos de emisor, fecha, diseños, ceca y canto de la moneda de 2 €. Prueba manual, sin demostrar automatización general ni derechos de imágenes; detalle en `docs/CELLAR_POC.md`.
- [ ] Implementar y probar un parser/mapeo pequeño Formex/XML → staging con tests; conservar procedencia por campo y revisión humana.
- [x] Investigar y documentar CELLAR RSS/Atom frente a alertas RSS de EUR-Lex; recomendación híbrida y limitaciones en docs/CELLAR_POC.md.
- [x] Ejecutar prueba manual del feed CELLAR desde PowerShell: acceso HTTP 200, respuesta Atom, filtros `type=create`, `type=update`, `wemiClasses=DOSSIER` y combinación create + ITEM; las primeras entradas inspeccionadas cumplen los filtros. Evidencia y límites en `docs/CELLAR_POC.md`.
- [x] Validar manualmente la paginación y condición terminal CELLAR para la consulta 19–25/11/2026: P330 (1.000, moreEntries=true), P331 (959, moreEntries=false) y P332 (0, moreEntries=false); comparación de las ventanas de 10 claves cellarId|updated a ambos lados de P330→P331 sin repeticiones. Evidencia en docs/CELLAR_POC.md, sección 13.
- [ ] Investigar campos que aparecen como plantillas `$item.*`, valores múltiples de `wemiClasses`, eventos DELETE y seguimiento de un evento hasta sus metadatos WEMI.
- [ ] Configurar y validar, con autorización y acceso del usuario a EUR-Lex, una búsqueda guardada RSS para las variantes de títulos numismáticos; no se ha creado ninguna alerta.
- [ ] Crear manifiesto versionado de URLs BEAC/BCEAO por familia, estado legal, país y fecha de consulta; validar cambios de HTML antes de automatizar extracción.
- [ ] Comprobar individualmente las condiciones de reutilización de cada PDF o texto de BEAC/BCEAO antes de almacenar copias; no extraer imágenes.
- [ ] Continuar Cuba solo con ejemplares oficiales de la Gaceta y catálogos institucionales accesibles; mantener las copias secundarias como pistas, no como autoridad de importación.

**Organización del trabajo:** [x] Registrar en `AGENTS.md` la preferencia del usuario por chats breves y tareas atómicas, con prompt de relevo obligatorio al cerrar cada tarea. Aplicar esta norma en las siguientes iteraciones.

**Límite actual de la validación CELLAR:** pruebas manuales positivas para C/2026/406 (Lituania) y C/2026/419 (Mónaco). La investigación de RSS/Atom y alertas EUR-Lex es documental; no acredita ejecución del feed, alerta configurada, automatización desatendida, parser probado, cobertura general ni derechos de reutilización de imágenes.


### Actualización de prueba operativa CELLAR RSS/Atom — 25/11/2026

La prueba manual desde PowerShell del usuario ha eliminado el bloqueo de acceso al endpoint y validado los filtros básicos. Se marca como completada únicamente la prueba de acceso/filtros; la paginación y la validación de campos/identificadores permanecen pendientes. Ver `docs/CELLAR_POC.md`, sección 9.


### Actualización de paginación CELLAR RSS/Atom — 25/11/2026

La página 1 se ha descargado desde PowerShell con HTTP 200 y 1.000 entradas. Una prueba previa comunicada de página 2 también obtuvo HTTP 200 y 1.000 entradas. Las tres primeras entradas de página 2 comparten timestamp con la última observada de página 1, pero no se ha probado que sean duplicados. Se mantiene abierta la tarea de paginación; no marcarla como completada hasta comparar registros y verificar continuidad, huecos y solapamientos. Detalle en la sección 10 de `docs/CELLAR_POC.md`.

- [ ] Descargar páginas 1 y 2 en una sola ejecución y comparar elementos de frontera por identificadores/campos XML reales; determinar continuidad, huecos y duplicados sin usar timestamps como clave.


### Actualización de paginación CELLAR RSS/Atom — 25/11/2026

La paginación queda **validada parcialmente**, no completada. P1–P5 devuelven HTTP 200 y 1.000 entradas cada una; moreEntries=true se observó en P3–P5. Se comprobaron tres fronteras: comparten timestamp, pero no se repiten claves cellarId|updated. P1–P3 mantuvieron los mismos hashes de claves ordenadas en consultas repetidas, incluida una tras unos 15 minutos. Esto no demuestra estabilidad ante inserciones tardías ni estabilidad de las páginas más recientes. Detalle en docs/CELLAR_POC.md, sección 11.

**Siguiente acción atómica:** continuar desde page=6 hasta la condición terminal notifReq:moreEntries; registrar recuentos y límites. No implementar aún sincronización incremental ni asumir unicidad global de cellarId|updated.

### Actualización de paginación CELLAR RSS/Atom — 25/11/2026

- [x] Inspeccionar metadatos de la respuesta Atom: se observan `startDate`, `endDate`, `page` y `moreEntries`; no se observó total de resultados ni enlace a última página.
- [x] Aplicar búsqueda exponencial/binaria para localizar el cambio comunicado entre P330 (`moreEntries=true`) y P331 (`moreEntries=false`), evitando recorrer secuencialmente las páginas intermedias.
- [x] Confirmar directamente P330 y P331: HTTP, recuento de entradas, número de página, `moreEntries`, primer/último `updated` y comparar las ventanas de 10 claves en la frontera.
- [x] Caracterizar P332 una vez después de confirmar P331: HTTP 200, página 332, cero entradas y moreEntries=false.

**Límite de aquella comprobación:** la sección 12 reflejaba el estado previo a la confirmación directa. La paginación queda cerrada para esta consulta según la sección 13; estabilidad, inserciones tardías y cursor siguen sin validar. No implementar sincronizador/parser.


### Cierre de validación terminal CELLAR — 26/11/2026

La prueba manual de paginación para la consulta 19–25/11/2026 queda completada: P330 y P331 confirmadas directamente, frontera comparada en ventanas de 10 claves y P332 consultada una vez. No se recorrieron P1–P329 secuencialmente y no se conoce un total exacto de toda la ventana. El cierre **no** cubre estabilidad ante inserciones tardías, unicidad global de `cellarId|updated`, identificación del evento ni cobertura numismática. Esos asuntos siguen separados en el backlog; no implementar cursor/sincronizador ni parser como consecuencia automática de esta prueba. Ver sección 13 de `docs/CELLAR_POC.md`.


### Actualización de identidad de eventos CELLAR — 26/11/2026

- [x] Inspeccionar en bruto una entrada Atom real y registrar namespaces, `cellarId`, `rootCellarId`, `wemiClass`, `classes`, `identifiers` y `rootIdentifiers` (evidencia en `docs/CELLAR_POC.md`, sección 14).
- [x] Inspeccionar una segunda entrada Atom de clase ITEM (índice 7 de P331): las plantillas sin resolver de `id`, `title`, `summary` y `link href` se repiten respecto a la entrada EXPRESSION. Evidencia y límites en `docs/CELLAR_POC.md`, sección 15.
- [ ] Seguir un `cellarId` real hasta sus metadatos WEMI mediante CELLAR/SPARQL.
- [ ] Probar eventos DELETE y valores múltiples de `wemiClasses`.

**Conclusión parcial:** la muestra identifica un recurso `EXPRESSION` y su raíz, y aporta CELEX/consolidation/ELI para relacionarlos. Sin embargo, `atom:id`, `title`, `summary` y `link href` llegaron como plantillas literales; el identificador de evento no queda validado. No usar `cellarId|updated` como clave global demostrada ni diseñar aún cursor/sincronizador. Mantener Fase 0 y D-008.


### Resultado de la segunda inspección Atom — 26/11/2026

La segunda muestra fue una entrada `ITEM`, `type=create`, seleccionada en el índice 7 de P331. Repite exactamente los campos plantilla observados en la entrada `EXPRESSION`: `atom:id` con `${item.cellarUri}`, `title=$item.title`, `summary=$item.entrySummary` y `link href=$item.cellarUri`. Los campos `cellarId` y `rootCellarId` sí están materializados. Se marca completada la comparación de dos muestras, no una caracterización general del feed.

**Siguiente acción atómica:** seguir un `cellarId` observado hasta sus metadatos WEMI mediante CELLAR/SPARQL. Mantener pendientes la prueba de DELETE y los valores múltiples de `wemiClasses`. No implementar parser, cliente, cursor ni sincronizador.


## Planificación de entregables y estimación — 26/11/2026

Estimaciones de esfuerzo, no compromisos de calendario. Para convertirlas en calendario, usar la dedicación semanal real. Los rangos incluyen apoyo de herramientas de IA, pero no eliminan el tiempo de revisión, pruebas, decisiones y correcciones. Reestimar al cerrar cada hito.

### Próximo entregable: prototipo interactivo responsive (autorizado por D-009)

**Objetivo:** validar navegación, usabilidad y viabilidad de la interfaz en móvil Android y ordenador, antes de cerrar Fase 0. No valida por sí solo la viabilidad legal del catálogo, las fuentes, el backend, la sincronización ni los costes de infraestructura.

| Tarea | Trabajo incluido | Esfuerzo |
|---|---|---:|
| 1. Definir flujos y criterios de aceptación | Priorizar navegación y escenarios de prueba; revisar decisiones existentes sin reabrirlas automáticamente | 3–5 h |
| 2. Estructura visual responsive | Navegación móvil/escritorio, jerarquía visual, componentes base y estados | 4–6 h |
| 3. Pantallas principales | Inicio, selección de emisor/moneda, álbum, ficha de pieza, colección y ajustes | 8–12 h |
| 4. Interacciones simuladas | Tengo/me falta, cantidades, búsqueda, filtros, orden, alta/edición y recorrido de importación simulado | 8–12 h |
| 5. Datos ficticios y estados | Dataset de demostración claramente rotulado, placeholders, estados vacíos y ejemplos representativos | 2–3 h |
| 6. Pruebas y correcciones responsive | Probar tamaños móviles y escritorio, navegación táctil, legibilidad y errores principales | 3–5 h |
| 7. Preparar revisión | Instrucciones y entrega de una vista previa accesible para el usuario y su amigo | 1–2 h |
| **Total de construcción** | | **29–45 h** |

**Revisión posterior:** 6–10 h (aprox. 1–2 jornadas), para recoger feedback, priorizar problemas y aplicar una ronda de ajustes.

**Criterios de aceptación del prototipo**
- Se puede recorrer el flujo principal desde inicio hasta emisor, moneda/serie y ficha.
- Se puede marcar una pieza como adquirida/faltante, cambiar cantidad y ver el efecto en el álbum e indicadores.
- Búsqueda, filtros y orden producen cambios visibles y coherentes.
- Las acciones de alta/edición e importación están simuladas y se identifican como tales.
- Se puede usar con comodidad en un móvil Android y en escritorio; no se exige instalación PWA en esta fase.
- Todo dato e imagen de demostración es ficticio o un placeholder; no se incorpora material de terceros sin verificar D-008.
- No hay backend, cuentas reales, sincronización ni persistencia fuera de la sesión.

### Preparación y cierre de Fase 0 (paralela o posterior a la revisión UX)

| Tarea pendiente | Esfuerzo inicial |
|---|---:|
| Validar modelo con Andorra, Cuba CUP/CUC, Ecuador, euro, XOF/XAF, peseta y estados históricos | 4–8 h |
| Resolver decisiones mínimas de conservación, valoración, privacidad/moderación y alcance V1 | 4–8 h |
| Verificar backend, hosting, autenticación, almacenamiento, backups y FX con cuotas vigentes | 5–8 h |
| Definir catálogo semilla pequeño, trazable y con derechos compatibles | 4–8 h |
| Revisar feedback del prototipo y congelar alcance de V1 | 2–4 h |
| **Subtotal estimado** | **19–36 h** |

Siguen pendientes también las tareas de cobertura/fuentes que figuran arriba en el backlog, incluido el parser Formex → staging; no se consideran bloqueantes para construir el prototipo UX. El cierre de Fase 0 requiere aprobación expresa del usuario.

### V1 funcional acotada (solo después de aprobar el cierre de Fase 0)

Estimación preliminar: **100–180 horas de esfuerzo**, aproximadamente **6–10 semanas** si se dedican 15–20 horas semanales y no aparecen bloqueos importantes. Debe revisarse tras el prototipo y la selección del backend. No es una fecha comprometida.

| Bloque | Trabajo principal | Esfuerzo |
|---|---|---:|
| Base técnica | Proyecto, PWA, CI, calidad, despliegue inicial | 10–16 h |
| Backend y seguridad | Base de datos, migraciones, autenticación, aislamiento de colecciones | 18–30 h |
| Catálogo y colección | Modelo aprobado, semillas, procedencia, posesión y faltantes | 16–28 h |
| Experiencia principal | Álbum móvil, navegación, filtros, búsqueda, detalle y edición | 20–32 h |
| Importación/exportación | CSV, validación, vista previa, exportación y backups | 10–18 h |
| Calidad y entrega | Tests, E2E, accesibilidad básica, pruebas Android, documentación y correcciones | 26–56 h |
| **Total preliminar** | | **100–180 h** |

**Incluido en la V1 acotada:** PWA móvil primero, dos o pocos usuarios, cuentas privadas, catálogo semilla limitado, álbum, posesión/cantidad, búsqueda/filtros, importación CSV, KPIs básicos, exportación y pruebas.  
**Excluido expresamente:** catálogo mundial exhaustivo, mapa/globo, escáner por foto, importadores automáticos, XLSX avanzado, asistente por lotes, red social e intercambio.

### Fases posteriores

- Mapa plano/globo.
- Identificación asistida por foto, si coste y privacidad lo permiten.
- Importadores CELLAR, BEAC/BCEAO y ampliación del catálogo, tras validar fuentes, licencias y automatización.
- Importación XLSX avanzada y asistente por lotes.
- Valoración avanzada, contribuciones moderadas, compartición social, intercambio y gamificación.

### Actualización de la prueba CELLAR

- [x] Intentar seguir un ITEM real observado en Atom hasta triples/metadatos WEMI mediante una consulta SPARQL de propiedades salientes.
- Resultado: `bindings: []` para la URI consultada; una consulta previa con UNION/BIND dio error de compilación Virtuoso SP031. Prueba cerrada como **inconclusa**: no acredita inexistencia o invalidez del recurso. Evidencia en `docs/CELLAR_POC.md`, sección 16.
- [ ] Resolver en una iteración futura, si se prioriza expresamente, por qué esa URI no devuelve triples. No convertir esta prueba fallida en una tarea de automatización ni en un bloqueo para el mock-up.


### Revisión del alcance del prototipo UX — 26/11/2026 (D-010)

La tabla anterior de 29–45 h corresponde al alcance inicial más amplio y queda **sustituida** para esta iteración por el siguiente alcance visual reducido:

| Tarea | Trabajo incluido | Esfuerzo |
|---|---|---:|
| 1. Definir recorrido y jerarquía visual | Priorizar pantallas/estados para la revisión | 0,25–0,5 h |
| 2. Maqueta responsive | Navegación, estilo visual y datos ficticios | 1–2 h |
| 3. Recorrido principal | Inicio, emisor, moneda, serie, álbum y ficha | 1–2 h |
| 4. Interacciones UX esenciales | Tengo/me falta, cantidad, progreso, búsqueda/filtros/orden básicos | 0,5–1 h |
| 5. Pruebas y correcciones | Navegación táctil, legibilidad y tamaños Android/escritorio | 1–1,5 h |
| 6. Entrega para revisión | Instrucciones y lista breve de aspectos a evaluar | 0,25–0,5 h |
| **Total de construcción** | | **4–8 h** |

**Revisión posterior estimada:** 2–3 h, según el feedback y el número de ajustes.

No se implementan formularios completos de alta/edición, carga o importación simulada, validaciones, procesos administrativos ni simulación detallada de operaciones. Pueden omitirse o mostrarse como elementos visuales sin comportamiento. El criterio de éxito es que el usuario y su amigo puedan evaluar el diseño y recorrer las funciones principales en navegador Android y escritorio.

**Siguiente tarea:** implementar el primer corte visual navegable. No ampliar alcance sin autorización. La estimación anterior queda conservada como histórico, pero no debe utilizarse para planificar esta versión reducida.


## Prototipo visual responsive — iteración 26/11/2026

- [x] Inspeccionar la estructura real y elegir la implementación mínima: un `index.html` sin dependencias.
- [x] Crear recorrido navegable Inicio → Emisor → Moneda → Serie → Álbum → Ficha.
- [x] Añadir datos ficticios y placeholders neutros, sin recursos numismáticos de terceros.
- [x] Añadir posesión/faltante, ajuste sencillo de cantidad, progreso, búsqueda, filtros y ordenación con cambios visibles.
- [x] Adaptar navegación y cuadrícula a pantallas estrechas y escritorio.
- [ ] Abrir y probar en navegador Android real y escritorio; registrar incidencias y feedback del usuario/amigo.
- [ ] Configurar una vista previa pública estable (p. ej. GitHub Pages) para compartir la maqueta; hosting aún no configurado.
- [ ] Corregir los problemas detectados en la revisión UX (estimación global de revisión y correcciones: 2–3 h).

**Estado de entrega:** primer corte de código creado en `index.html`. No se considera validado en dispositivos: no se han realizado pruebas de navegador desde este entorno. Fase 0 sigue abierta y el prototipo no es el MVP.

**Estimación vigente:** construcción 4–8 h; revisión y correcciones 2–3 h. No utilizar la estimación histórica de 29–45 h para este alcance reducido.


## Ampliación UX: mapa y billetes — 26/11/2026

- [x] Añadir entrada «Mapamundi» a la navegación de escritorio y móvil.
- [x] Representar los países de muestra en un mapa esquemático: España, Francia, Italia y Madagascar.
- [x] Añadir Madagascar como emisor ficticio de demostración para comprobar un marcador geográficamente separado.
- [x] Añadir recorrido visual de billetes, con denominaciones de muestra en euros y ariary, placeholders propios y posesión/cantidad.
- [ ] Revisar en navegador real la legibilidad, posición de marcadores y recorrido de billetes en Android/escritorio.
- [ ] Valorar en la revisión si el mapa plano basta para el prototipo o si merece la pena un globo 3D; no incorporar librerías/cartografía real sin decisión y verificación de coste/licencia.

La estimación inicial (4–8 h) queda complementada por esta ampliación acotada. No se reabre el alcance general ni se considera validada la UX hasta la prueba manual.


### Estado de revisión tras publicación — 26/11/2026

El usuario confirma que GitHub Pages está publicado y que ha compartido el prototipo con un amigo. El feedback está pendiente. La publicación se considera completada según confirmación del usuario, no verificada independientemente por el agente. Continúan pendientes la revisión propia en Android y escritorio y la clasificación/priorización del feedback recibido. No considerar validado el prototipo ni cerrar Fase 0.


## Reorientación de prioridades — 26/11/2026

El feedback del prototipo deja de ser una dependencia para continuar. No se cancela: se revisará cuando llegue y se aplicarán los ajustes UX que procedan. La prueba propia en Android y escritorio permanece pendiente, pero tampoco bloquea el trabajo de modelo/catálogo.

**Prioridad activa inmediata — validación estructural del modelo (sin código de producto):**
- [x] Revisar `docs/DATA_MODEL.md` frente a Andorra, Cuba CUP/CUC, Ecuador (sucre/USD y fraccionaria nacional), euro, XOF/XAF y peseta; incluir casos históricos cuando revelen relaciones temporales.
- [ ] Preparar matriz de cobertura: caso, entidades/relaciones necesarias, cobertura del modelo actual, hueco/ambigüedad y propuesta mínima.
- [x] Contrastar cada necesidad con las fuentes y limitaciones ya documentadas en `docs/CATALOG_SOURCES.md`; separar lo que el modelo debe representar de lo que las fuentes permiten poblar.
- [x] Presentar los cambios estructurales propuestos para revisión antes de consolidarlos como decisiones.

**Después de esta tarea:** abordar, por orden de riesgo, catálogo semilla y derechos, backend/hosting/almacenamiento/backups, privacidad y moderación, conservación y valoración. Revisar el feedback UX cuando esté disponible y usarlo para ajustar el alcance V1.

**Aparcado:** toda continuación de investigación operativa CELLAR (parser Formex, feed, eventos, cursor o sincronizador) queda fuera de la prioridad activa salvo petición expresa. La evidencia existente se conserva; no se considera borrada ni invalidada.

Esta reordenación no cierra Fase 0 ni autoriza el MVP.


## Resultado de validación estructural del modelo — 26/11/2026

- [x] Contrastar `docs/DATA_MODEL.md` con Andorra, Cuba CUP/CUC, Ecuador (sucre/USD/fraccionaria), euro, XOF/XAF, peseta y monedas históricas.
- [x] Preparar matriz de entidades/relaciones, cobertura conceptual y huecos por caso.
- [x] Contrastar requisitos del modelo con `docs/CATALOG_SOURCES.md`, separando requisitos estructurales de disponibilidad, automatización y derechos de las fuentes.
- [x] Presentar propuestas estructurales sin consolidarlas como decisiones aprobadas.
- [x] Revisar y aprobar individualmente P1–P6; quedaron consolidadas en D-012–D-017 y `docs/DATA_MODEL.md`.

### Propuestas pendientes de decisión

| ID | Propuesta | Consecuencia principal |
|---|---|---|
| P1 | Distinguir emisor político y autoridad monetaria (`issuing_authority` o ampliación tipada de `issuer`). | Representar bancos centrales y autoridades supranacionales sin confundirlos con países. |
| P2 | Hacer explícitos los roles de `issuer_currency`: uso, competencia de emisión, acuñación/producción y pertenencia a unión monetaria. | Resolver euro, Andorra, Ecuador y XOF/XAF sin duplicar monedas. |
| P3 | Separar estado monetario y fechas de emisión, circulación, retirada y fin de canje. | Representar moneda circulante, retirada, desmonetizada, conmemorativa no circulante y colección. |
| P4 | Evaluar `design_side` para caras comunes/compartidas. | Evitar duplicar caras comunes del euro conservando identidad visual por ambas caras. |
| P5 | Formalizar transiciones entre monedas: coexistencia, sustitución, redenominación y factor de conversión. | Representar peseta/euro, sucre/USD y coexistencia CUP/CUC. |
| P6 | Estructurar valor facial, unidad/subunidad y denominación original. | Representar centavos nacionales de USD sin crear una moneda ecuatoriana distinta del USD. |

**Nota histórica:** en esta fase P1–P6 eran propuestas. Posteriormente el usuario las aprobó y quedaron consolidadas en D-012–D-017.

### Contraste de fuentes
- BCE/Comisión/DOUE/CELLAR: mejor soporte para metadatos euro, sin autorización automática de imágenes monetarias.
- AFA/BCE: referencias de metadatos para Andorra; imágenes institucionales sin licencia abierta general verificada.
- BCE/Museo Numismático: contraste histórico de sucre y fraccionarias ecuatorianas; sin licencia abierta general verificada para imágenes.
- BEAC/BCEAO: páginas institucionales con familias, denominaciones y estados históricos; extracción controlada, no API/dataset abierto común; imágenes no reutilizables por defecto.
- Cuba: legislación y referencias secundarias, sin catálogo oficial estructurado/licencia reutilizable suficiente.
- Banco de España/Commons: localización y contraste de pesetas, sin que la licencia fotográfica resuelva los derechos de reproducción monetaria.
- Wikidata CC0, ISO y Natural Earth son fuentes auxiliares para entidades/códigos/cartografía, no sustitutos de catálogos numismáticos ni autoridades de emisión.

**Estado actualizado:** P1–P6 aprobadas y consolidadas. La validación posterior del modelo consolidado está documentada en `docs/MODEL_VALIDATION.md`; P7–P9 quedan pendientes de decisión. Fase 0 continúa abierta; D-008 y D-011 siguen vigentes; CELLAR aparcado; no iniciar MVP.


### Revisión conceptual P1–P6 — 26/11/2026

- [x] Analizar individualmente las seis propuestas y sus alternativas, consecuencias, complejidad y cobertura de casos representativos.
- [x] Documentar recomendaciones y dependencias en `docs/MODEL_REVIEW.md`.
- [x] Obtener aprobación expresa del usuario para las seis propuestas P1–P6.
- [x] Consolidar las seis propuestas aprobadas en `docs/DATA_MODEL.md`.
- [x] Registrar D-012 a D-017 en `docs/DECISIONS.md` y actualizar `STATE.md`.
- [ ] Revalidar la matriz de casos con el modelo consolidado y concretar vocabularios/reglas conceptuales.

**Nota:** P1–P6 están aprobadas y consolidadas en D-012–D-017. D-008 se mantiene; Fase 0 continúa abierta; CELLAR aparcado; MVP bloqueado.


### Consolidación aprobada P1–P6 — 26/11/2026

- [x] Obtener aprobación expresa del usuario para P1–P6.
- [x] Incorporar las seis propuestas aprobadas en `docs/DATA_MODEL.md`.
- [x] Registrar D-012 a D-017 en `docs/DECISIONS.md`.
- [x] Actualizar `docs/STATE.md` con el alcance y límites de la aprobación.
- [x] Validar el modelo consolidado con Andorra, Cuba CUP/CUC, Ecuador, euro, XOF/XAF y peseta; comprobar cronologías, roles, transiciones y valores faciales (resultado en `docs/MODEL_VALIDATION.md`).
- [ ] Definir vocabularios controlados y reglas conceptuales de validación sin iniciar esquema SQL ni código de producto.

**Límites vigentes:** D-008 permanece intacta; D-002 mantiene la identidad por pareja de caras; Fase 0 abierta; CELLAR aparcado; MVP bloqueado.


### Validación consolidada — resultado y siguiente bloque

- [x] Validar los seis casos representativos y documentar la matriz y conclusiones en `docs/MODEL_VALIDATION.md`.
- [x] Separar problemas reales de modelado de particularidades históricas y límites de las fuentes.
- [ ] Decidir P7: relación opcional entre emisión y autoridad monetaria, con roles diferenciados.
- [ ] Decidir P8: atributo de intención de circulación y tratamiento de unidades nominales de colección no oficiales.
- [ ] Decidir P9: calificador opcional para distinguir uso oficial/adoptado de uso de facto.
- [ ] Tras la decisión sobre P7–P9, ajustar el modelo conceptual solo en los puntos aprobados y definir vocabularios/reglas de validación.
- [ ] Continuar el resto de tareas de Fase 0; no iniciar SQL ni MVP.

**Resultado:** no se detectaron contradicciones que obliguen a reabrir D-012–D-017. Fase 0 permanece abierta; D-008 intacta; CELLAR aparcado.


### Aprobación de P7–P9 — 26/11/2026

- [x] Analizar individualmente P7 (atribución autoridad-emisión), P8 (intención de circulación y unidades nominales de colección) y P9 (uso oficial/de facto), incluyendo alternativas, consecuencias y complejidad.
- [x] Obtener aprobación expresa del usuario para P7, P8 y P9.
- [x] Incorporar P7–P9 en `docs/DATA_MODEL.md` y registrar D-018–D-020 en `docs/DECISIONS.md`.
- [x] Actualizar `docs/MODEL_VALIDATION.md` y la continuidad en `docs/STATE.md`.
- [ ] Definir vocabularios controlados, precisión temporal, procedencia y reglas conceptuales de validación para las nuevas relaciones/atributos.
- [ ] Revalidar los seis casos con el modelo ampliado, especialmente Andorra (de facto/diners), Ecuador (emisión no circulante), euro y XOF/XAF (atribución por emisión).

**Límites:** D-008 y D-012–D-017 permanecen intactas; Fase 0 sigue abierta; CELLAR aparcado; no SQL, código de producto, MVP, cambios en `main` ni merge.


## Vocabularios y validación conceptual — 26/11/2026

- [x] Definir vocabularios iniciales para roles emisor-moneda, calificador de uso, roles autoridad-emisión, intención de circulación, eventos monetarios, transiciones y tipos de caras.
- [x] Definir vocabularios auxiliares para tipos de emisor/autoridad, procedencia y estado de verificación.
- [x] Especificar precisión de fechas, intervalos de vigencia, cronología de eventos y reglas de solapamiento.
- [x] Definir reglas de procedencia por afirmación, tratamiento de fuentes contradictorias y evidencia derivada.
- [x] Definir validaciones entre entidades, relaciones, factores racionales, códigos externos y eventos.
- [x] Clasificar errores, advertencias e información sin convertir datos desconocidos en errores.
- [x] Contrastar la especificación con Andorra, Cuba CUP/CUC, Ecuador, euro, XOF/XAF y peseta.
- [x] Revisar, aprobar y consolidar por el usuario los vocabularios/reglas conceptuales (V-01–V-09 aprobadas el 2026-11-27).
- [ ] En una fase posterior, traducir reglas aprobadas a esquema físico y tests; no iniciar antes del cierre de Fase 0 y autorización expresa.

**Documento:** [docs/VALIDATION_RULES.md](VALIDATION_RULES.md). La tarea conceptual queda preparada para revisión; no equivale a validación automatizada ni a cierre de Fase 0.



## Revisión de vocabularios y reglas conceptuales — 26/11/2026

- [x] Revisar críticamente `VALIDATION_RULES.md` frente a `DATA_MODEL.md`, `MODEL_VALIDATION.md` y D-001–D-020.
- [x] Decidir y consolidar las modificaciones V-01–V-09 (aprobadas por el usuario el 2026-11-27).
- [x] Actualizar vocabularios y reglas conceptuales consolidados.
- [ ] En una fase posterior, traducir reglas aprobadas a esquema físico y tests; no iniciar antes del cierre de Fase 0 y autorización expresa.

**Límite:** la especificación conceptual de vocabularios y reglas queda aprobada; Fase 0 sigue abierta por los demás entregables pendientes y Fase 1/MVP permanece bloqueada.


## Simplificación del flujo Git — 27/11/2026

- [x] Acordar `main` como única rama activa habitual; ramas temporales y PR solo cuando aporten una separación justificada.
- [x] Actualizar `AGENTS.md`, `docs/DECISIONS.md` (D-022) y `docs/STATE.md` con la política y transición.
- [ ] Completar el bloque de Fase 0 en `research/source-automation-2026-11`.
- [ ] Revisar e integrar en `main` el trabajo de la rama actual, con autorización expresa; después continuar directamente en `main`.
- [ ] Revisar las ramas y PR históricas antes de decidir si se cierran o archivan; no eliminar trabajo por rutina.

**Regla operativa:** no crear nuevas ramas ni PR por defecto. La fuente de verdad sigue siendo el repositorio; una vez completada la transición, `main` será la referencia de trabajo cotidiana.
## Evaluación de datasets especializados modernos — 27/11/2026

- [x] Identificar datasets especializados de monedas y billetes modernos con licencia explícita compatible.
- [x] Evaluar Open Coin Data (Coinection): cobertura euro, emisiones/tiradas, CC BY 4.0 y mantenimiento reciente; candidato recomendado como complemento, pendiente de auditoría de procedencia.
- [x] Evaluar Banknote Dimensions: cobertura reducida de monedas y billetes, atributos físicos, CC BY 4.0 y valores parcialmente estimados; candidato recomendado como complemento experimental.
- [x] Evaluar NumisLib World Currencies Database: esquema amplio y licencia MIT declarada; mantener en observación por trazabilidad, cobertura real y alcance de licencia sobre los datos.
- [x] Reconfirmar exclusión de Numista y descartar DataVault, Banknotes Online y TheBanknoteDB como fuentes de ingesta por restricciones o ausencia de licencia compatible acreditada.
- [x] Documentar evaluación, limitaciones y recomendación en `docs/CATALOG_SOURCES.md`.
- [ ] Si se considera incorporar algún candidato en el futuro, auditar muestras de registros, procedencia por atributo, licencia de datos y derechos de diseños/imágenes antes de una decisión expresa.

**Resultado:** no se ha encontrado un dataset maestro mundial adecuado. No se ha importado ni descargado contenido, no se ha contactado con proveedores y no se ha iniciado código de producto. Fase 0 continúa abierta.


## Estrategia de catálogo numismático mundial — 27/11/2026 (D-023)

**Dirección aprobada:** catálogo propio con ambición mundial progresiva; no prometer exhaustividad ni condicionar el MVP a completar el mundo. Ninguna fuente externa será autoridad única. Toda aportación externa deberá pasar por normalización, deduplicación, procedencia por afirmación, evaluación de conflictos y revisión antes de consolidarse. Los metadatos pueden incorporarse sin imágenes; D-008 gobierna cualquier recurso visual.

### Diseño pendiente (siguiente bloque de Fase 0)
- [ ] Definir taxonomía de cobertura: emisores actuales/históricos, monedas, billetes, familias/series, diseños, piezas y emisiones.
- [ ] Definir métricas separadas de cobertura y calidad; no usar un único porcentaje agregado de «completitud».
- [ ] Diseñar arquitectura lógica de fuentes: identificadores/vocabularios generales, fuentes institucionales primarias, datasets especializados auditados, referencias auxiliares y curación propia.
- [ ] Definir criterios de aceptación por tipo de fuente y por afirmación; distinguir autoridad, alcance, granularidad y calidad de evidencia.
- [ ] Definir flujo conceptual de staging: captura, normalización, mapeo, deduplicación, detección de conflictos, revisión y consolidación con historial.
- [ ] Definir tratamiento de licencias de datos, textos, fotografías y diseños monetarios por separado, respetando D-008.
- [ ] Estimar costes operativos y carga de mantenimiento, priorizando 0 € y evitando infraestructura desproporcionada.
- [ ] Identificar lagunas regionales/históricas y una estrategia de ampliación progresiva sin exigir cobertura completa antes del MVP.

### Límites
- No descargar ni importar datasets todavía.
- No iniciar parser CELLAR, extracción BEAC/BCEAO ni otras automatizaciones aparcadas.
- No diseñar SQL, esquema físico, API ni código de producto.
- Los candidatos Open Coin Data, Banknote Dimensions y NumisLib conservan el estado documentado en `CATALOG_SOURCES.md`; cualquier incorporación requiere auditoría y decisión específica.
- Fase 0 permanece abierta; la integración en `main` sigue sujeta a autorización expresa según D-022.


## Estrategia operativa del catálogo mundial — D-024 (27/11/2026)

- [x] Aprobar taxonomía conceptual de siete niveles y cobertura independiente por ámbito.
- [x] Aprobar estados de cobertura distintos del estado de verificación de afirmaciones.
- [x] Aprobar arquitectura lógica de cinco clases de fuentes, sin autoridad única ni jerarquía automática universal.
- [x] Aprobar criterios de aceptación y auditoría separados para fuente, afirmación y registro consolidado.
- [x] Aprobar staging conceptual con conservación de dato original y normalizado.
- [x] Aprobar procedencia por afirmación, historial y resolución documentada de conflictos.
- [x] Aprobar evaluación independiente de derechos de datos, textos, fotografías y diseños monetarios; D-008 prevalece.
- [x] Aprobar métricas multidimensionales y prohibición de porcentajes mundiales sin denominador fiable.
- [x] Aprobar crecimiento progresivo por unidades independientes, sin exigir cobertura mundial antes del MVP.
- [x] Definir criterios verificables para `reviewed` y `high_coverage` (P10–P11; D-025; `CATALOG_OPERATIONS.md` §14.1).
- [x] Definir el registro documental del alcance conocido, marco de referencia, inventario y lagunas no cuantificables, sin entidades nuevas (P12; D-025; §14.2).
- [x] Mapear los siete niveles a entidades y agrupaciones conceptuales existentes, sin entidades redundantes (P13; D-025; §14.3).
- [x] Definir plantilla de auditoría y periodicidad orientativa según volatilidad, con revisiones extraordinarias (P14; D-025; §§4.1 y 14.4).
- [ ] Priorizar las siguientes tareas de Fase 0; no iniciar importadores, staging físico ni MVP hasta autorización expresa.

**Límites:** la aprobación D-024 es conceptual. No se han descargado ni importado datasets, no se han descargado imágenes ni implementado automatizaciones. Fase 0 permanece abierta.

### Concreción operativa de cobertura y auditoría — D-025 (30/11/2026)

- [x] Aprobar criterios acumulativos y verificables para `reviewed`, sin equipararlo a verificación individual de todos los datos.
- [x] Aprobar criterios adicionales para `high_coverage`, condicionados a un marco de referencia defendible y lagunas materiales explicadas; sin porcentaje universal ni exhaustividad absoluta.
- [x] Aprobar el registro documental de alcance, marco de referencia, inventario conocido, lagunas, exclusiones y fecha de corte; sin entidades nuevas.
- [x] Aprobar la correspondencia de los siete niveles con entidades/agrupaciones existentes, manteniendo explícitas las limitaciones de granularidad de familias, piezas y variantes.
- [x] Aprobar plantilla de auditoría y periodicidad inicial orientativa (trimestral/semestral/anual según volatilidad), más revisiones extraordinarias ante cambios relevantes.

**Resultado:** P10–P14 aprobadas sin observaciones ni modificaciones. D-025 desarrolla D-024; no reabre sus nueve propuestas. No se ha modificado el modelo de datos ni las reglas de validación. Fase 0 permanece abierta; no se ha descargado/importado contenido ni implementado automatización o MVP.


## Plan de ejecución aprobado de Fase 0 — 2026-12-01 (D-026)

Trabajar en este orden, cerrando un bloque antes de pasar al siguiente. Las estimaciones son orientativas, no compromisos:

| Orden | Bloque | Objetivo | Prioridad |
|---|---|---|---|
| F0-01 | Catálogo semilla, fuentes y derechos | Delimitar alcance inicial; auditar muestras, procedencia y derechos de candidatos; separar datos reutilizables de referencias enlazables. Sin descargas ni importaciones. | Crítica |
| F0-02 | Backend, hosting y almacenamiento | Comparar hasta dos alternativas; revisar límites, autenticación, backups y recuperación. | Crítica |
| F0-03 | Privacidad, seguridad y moderación | Definir requisitos mínimos para colecciones privadas y el alcance V1. | Alta |
| F0-04 | Mantenimiento y revisión humana | Definir cómo revisar, resolver conflictos y mantener el catálogo progresivo con esfuerzo asumible. | Alta |
| F0-05 | Conservación y valoración | Definir escala orientativa, conceptos de valor y reglas de conversión sin confundir facial, equivalencia y patrimonio. | Alta — completado documentalmente (D-031) |
| F0-06 | Costes, cuotas y proveedores | Verificar costes y límites de servicios que se planteen para V1. | Alta — completado documentalmente (D-032) |
| F0-07 | UX y alcance V1 | Revisar prototipo en Android/escritorio y congelar alcance funcional. | Media |
| F0-08 | Auditoría y propuesta de cierre | Comprobar requisitos, riesgos, aplazamientos y preparar propuesta de cierre para aprobación expresa. | Crítica |

### Reglas de planificación aprobadas

- CELLAR y BEAC/BCEAO permanecen aparcados salvo petición expresa.
- No se exige catálogo mundial completo para V1; declarar el alcance real y sus lagunas.
- Identificación por foto y funciones sociales/intercambio quedan fuera de V1.
- La evaluación de infraestructura no comparará más de dos alternativas serias.
- No cerrar Fase 0 con riesgos críticos sin resolver.
- Las tareas no imprescindibles pueden aplazarse si se documentan el motivo y el efecto.
- Aplazar funciones futuras no permite ignorar riesgos críticos de derechos, privacidad, seguridad, viabilidad o coste.
- La aprobación de este plan no autoriza descargas/importaciones, implementación, cierre de Fase 0 ni inicio de V1.

**Siguiente tarea:** F0-01. No iniciar los demás bloques en paralelo.


## Alcance del catálogo semilla aprobado — 2026-12-01 (D-027)

- [x] Aprobar seis contextos iniciales: España (peseta y euro), Andorra (euro), Cuba (CUP/CUC), Ecuador (sucre/USD), África occidental (XOF) y África central (XAF).
- [x] Confirmar que el alcance es ampliable y mantiene la ambición de catálogo mundial progresivo; no implica exhaustividad ni límite futuro.
- [ ] Auditar muestras de Open Coin Data y Banknote Dimensions: exactitud, granularidad, procedencia por atributo y correspondencia con los seis contextos.
- [ ] Completar auditoría de NumisLib: licencia efectiva de los datos, trazabilidad y muestra de registros.
- [ ] Clasificar por separado derechos de datos, textos, fotografías y diseños monetarios; identificar qué puede reutilizarse y qué solo puede citarse/enlazarse.
- [ ] Registrar inventario conocido, lagunas, exclusiones y fecha de corte del alcance semilla, conforme a D-025.
- [ ] Presentar conclusión de F0-01 y bloqueos críticos antes de pasar a F0-02.

**Límites:** no descargar ni importar datasets/imágenes, no contactar con proveedores, no iniciar automatizaciones ni implementación. D-008 permanece vigente. La aprobación del alcance no aprueba fuentes ni registros concretos.


## Cierre documental de F0-01 — 2026-12-01

- [x] Delimitar y aprobar el catálogo semilla (D-027).
- [x] Auditar licencias declaradas, estructura y muestras de Open Coin Data, Banknote Dimensions y NumisLib.
- [x] Clasificar Wikidata como fuente auxiliar CC0 y fuentes institucionales como verificación primaria, sin presumir derechos de reutilización.
- [x] Separar derechos de datos, textos, fotografías y diseños monetarios; no aprobar imágenes de terceros.
- [x] Documentar candidatos condicionados, fuentes no aceptadas y lagunas por contexto en `docs/CATALOG_SOURCES.md`.

**Resultado:** F0-01 completado en su alcance documental. No existe un dataset maestro apto para importar el catálogo completo. Open Coin Data y Banknote Dimensions quedan como complementos condicionados a validación individual; NumisLib no se acepta para reutilización de datos por falta de trazabilidad/licencia inequívoca del contenido. Wikidata y fuentes institucionales se usarán como apoyo conforme a D-008 y D-024–D-025. No se ha descargado ni importado contenido, ni se ha iniciado automatización.

**Siguiente bloque:** F0-02 — comparar hasta dos alternativas serias de backend, hosting y almacenamiento. No iniciar otros bloques en paralelo.


## Cierre documental de F0-02 — 2026-12-01 (D-028)

- [x] Comparar un máximo de dos alternativas serias: Supabase + Cloudflare Pages frente a Firebase.
- [x] Evaluar autenticación, privacidad, modelo de datos, almacenamiento, backups, recuperación, cuotas gratuitas, costes y dependencia de proveedor.
- [x] Aprobar Supabase + Cloudflare Pages como arquitectura candidata para V1, sujeta a revisión de riesgos en F0-03 y F0-06.
- [x] Establecer como requisitos backups externos cifrados, copia separada de fotografías y prueba de restauración.
- [x] Acordar que las altas de cuentas/proyectos se harán solo cuando comience la preparación autorizada de V1, con instrucciones paso a paso; no crear cuentas ahora.

**Resultado:** F0-02 completado documentalmente. No se han creado cuentas/proyectos, contratado servicios, habilitado facturación, implementado ni desplegado infraestructura. Firebase no se selecciona por el desajuste relacional y las restricciones del almacenamiento de archivos en el nivel gratuito. Véase D-028.

**Siguiente bloque:** F0-03 — privacidad, seguridad y moderación. Fase 0 sigue abierta; V1 continúa bloqueada.


## Cierre documental de F0-03 — 2026-12-01 (D-029)

- [x] Definir datos personales mínimos y datos que deben evitarse.
- [x] Establecer privacidad por defecto y visibilidad de perfil, catálogo, colección, piezas y fotografías.
- [x] Definir autenticación restringida, RLS obligatoria y aislamiento de Storage.
- [x] Identificar amenazas y medidas mínimas de seguridad V1.
- [x] Definir exportación, eliminación y conservación; proponer retención máxima de 90 días para copias históricas.
- [x] Delimitar moderación: sin contribuciones ni funciones sociales en V1; bloqueo administrativo e incidencias.
- [x] Identificar obligaciones RGPD/LOPDGDD a verificar, sin emitir dictamen jurídico.
- [x] Separar requisitos imprescindibles de mejoras aplazadas.
- [x] Registrar D-029 y alinear PRD.

**Resultado:** F0-03 completado documentalmente tras aprobación expresa de P22–P29. No se ha implementado ni probado RLS, Storage, autenticación, exportación, eliminación o backups; no se han creado cuentas/proyectos ni introducido datos reales. La verificación técnica y jurídica previa al despliegue sigue siendo obligatoria. Fase 0 permanece abierta; V1 continúa bloqueada.

**Siguiente bloque:** F0-04 — mantenimiento del catálogo y revisión humana. No iniciar automatizaciones, importaciones ni implementación.


## Cierre documental de F0-04 — 2026-12-01 (D-030)

- [x] Definir responsabilidad editorial y aceptación humana obligatoria de cambios del catálogo maestro.
- [x] Definir detección periódica y extraordinaria de cambios, sin modificación automática del catálogo.
- [x] Concretar periodicidades y priorización conforme a D-025.
- [x] Definir flujo de propuesta, revisión, aceptación, rechazo y aplazamiento con trazabilidad.
- [x] Concretar resolución de conflictos según atributo y alcance, sin jerarquía universal ni votación por mayoría.
- [x] Distinguir registros corregidos, sustituidos, históricos y retirados, preservando historial e identificadores.
- [x] Separar tareas automatizables de decisiones reservadas a revisión humana.
- [x] Definir niveles evolutivos y estimaciones orientativas de esfuerzo, con sus límites e incertidumbre.
- [x] Registrar D-030 y actualizar la estrategia operativa.

**Resultado:** F0-04 completado documentalmente tras aprobación expresa de P30–P37. La V1 puede comenzar con mantenimiento manual selectivo; no se ha implementado automatización, bandeja de revisión, importador ni infraestructura. No se ha descargado ni importado contenido. D-029 sigue excluyendo contribuciones de usuarios y funciones sociales en V1. No se ha modificado el modelo de datos. Fase 0 permanece abierta; V1 continúa bloqueada.

**Siguiente bloque:** F0-06 — costes, cuotas y proveedores. F0-05 queda completado documentalmente mediante D-031; no iniciar otros bloques en paralelo ni implementar código de producto.


## Cierre de F0-05 — 2026-12-01 (D-031)

- [x] Aprobar escala orientativa de cinco niveles y «Sin evaluar», con criterios adaptados a monedas y billetes.
- [x] Separar valor facial, equivalencia nominal histórica, valoración manual y valor de mercado.
- [x] Definir conversión solo con tasas/factores trazables; mostrar antigüedad de tasas y evitar conversiones arbitrarias.
- [x] Descartar cero automático para piezas sin valoración y total combinado de conceptos heterogéneos.
- [x] Excluir valoración de mercado automática de V1 y aplazar el histórico completo de cotizaciones.
- [x] Confirmar que no se amplía el modelo conceptual ni se aprueba proveedor FX.

**Resultado:** F0-05 completado documentalmente tras aprobación expresa de P38–P48. D-031 registrada; PRD, modelo conceptual y reglas de validación alineados. No se ha implementado conversión, caché, valoración ni esquema físico. Fase 0 permanece abierta y V1 bloqueada.

**Siguiente bloque:** F0-06 — verificar costes, cuotas, licencias y condiciones actuales de infraestructura y proveedores externos, incluida FX.


## Cierre documental de F0-06 — costes, cuotas y proveedores (2026-12-02; D-032)

- [x] Mantener Supabase Free + Cloudflare Pages Free como arquitectura candidata, aceptando límites, posible pausa, ausencia de SLA y revisión periódica de cuotas/precios.
- [x] Registrar un keep-alive futuro con GitHub Actions: consulta real de solo lectura a la base de datos mediante HTTPS/PostgREST, con credenciales publicables/anon y RLS. No usar service_role ni abrir datos privados. Es una mitigación no garantizada y queda pendiente comprobar cron/branch predeterminada y diseñarlo de forma segura antes de implementarlo.
- [x] Priorizar Google OAuth condicionado a que todos los usuarios tengan cuenta Google y a que las condiciones sigan siendo compatibles; no crear cuentas ni credenciales durante Fase 0.
- [x] Seleccionar Frankfurter como candidato FX principal y BCE como alternativa para su cobertura; verificar por moneda/fecha licencia y atribución al implementar. No extrapolar huecos ni confundir FX con factores históricos oficiales.
- [x] Mantener backups manuales cifrados e independientes de base de datos y archivos, en dos ubicaciones, con restauración probada.
- [x] No añadir analítica, IA, SMTP externo, almacenamiento externo ni servicios de pago en V1 sin justificación y aprobación expresa.
- [x] Documentar reversibilidad: revisar proveedores, cuotas, precios, licencias y condiciones conforme cambie el proyecto y antes de producción.

**Resultado:** F0-06 completado documentalmente tras aprobación expresa de P49–P54. D-032 registrada; PRD, estado y backlog alineados. No se han creado cuentas, contratado servicios, configurado proveedores, implementado keep-alive ni modificado el modelo/esquema. Fase 0 permanece abierta y V1 bloqueada.

**Siguiente bloque:** F0-07 — revisión UX y alcance funcional V1. Revisar el prototipo en Android/escritorio, detectar cambios necesarios y delimitar un alcance realista; las decisiones previas pueden revisarse si el feedback o la evolución del proyecto lo justifican.


## Cierre documental de F0-07 — UX y alcance funcional V1 (2026-12-02; D-033)

- [x] Inspeccionar el prototipo index.html y la documentación UX existente.
- [x] Revisar flujos representados y carencias: inicio/resumen, selección de emisor/moneda/serie, álbum, ficha, posesión/cantidad, búsqueda/filtros y mapa esquemático; faltan autenticación, persistencia, búsqueda global real, gestión completa, privacidad, exportación, ajustes y operaciones de colección.
- [x] Revisar reglas responsive del prototipo para móvil/escritorio; documentar que no se han realizado pruebas físicas en Android ni matriz real de navegadores.
- [x] Aprobar alcance funcional V1 mediante P55–P63: colección privada, catálogo progresivo, álbum, búsqueda, gestión manual de posesiones, progreso acotado, conservación opcional, seguridad/exportación/backups, ajustes y mantenimiento humano.
- [x] Mantener expresamente el globo mundi en V1 con funcionalidad inicial limitada; aplazar mapa plano y cartografía avanzada. Esta modificación del usuario prevalece sobre la propuesta original de retirar el mapa de navegación principal.
- [x] Aplazar importación masiva, FX/valoración manual, fotos propias, wishlist/intercambio, escáner, contribuciones, funciones sociales, gamificación y offline.
- [x] Registrar D-033 y alinear PRD y MOCKUPS.
- [x] Revisar que F0-07 no requiere modificar DATA_MODEL.md, VALIDATION_RULES.md ni el esquema conceptual.

**Resultado:** F0-07 completado documentalmente tras aprobación expresa del usuario. No se ha programado el MVP, ejecutado pruebas en dispositivos físicos, creado cuentas, contratado servicios, desplegado infraestructura ni modificado el modelo de datos. El prototipo sigue siendo una demo ficticia y no persistente; requiere correcciones antes de reutilizarlo. Fase 0 permanece abierta y V1 bloqueada.

**Siguiente tarea única:** F0-08 — auditoría final de requisitos, decisiones, riesgos críticos, dependencias, derechos, privacidad, costes y tareas aplazadas; presentar propuesta razonada de cierre de Fase 0. No iniciar programación ni despliegue.


## Rediseño visual y expansión internacional — nuevo bloque

- [ ] Primera iteración visual del Álbum: tarjetas ilustradas, jerarquía por denominación/cronología, distinción visual entre faltantes y conseguidas, responsive. Rama `feature/visual-album-first-pass`; pendiente CI y revisión local.
- [ ] Fotografías personales de piezas conseguidas: diseñar carga y almacenamiento privado, permisos/RLS, límites de tamaño/formato, borrado y pruebas de aislamiento con dos cuentas. No reutilizar `catalog_image` para fotos privadas.
- [ ] India como primer emisor internacional: verificar y documentar fuentes oficiales, añadir catálogo inicial pequeño pero real de monedas y billetes, con denominaciones, diseños, periodos y evidencias; no usar imágenes sin licencia compatible.
- [ ] Validar que el orden natural por denominación y primer año funciona en monedas y billetes de distintas monedas/emisores.

## Actualización — Álbum visual (2026-12-24)

- [x] Añadir filtro cruzado país/emisor + moneda, con persistencia por usuario y pruebas unitarias.
- [ ] Ejecutar CI sobre el commit actualizado de PR #7 y corregir cualquier fallo.
- [x] Endurecer la admisión de `catalog_image`: exigir autor/titular, referencia, condiciones documentadas, atribución y fecha; comprobar cara/diseño/emisión y clasificar mediante evidencia.
- [ ] Registrar por separado la procedencia de la imagen y las condiciones conocidas del diseño monetario, sin bloquear el álbum por no disponer de una licencia abierta perfecta.
- [x] Preparar matriz de curación para las 120 caras potenciales de los 60 diseños actuales; incorporar solo imágenes aprobadas.
- [ ] Mantener placeholders neutros cuando no exista una referencia adecuada; solo generar recreaciones IA como último recurso, identificadas visiblemente y nunca como fotografías.
- [ ] Añadir catálogo de billetes solo en una fase documental posterior; no afirmar que el catálogo español está completo mientras siga sin billetes.
- [ ] Validar el álbum responsive con pruebas automatizadas y comprobaciones de navegador disponibles; no depender de capturas del usuario.


## Actualización — imágenes del catálogo español (2026-12-24)

- [x] Auditar rama, PR, último commit, CI, documentación y esquema real de Supabase.
- [x] Generar matriz de las 120 caras correspondientes a los 60 diseños españoles actuales.
- [x] Corregir error de typecheck en `SearchView` por el filtro obligatorio `currencyId`.
- [x] Permitir imágenes específicas de emisión solo dentro del diseño exacto y mostrar el año de la fotografía; impedir reutilización en otros diseños.
- [x] Localizar e inspeccionar primeros candidatos oficiales del Banco de España y Commons; registrar descartes por discrepancia de diseño.
- [ ] Completar candidatos exactos y revisión por cara, incluidas las 29 conmemorativas y las 16 monedas de peseta.
- [x] Resolver la clasificación del tipo de imagen sin migración: usar `catalog_evidence` (`subject_type='catalog_image'`, `field_name='image_type'`, valor controlado en `excerpt`).
- [ ] Integrar imágenes seleccionadas con procedencia y restricciones documentadas.
- [ ] Ejecutar CI final y revisar responsive.
- India y fotos personales continúan aplazadas.


## Actualización — incorporación inicial (2026-12-24)

- [x] Incorporar 9 imágenes oficiales con asociación exacta a emisión y cara verificada.
- [x] Mostrar tipo de imagen y año de la emisión fotografiada.
- [ ] Completar las 73 posiciones visuales pendientes (47/120 cubiertas tras la reutilización verificada de caras comunes); priorizar mapa UE-15 antiguo, caras comunes de las demás conmemorativas y diseños de peseta.
- [ ] Ampliar la búsqueda de imágenes de las 29 conmemorativas y diseños ordinarios restantes.
- [x] CI verde en HEAD `3c88fe3`.


## Seguimiento — imágenes euro y mapa UE-15 (2026-12-24)

- [x] Localizar fuente institucional de ambos diseños de cara común (Comisión Europea/Banco de España) y verificar denominaciones y cronología.
- [x] Documentar candidatos oficiales de mapa UE-15 para 10 c, 20 c, 50 c, 1 € y 2 €.
- [x] Confirmar que Banco de España exige autorización del Tesoro para reproducir cualquier moneda euro.
- [x] Corregir el ámbito de las imágenes BCE comunes: reutilización solo por coincidencia exacta de design_side_id, con evidencia verificada image_scope=shared_design_side.
- [x] Asociar técnicamente la imagen común nueva de 2 € a todos los diseños que comparten ese reverso (28 diseños conmemorativos y ordinarios); no confundirlo con imágenes nacionales ni fotos por emisión.
- [ ] Obtener autorización de reproducción adecuada o una fuente con permiso aplicable antes de incorporar las cinco caras comunes antiguas UE-15.
- [ ] Completar imágenes de las caras nacionales de las restantes conmemorativas españolas de 2 €; conservar la distinción entre reverso común compartido y anverso específico de cada emisión.
- [ ] Validar en navegador que el álbum muestra las caras comunes compartidas sin mostrar años de fotografía engañosos.


- [x] Deduplicar la URL repetida de la cara común BCE de 1 €: conservar una sola imagen compartida para ambos diseños nacionales españoles; eliminar registro/evidencias redundantes sin tocar emisiones ni diseños.
- [x] Recalcular inventario final: 17 imágenes / 17 URL, 50 evidencias verificadas de imagen, 47/120 posiciones cubiertas y 73 pendientes.


## Revisión — conmemorativas españolas de 2 € (2026-12-24)

- [x] Reconciliar catálogo Supabase con la clasificación de F1-04: 29 diseños (17 UNESCO, 5 conjuntos, 7 nacionales especiales).
- [x] Separar las 24 caras nacionales españolas de los 5 motivos conjuntos de la zona euro.
- [x] Verificar cobertura actual: 3/24 caras nacionales con imagen (Quijote 2005, Poblet 2026, artículo 49 2026); 21 pendientes.
- [x] Localizar índice BCE 2005–2026 y catálogo FNMT como fuentes primarias de identificación/descripción.
- [ ] Obtener permiso de reproducción aplicable a los 21 anversos nacionales pendientes antes de incorporarlos.
- [ ] Validar en navegador la visualización y el comportamiento responsive; no hay navegador gráfico disponible en la sesión actual.
\n\n## Catálogo mundial — importador reproducible (avance 2026-12-25)\n\n- [x] Añadir descarga reproducible de un Item CELLAR oficial con hash, límites, timeout y reintentos; excluir extracción de imágenes.\n- [x] Añadir mapeo semántico multilingüe inicial (ES/EN/DE/FR/LT), conservando literales y ambigüedades.\n- [x] Añadir pruebas sintéticas para mapeo, duplicidad de etiquetas, hash externo y rechazo DTD.\n- [x] Crear manifiesto de 14 candidatos de piloto multidominio con fuentes oficiales.\n- [ ] Resolver automáticamente Work/Expression/Manifestation/Item por ELI/CELEX mediante CELLAR SPARQL y descargar los Formex originales de España y Mónaco.\n- [ ] Añadir fixtures auténticos con URI, idioma, SHA-256, fecha y condiciones de reutilización documentadas; no incluir TIFF ni otros recursos gráficos.\n- [ ] Ejecutar regresiones reales multilingües contra esos fixtures; ampliar el parser a las estructuras reales de etiquetas HT dentro de párrafos (el mapeo actual solo acepta etiquetas como bloques explícitos).\n- [ ] Ejecutar CI del nuevo HEAD y corregir cualquier fallo.\n- [ ] Validar el catálogo DEM BBK3 por series completas y evaluar extracción automatizable del HTML/PDF oficial de Bundesbank.\n- [ ] Investigar fuente española automatizable de billetes: Gabinete Numismático y repositorio de publicaciones BDE son candidatos de referencia, no se ha probado un dataset estructurado/endpoint.\n- [ ] Etiquetar un corpus de candidatos por campo y medir auto-mapeo, no-mapeo, ambigüedad y excepciones.\n- [ ] Diseñar DDL staging aditivo y revisión de seguridad/RLS; prohibido ejecutar hasta aprobación explícita.\n

## Catálogo mundial — automatización y pruebas de conectores (2026-12-25)

- [x] Añadir descubrimiento de items CELLAR desde ELI mediante SPARQL y modelo WEMI oficial.
- [x] Añadir extracción conservadora de fichas Bundesbank BBK3/BBK3a como candidatos de billete.
- [x] Ampliar parser Formex a etiquetas embebidas en `HT TYPE="BOLD"`, sin autoclasificar contenido ambiguo.
- [ ] Ejecutar tests locales/CI sobre el HEAD actual y resolver cualquier fallo.
- [ ] Resolver en vivo los Items CELLAR de España y Mónaco; descargar XML/Formex originales y añadir fixtures permitidos.
- [ ] Ejecutar el extractor Bundesbank contra HTML real y contrastar las ocho denominaciones/variantes con el archivo oficial.
- [ ] Extender el piloto a catálogo oficial de billetes españoles; el Gabinete Numismático sigue siendo fuente de descubrimiento, no dataset validado.

## Modelo mundial (D-049, 2026-12-27)

- [x] Migración aditiva, pruebas sobre la copia del catálogo y documentación.
- [ ] Aplicar `20261227210000` en Supabase, regenerar `supabase/snapshot/catalog.sql` y mover `snapshotBase` en `scripts/test-postgres-schema.mjs`.
- [ ] Importador: escribir en staging y publicar en el catálogo (incluida la evidencia que la interfaz aún lee).
- [ ] Interfaz: leer `image_kind`, `image_scope` y `side` de `catalog_image`; llevar a datos la regla de mapa antiguo/nuevo del euro.
- [ ] Interfaz de ejemplares personales y fotos propias (requiere Storage; revisar D-033).
