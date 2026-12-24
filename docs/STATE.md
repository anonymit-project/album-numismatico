## Estado vigente — auditoría visual e imágenes del catálogo (2026-12-24)

**Git:** PR #7 abierta, en borrador, sin fusionar. Rama `feature/visual-album-first-pass`, HEAD `bce0e1ae56ed6bab2f88a010e2440b722d3e7eab`, base `main`. No se ha modificado `main`.

**CI:** la revisión anterior `08e7cc8` falló en typecheck porque `SearchView` no enviaba el nuevo filtro `currencyId`. Corregido en la rama. CI de la revisión actual en ejecución; no declarar validación hasta que finalice.

**Catálogo real (lectura Supabase):** 60 diseños: 44 EUR y 16 ESP, todos monedas; 245 emisiones; 68 caras de catálogo (incluidas las caras compartidas); cero billetes y cero filas en `catalog_image`. La matriz `docs/IMAGE_CURATION_MATRIX.md` enumera las 120 posiciones anverso/reverso de los 60 diseños.

**Cambios de código en PR #7:** filtros cruzados emisor/moneda; corrección de `SearchView` para el filtro `currencyId`; validación de procedencia de imágenes más estricta (autor, referencia, licencia/condiciones, atribución, fecha, URL HTTPS y asociación a cara; las imágenes ligadas a una emisión no se reutilizan como imagen genérica). Se conserva el registro de restricciones sin exigir que el material se declare libre de derechos.

**Investigación de imágenes:** fuente oficial BDE con imágenes candidatas inspeccionadas para 1, 2, 5 y 10 céntimos y algunos anversos de 1/2 euros. Commons aporta candidatos puntuales, pero algunos no coinciden con el diseño concreto y se descartan. No se ha incorporado ninguna imagen; derechos/condiciones de los candidatos oficiales requieren anotación transparente.

**Modelo:** no se ha modificado Supabase ni aplicado migración. Aunque `catalog_image` no tiene columna de tipo, `catalog_evidence` admite `subject_type='catalog_image'`; se usa `field_name='image_type'` y un valor controlado en `excerpt`. La aplicación exige evidencia verificada para mostrar la imagen y etiqueta cada tipo visualmente. No se requiere migración.

**Pendiente:** completar búsqueda por cada una de las 120 caras, clasificar cada candidato y su correspondencia exacta; añadir clasificación de imagen tras aprobación de migración; integrar el subconjunto seleccionado; validar UI responsive y CI verde. India sigue aplazada; fotos personales siguen fuera de alcance.

---

## Validación PR #7 e investigación de derechos de imagen (2026-12-24)

**PR #7:** sigue abierta, en borrador, sin fusionar y mergeable. Rama `feature/visual-album-first-pass`, HEAD `08adf505cdbc4c7f8a3314f508ab7957e4f35c20`. GitHub Actions Frontend CI #172 (run `51570950643`) terminó SUCCESS: lint, typecheck, tests, build e integración PostgreSQL. La validación CI no sustituye la revisión visual en navegador.

**Auditoría de Supabase de solo lectura:** 60 diseños: 44 monedas euro y 16 monedas de peseta; cero billetes y cero imágenes en `catalog_image`. La tabla existe, RLS está habilitado y dispone de metadatos de autor, referencia, licencia, atribución, restricciones y fecha de verificación. No se ha modificado Supabase ni aplicado migración.

**Revisión estática de PR #7:** el renderizado respeta la misma imagen para poseídas/pendientes y usa placeholder neutro cuando falta. Antes de importar activos hay que endurecer la validación: el frontend no selecciona `author` ni exige autor/titular, atribución o referencia; tampoco evalúa `restrictions` ni aclara la asociación a una emisión concreta. Detalle y plan en [IMAGE_RIGHTS_AUDIT.md](IMAGE_RIGHTS_AUDIT.md).

**Derechos:** la Comisión Europea distingue cara común y cara nacional de monedas euro; el Banco de España indica que para reproducir monedas euro se solicite autorización a la Dirección General del Tesoro. El BCE exige «SPECIMEN» y máximo 72 dpi para reproducciones digitales completas de billetes euro. FNMT reserva los derechos de los contenidos de su web. Las licencias de fotógrafos de Commons no resuelven automáticamente los derechos del diseño monetario. No se ha incorporado ninguna imagen; D-008 sigue vigente.

**Siguiente:** revisión local de PR #7 por el usuario; después, completar la matriz documental de las 120 caras del catálogo actual y corregir el filtro de admisión antes de importar cualquier imagen. India queda para el bloque posterior. Fotografías personales siguen aplazadas y no bloquean esta fase.

---

## Actualización — criterio de imagen documental D-047 (2026-12-24)

**Criterio visual aprobado:** fotografías/reproducciones documentales reales del diseño exacto, por cara. Las piezas pendientes usan la imagen de catálogo atenuada; las conseguidas usan la misma imagen a color. La fotografía personal sustituirá a la de catálogo cuando exista. No se permiten dibujos genéricos ni diseños aproximados.

**Código en PR #7:** `ItemArtwork` ya no genera SVG genéricos. `loadAlbumSnapshot` consulta `catalog_image` y solo incorpora imágenes ligadas a la cara del diseño con licencia y fecha de verificación, y una URL HTTPS directa en `storage_uri`. La interfaz muestra anverso/reverso cuando existen y un espacio neutro cuando falta una imagen válida. Se mantiene la misma imagen de catálogo para piezas poseídas y pendientes.

**Datos actuales:** `catalog_image` estaba vacío en la auditoría previa; por tanto, el cambio elimina las ilustraciones pero todavía no puede mostrar fotos hasta curar e importar las imágenes reales. No se han importado activos ni cambiado Supabase.

**Pendiente:** poblar el catálogo con imágenes exactas y derechos comprobados; después implementar prioridad de foto personal y Storage privado con RLS. No aplicar migraciones ni declarar la funcionalidad completa hasta validar el esquema y CI.
 
## Estado vigente — F1-05 en validación funcional y rediseño visual iniciado (2026-12-24)

**Git:** PR #6 fusionada en `main` (squash commit `0f88b5a3f12a01dec330a05aaf4ee5b1a342c7f9`). CI del commit de PR `93ec86238131962881e8db95170d63f0bdfa8e88`: SUCCESS.

**Criterio de colección (D-045, 2026-12-24):** una posesión por usuario/diseño visual (anverso + reverso); el año, tirada y emisión no crean fichas adicionales. El año puede conservarse solo como dato opcional del ejemplar. El catálogo y sus emisiones históricas no se modifican.

**Base de datos:** migración `20261224101324_collection_entry_visual_design_uniqueness` aplicada en Supabase. Verificado índice único propietario/diseño activo, índices D-044 eliminados, cero filas vinculadas a emisiones y cero duplicados propietario/diseño. Historial de migraciones confirmado.

**Frontend:** capa tipada Supabase, Álbum, Buscar y CRUD conectados al catálogo real. Las vistas agrupan por diseño visual y muestran denominaciones sin años ni listados de emisiones. El editor ya no permite elegir una emisión anual; el año del ejemplar sigue siendo un metadato opcional. Pruebas unitarias verifican que varios años de un mismo diseño producen una sola ficha y un solo progreso.

**CI:** Frontend CI #153, commit `93ec86238131962881e8db95170d63f0bdfa8e88`, SUCCESS: lint, typecheck, tests unitarios, build e integración PostgreSQL. La integración prueba unicidad por diseño visual y dos identidades simuladas.

**Pendiente de verificación:** revisar funcionalmente el navegador y probar aislamiento real de posesiones/preferencias con dos cuentas. F1-05 no está cerrada. La prueba PostgreSQL de CI simula roles y no sustituye los JWT/cuentas reales.

**Restricciones:** F1-04 permanece cerrada; catálogo y seed intactos. Sin producción, servicios de pago ni cambios de infraestructura.

**Siguiente:** validar el flujo en navegador y realizar prueba real de aislamiento entre dos usuarios; documentar evidencia antes del cierre de F1-05.

**Auditoría de alcance:** el esquema físico ya contempla `catalog_design.item_type` (`coin`/`banknote`), emisores genéricos y monedas ISO/históricas; no necesita una tabla exclusiva para India. La aplicación carga esos tipos, pero el catálogo real en Supabase contiene únicamente 60 diseños españoles de moneda y ningún diseño de billete. `catalog_image` no contiene imágenes. Por tanto, India y los billetes están soportados por la forma del modelo, pero aún no están presentes en el catálogo de datos.

**Rediseño iniciado en rama `feature/visual-album-first-pass`:** primera propuesta de tarjetas centradas en la pieza, ilustraciones vectoriales neutras para faltantes, hueco explícito de fotografía personal para piezas conseguidas, periodo histórico visible y orden por denominación/primer año del diseño. No se han importado imágenes, añadido países ni cambiado Supabase.

**Límite conocido:** el requisito de fotografía real para piezas conseguidas necesita carga y almacenamiento privado por usuario; D-033 lo había aplazado y esta iteración solo incorpora el espacio visual. No marcarlo como completado hasta implementar Storage/RLS y probar dos cuentas reales.

**Validación:** CI #172 SUCCESS; pendiente revisión del usuario en navegador local. F1-05 continúa abierta; PR #7 no se ha fusionado.

---

## Estado vigente — F1-05 preparada tras auditoría inicial (2026-12-23)

**Auditoría GitHub/Supabase:** `main` está en `14716c34aa01f7724dcf5b1c0ba1a6a8ba27007e`. Supabase `cjwbupbdwnekngbgdfok` está operativo. El catálogo contiene 2 monedas, 28 fuentes, 68 caras, 60 diseños, 245 emisiones y 2.007 evidencias; los diseños se reparten entre España/euro (44) y España/peseta (16). `user_collection_entry` y `user_preferences` están vacías, con RLS y políticas owner-only activas. La aplicación conserva las vistas vacías de Álbum y Buscar.

**Preparación F1-05:** alcance, modelo de interacción, secuencia técnica, riesgos y criterios de aceptación registrados en `docs/F1-05_IMPLEMENTATION.md`. Riesgo detectado: `user_collection_entry` no tiene restricción única para evitar posesiones duplicadas por usuario/diseño/emisión; resolver antes del CRUD. No se ha modificado esquema, catálogo ni frontend en esta auditoría.

**Siguiente:** implementar F1-05 empezando por la unicidad lógica de posesiones y la capa de datos tipada. F1-04 permanece cerrada.

---

## Estado vigente — F1-04 cerrada: catálogo español de euro completo y validado (2026-12-23; D-043)

**F1-03 cerrada documentalmente (D-041).** Google OAuth, persistencia de sesión, protección de rutas y aislamiento RLS están implementados y probados con dos cuentas reales. Las operaciones de posesiones/preferencias se comprobarán en F1-05.

**F1-04 cerrada documentalmente (D-043).** El seed reproducible mantiene el lote de peseta y el catálogo de euro separado como EUR:
- 8 denominaciones ordinarias y 15 combinaciones de diseño nacional/cara común.
- 200 emisiones ordinarias por fecha de cuño, 2001–2025 (8 denominaciones × 25 años).
- 29 emisiones conmemorativas españolas de 2 €, 2005–2026: 17 UNESCO, 5 conjuntas europeas y 7 diseños nacionales restantes. Incluye Poblet y artículo 49 en 2026.
- Se documentan valores faciales, diámetros, composiciones, años, diseños, fuentes y evidencias. No se importan imágenes ni monedas de colección.

**Recuentos Supabase tras ejecutar y repetir el seed:** 2 monedas (ESP/EUR), 28 fuentes, 68 caras, 60 diseños, 245 emisiones y 2.007 evidencias. Cero duplicados diseño/año, cero evidencias sin fuente, cero sujetos huérfanos y todas las emisiones tienen evidencia. Las tiradas redondeadas de FNMT quedan en notas y mintage NULL; para las dos emisiones de 2026 se registra el volumen publicado de 1.500.000 cada una.

**CI:** GitHub Actions Frontend CI #115 (51373713387), commit c7c2320c6dcbda55e01d5962665c1c0a6e6ea0c7, resultado SUCCESS. Pasaron instalación, lint, typecheck, tests, build e integración PostgreSQL.

**Siguiente:** F1-05 — álbum, búsqueda y gestión manual de posesiones. F1-04 no requiere más trabajo para el alcance aprobado.
---

## Estado anterior — F1-01 completado (2026-12-06; D-038)

**Avance:** scaffold React + TypeScript + Vite creado directamente en `main`. Se han añadido estructura por vistas/componentes, navegación V1, estilos responsive móvil primero, lint, typecheck, Vitest, workflow de GitHub Actions y estructura PWA mínima (manifest + icono, sin service worker). El prototipo HTML original se conserva en `prototype/index.html`.

**Separación de datos:** las vistas nuevas son estados vacíos; no incluyen monedas, países, contadores ni marcadores ficticios. El prototipo legado sigue conteniendo datos demostrativos y se identifica expresamente como referencia UX, no como catálogo ni producto.

**Toolchain fijada:** Node.js 26.13.1 LTS; React/React DOM 19.3.1; Vite 8.4.1; @vitejs/plugin-react 6.3.1; TypeScript 6.0.3; Vitest 5.1.2; ESLint 10.16.0; typescript-eslint 8.74.0. Node mínimo declarado: 22.12.0. D-037 registra las decisiones y compatibilidades.

**Reproducibilidad:** `package-lock.json` (lockfileVersion 3) generado y versionado; GitHub Actions instala con `npm ci --no-audit --no-fund`. La instalación limpia no alteró el lockfile.

**Pruebas verificadas:** GitHub Actions `Frontend CI` #25 (`47627118850`), commit `f48601ef1f9ff340b8faab99d1a26ed79ffa98bf`, `success`. Ejecutó instalación con `npm ci` y el job completo de lint, typecheck, tests y build; se usó Node.js 26.13.1. En local, `npm ci` y `npm run check` también terminaron correctamente (2/2 tests; build Vite 8.4.1). No se han ejecutado pruebas físicas Android/escritorio.

**Cierre:** se cumplen los criterios de salida de F1-01; queda cerrado formalmente. El scaffold no incorpora credenciales ni backend real.

**Límites respetados:** sin credenciales, backend, autenticación, proyectos cloud, facturación, despliegues ni servicios externos. No se ha modificado el modelo conceptual ni ampliado V1.

**Git:** commit funcional `f48601ef1f9ff340b8faab99d1a26ed79ffa98bf` publicado directamente en `main`, sin ramas ni PR. La CI #24 (`63a2310e54a7b814b231ad9e868547e1d462af0a`) se conserva como evidencia previa al lockfile; #25 valida el cambio reproducible.

**Siguiente paso único:** iniciar F1-02 — esquema físico PostgreSQL reproducible, respetando DATA_MODEL.md y VALIDATION_RULES.md sin ampliar el modelo conceptual.

---

## Estado vigente — Fase 1 iniciada (2026-12-04; D-036)

**Resultado:** el usuario autorizó expresamente el inicio de Fase 1/MVP. Fase 0 permanece cerrada formalmente (D-035), y la cadena documental PR #1–#5 está consolidada en `main`.

**Integración Git:**
- PR #1 → merge commit `2c80450a12e995f6fe6da504df87d2df33f72b02`.
- PR #2 → merge commit `777f98b20e28e2ff637ec794c62d5ca9ca25de58`.
- PR #3 → merge commit `4cc4cd2b8548fb64f3219958d10812f1441f22e7`.
- Contenido de PR #4 → PR #5, squash commit `cd6b3557883ba4596ddcca8e6fd0a9b51acd1be4`; PR #4 cerrada como sustituida y PR #5 fusionada.

**Fase 1 — primer incremento:** F1-00 preparación técnica y autorización completado. Plan de implementación en `docs/IMPLEMENTATION_PLAN.md`. Siguiente tarea: F1-01, scaffold frontend React + TypeScript + Vite con lint, chequeo de tipos, tests y CI. No se han creado proyectos cloud, cuentas, credenciales ni despliegues.

**Arquitectura de partida recomendada:** React + TypeScript + Vite; Cloudflare Pages para recursos estáticos; Supabase PostgreSQL/Auth/Storage; D3-geo + Natural Earth local para el globo. Verificación inicial de planes/límites y fuentes oficiales en `docs/IMPLEMENTATION_PLAN.md`. Versiones y condiciones deben revalidarse al implementar.

**Bloqueo localizado:** la elección Google OAuth frente a enlace mágico debe resolverse antes de F1-03 (autenticación). No bloquea F1-01 ni F1-02.

**Límites:** se mantiene el presupuesto objetivo 0 €. No contratar planes, activar facturación, crear proyectos cloud ni desplegar a producción sin guía y acción expresa del usuario. No ampliar el modelo conceptual ni incorporar imágenes sin derechos compatibles.

**Siguiente paso único:** ejecutar F1-01 en `main`, dejando un scaffold compilable y verificable, sin backend real ni credenciales.
---

## Registro previo — F0-08 auditado; cierre propuesto (2026-12-02; D-034)

**Resultado:** F0-01 a F0-08 completados documentalmente. P64–P72 aprobadas expresamente y registradas en D-034. La auditoría final no identifica bloqueos conceptuales que obliguen a reabrir Fase 0. Se recomienda su cierre, pero **Fase 0 no se declara cerrada todavía**: falta autorización expresa e independiente para el cierre.

**Alcance V1:** prevalece D-033. Aplicación privada y sincronizada, catálogo mundial progresivo, semilla inicial de seis contextos, álbum, búsqueda básica, gestión manual de posesiones, progreso sobre catálogo conocido, ajustes y globo mundi simplificado. No se amplía el modelo de datos. Importación masiva, FX/valoración manual, escáner, wishlist, intercambio, funciones sociales, gamificación y cartografía avanzada siguen aplazados/fuera de V1.

**Globo:** solución objetivo aprobada documentalmente: proyección ortográfica con D3-geo y geometrías Natural Earth, renderizada en SVG/Canvas; interacción básica y marcadores solo para emisores/contextos con localización defendible. No requiere motor 3D ni servicios geográficos externos. La vista no debe bloquear el álbum.

**Viabilidad:** desarrollo por una persona con objetivo de 0 € considerado viable para un MVP acotado, sin garantía de coste cero, disponibilidad ni mantenimiento a escala. Supabase Free + Cloudflare Pages Free siguen siendo candidatos, no servicios contratados ni validados en producción. La posible pausa de Supabase se acepta como riesgo; keep-alive no garantizado.

**Condiciones antes de iniciar Fase 1:** (1) autorización expresa de cierre de Fase 0; (2) autorización separada para integrar/consolidar documentación y ramas/PR pendientes; (3) autorización separada para iniciar Fase 1. Antes de implementar autenticación deberá resolverse Google OAuth frente a enlace mágico. El desarrollo deberá concretar un conjunto pequeño y curado de registros de los seis contextos, con procedencia por afirmación y sin imágenes de derechos dudosos.

**Condiciones previas a producción:** revisión jurídica RGPD/LOPDGDD y de proveedores; región y encargados; textos informativos y retención; pruebas de RLS/Storage y aislamiento entre usuarios; autenticación/recuperación; exportación/eliminación; backups cifrados independientes en dos ubicaciones y restauración probada; seguridad, incidentes, cuotas, costes, derechos de contenido y pruebas Android/escritorio.

**Modelo y validación:** no se modifica DATA_MODEL.md ni VALIDATION_RULES.md por F0-08. La auditoría no constituye validación técnica, auditoría de seguridad ni dictamen jurídico. No se han ejecutado pruebas de producto, restauración, RLS o UX física.

**Git:** rama de trabajo research/source-automation-2026-11; base research/catalog-coverage-2026-11. Hay cuatro PR abiertas en borrador (#1–#4), encadenadas sobre ramas de documentación/investigación. No se ha fusionado, cerrado, retargeteado ni modificado ninguna PR; main permanece intacta. La integración se realizará solo tras autorización independiente y revisión de dependencias.

**No realizado:** no se ha programado MVP, creado cuentas/proyectos, contratado servicios, desplegado, importado/descargado datasets ni imágenes, implementado keep-alive, ni modificado el modelo. No se ha autorizado iniciar Fase 1.

**Siguiente paso único:** solicitar autorización expresa para cerrar Fase 0. No integrar PR ni iniciar Fase 1 en la misma autorización.

---

## Estado vigente — F0-07 aprobado documentalmente (2026-12-02; D-033)

**Resultado:** P55–P63 aprobadas. V1 queda definida como aplicación privada y sincronizada para consultar el catálogo progresivo y gestionar posesiones manualmente. Navegación: Inicio, Álbum, Mapamundi, Buscar y Ajustes. Por modificación expresa del usuario, el **globo mundi se conserva en V1** con alcance inicial sencillo (exploración de emisores/contextos y cobertura/progreso básico); mapa plano y cartografía avanzada se aplazan.

**V1 imprescindible:** catálogo progresivo navegable; búsqueda básica; álbum en cuadrícula/lista; filtros persistentes; alta/edición/eliminación manual de posesiones; cantidades, año/emisión cuando corresponda, conservación opcional y notas; progreso por piezas distintas y denominadores conocidos; tema claro/oscuro; Android/escritorio; autenticación restringida, privacidad/RLS/Storage, exportación/eliminación y backups/restauración conforme a D-029.

**Aplazado/fuera:** importación masiva; valoración manual y FX en interfaz; fotografías propias, adquisición y ubicación; mapa plano/avanzado; offline; idiomas adicionales; escáner; wishlist/intercambio; compartición, contribuciones y funciones sociales; gamificación y valor de mercado automático.

**Modelo:** no se modifica DATA_MODEL.md, VALIDATION_RULES.md ni el modelo conceptual. El progreso cuenta diseños/piezas distintas, no ejemplares, y nunca se extrapola a un catálogo mundial supuestamente completo.

**UX existente:** index.html contempla breakpoints responsive, pero no se han realizado pruebas en Android físico ni matriz de navegadores. La demo tiene datos ficticios, errores en algunos contadores/filtros y carece de persistencia, autenticación, sincronización y operaciones completas. No se considera UX validada para producción.

**Límites:** F0-07 cerrado solo documentalmente. No se ha programado, desplegado, creado cuentas, contratado servicios, importado contenido ni modificado el modelo. Fase 0 sigue abierta y V1 bloqueada.

**Siguiente tarea única:** F0-08 — auditoría final y propuesta de cierre de Fase 0. No iniciar MVP hasta aprobación expresa del cierre.

---

## Estado vigente — F0-06 aprobado documentalmente (2026-12-02; D-032)

**Resultado:** P49–P54 aprobadas. Supabase Free + Cloudflare Pages Free se mantienen como arquitectura candidata; Frankfurter es candidato FX principal y BCE alternativa según cobertura; Google OAuth queda condicionado a que todos los usuarios dispongan de cuenta Google. Se mantienen backups propios cifrados en dos ubicaciones y se descartan proveedores adicionales no justificados en V1.

**Supabase:** se documenta un keep-alive futuro mediante GitHub Actions y una consulta real, inocua y de solo lectura a la base de datos por HTTPS/PostgREST, usando credenciales publicables/anon bajo RLS. Nunca service_role ni exposición de datos privados. No garantiza evitar la pausa; falta verificar rama predeterminada/cron y diseñar la implementación segura. Si no es viable, aceptar la pausa y documentar reactivación.

**Evolución:** proveedores, planes y mecanismos son revisables. Antes de producción y tras cambios materiales se revalidarán cuotas, precios, licencias, condiciones, privacidad y portabilidad. El objetivo 0 € no garantiza coste futuro cero.

**Límites:** F0-06 cerrado solo documentalmente. No se han creado cuentas, credenciales ni proyectos; no hay servicios contratados ni keep-alive implementado; no se han modificado esquemas ni iniciado V1. Fase 0 sigue abierta y V1 bloqueada.

**Siguiente tarea única:** F0-07 — revisar UX y congelar (o ajustar) el alcance funcional V1, partiendo del prototipo y del feedback del usuario y su amigo. No iniciar código de producto.

---

## Estado vigente — F0-05 aprobado documentalmente (2026-12-01; D-031)

**Resultado:** P38–P48 aprobadas. Se ha definido una escala orientativa de conservación, la separación entre valor facial, equivalencia nominal histórica, valoración manual y valor de mercado, y los límites de conversión a EUR. El PRD y las reglas conceptuales quedan alineados.

**Criterios esenciales:** escala común de cinco grados (1 Excelente a 5 Muy desgastado) más «Sin evaluar»; criterios observables adaptados a monedas/billetes; no equivalencia automática con escalas profesionales ni inferencia de autenticidad. Conversión FX solo con tasa identificable, fecha y fuente. Factores históricos oficiales, exactos y orientados. Sin cotización/factor fiable se conserva el facial histórico y se muestra «Sin valoración» si no hay estimación manual; nunca cero automático. Indicadores separados, sin total combinado. Valor de mercado automático fuera de V1.

**Modelo:** no se amplía DATA_MODEL.md; valoración manual privada ligada a posesión. El histórico completo de cotizaciones se aplaza; V1 contempla última tasa y fecha mediante caché, pendiente de diseño y F0-06.

**Límites:** F0-05 cerrado solo documentalmente. No hay proveedor FX aprobado, tasas verificadas para el catálogo, implementación, cambios de esquema físico, contratación ni inicio de V1. Fase 0 sigue abierta y V1 bloqueada.

**Siguiente tarea única:** F0-06 — verificar costes, cuotas gratuitas, límites, licencias y condiciones actuales de proveedores externos, incluida la fuente FX.

---

## Estado vigente — F0-03 aprobado documentalmente (2026-12-01; D-029)

**Resultado:** P22–P29 aprobadas. Requisitos registrados en D-029 y PRD alineado.

**Requisitos esenciales V1:** datos mínimos; privacidad por defecto; acceso solo a usuarios autorizados; RLS en todas las tablas privadas; Storage privado y aislado; fotografías sin EXIF/GPS y sin uso externo/entrenamiento; exportación y eliminación; backups cifrados externos en dos ubicaciones y restauración probada; procedimiento de incidentes; revisión RGPD/LOPDGDD y de proveedores antes del despliegue.

**Fuera de V1:** compartición, perfiles públicos, contribuciones, comentarios, mensajería, intercambio e identificación por foto. La compartición general de D-004 queda aplazada y requiere decisión posterior.

**Límites:** F0-03 queda cerrado solo documentalmente. No se ha implementado ni probado seguridad, RLS, Storage, autenticación, exportación, eliminación o recuperación. No se han creado cuentas/proyectos ni introducido datos reales. Fase 0 sigue abierta y V1 bloqueada.

**Siguiente tarea única:** F0-04 — definir mantenimiento del catálogo y revisión humana.

---

## Estado vigente — F0-02 aprobado documentalmente (2026-12-01; D-028)

**Resultado:** recomendación aprobada: Supabase (PostgreSQL, Auth y Storage) + Cloudflare Pages para hosting estático de la PWA, dentro de los planes gratuitos. Firebase Spark no se selecciona como alternativa principal.

**Condiciones obligatorias:** colecciones privadas mediante RLS; fotografías en almacenamiento privado; exportación periódica cifrada de PostgreSQL; copias independientes de fotografías en dos ubicaciones; y prueba de restauración. Los planes gratuitos no ofrecen backups gestionados suficientes ni garantías de disponibilidad. Los límites de almacenamiento/cuotas y la posible pausa por inactividad son riesgos aceptados provisionalmente, sujetos a F0-03 y F0-06.

**Altas de usuario:** no registrarse todavía. Cuando se autorice preparar V1/despliegue, guiaré paso a paso el alta en Supabase y Cloudflare, la selección de región europea y la comprobación de que no se activa facturación ni un plan de pago. No se han creado cuentas ni proyectos.

**Límites:** F0-02 queda cerrado documentalmente; no se ha contratado, configurado ni implementado nada. Fase 0 sigue abierta y V1 bloqueada.

**Siguiente tarea única:** F0-03 — definir privacidad, seguridad y moderación para el alcance V1.

---

## Estado vigente — F0-01 (2026-12-01; D-027)

**Alcance semilla aprobado:** seis contextos: España (peseta y euro), Andorra (euro), Cuba (CUP/CUC), Ecuador (sucre/USD), África occidental (XOF) y África central (XAF). Es un punto de partida ampliable; se mantiene la ambición de catálogo mundial progresivo de D-023. No se promete exhaustividad ni siquiera dentro de estos contextos.

**F0-01 completado documentalmente:** alcance D-027 aprobado y candidatos auditados a nivel de licencia declarada, estructura y muestras. No existe dataset maestro apto para importar todo el catálogo. Open Coin Data y Banknote Dimensions quedan como complementos condicionados a validación individual; NumisLib no se acepta para reutilización de datos por trazabilidad/licencia insuficiente. Wikidata y fuentes institucionales quedan como apoyos, con D-008 plenamente vigente. No se descargó ni importó contenido, no se aprobaron imágenes ni se implementó automatización.

**Candidatos y criterio:** Wikidata CC0 como fuente auxiliar para entidades/códigos/relaciones, no catálogo numismático único; fuentes institucionales primarias para contraste; Open Coin Data y Banknote Dimensions quedan como complementos condicionados a validación individual; NumisLib no se acepta para reutilización de datos por trazabilidad/licencia insuficiente; Numista continúa excluida conforme a D-008. Ninguna licencia de repositorio se presume extensible a fotografías o diseños monetarios.

**Siguiente tarea única:** F0-02 — comparar hasta dos alternativas serias de backend, hosting y almacenamiento. No iniciar otros bloques en paralelo.

---


## Plan vigente — Fase 0 (2026-12-01; D-026)

P15–P21 aprobadas. Orden de trabajo:
1. F0-01 Catálogo semilla, alcance, fuentes y derechos.
2. F0-02 Backend, hosting y almacenamiento.
3. F0-03 Privacidad, seguridad y moderación.
4. F0-04 Mantenimiento y revisión humana.
5. F0-05 Conservación y valoración.
6. F0-06 Costes, cuotas y proveedores externos.
7. F0-07 Revisión UX y alcance V1.
8. F0-08 Auditoría final y propuesta de cierre.

CELLAR y BEAC/BCEAO siguen aparcados. V1 no requiere catálogo mundial completo; identificación por foto y funciones sociales quedan fuera de V1. La comparación de infraestructura se limitará a dos alternativas. Se podrán aplazar tareas no esenciales con justificación, pero Fase 0 no se cerrará con riesgos críticos pendientes.

**Siguiente tarea única:** F0-01 — definir el alcance del catálogo semilla y auditar documentalmente los candidatos de datos/derechos. No descargar ni importar datasets o imágenes.

**Forma de trabajo acordada:** respuestas breves, una pregunta sencilla cada vez y recomendación por defecto. El asistente gestiona la planificación y solo eleva al usuario las decisiones que realmente requieren su criterio.

# Estado del proyecto

**Fase:** 0 — descubrimiento, sin código de producto.
**Criterio de reutilización:** solo fuentes con derechos de uso claros y compatibles; no se solicitarán permisos particulares.
**Actualizado:** 2026-12-01
**Rama de trabajo:** `research/source-automation-2026-11`
**Rama base:** `research/catalog-coverage-2026-11`
**Pull request #1:** [abierto y en borrador](https://github.com/anonymit-project/album-numismatico/pull/1), sin fusionar ni modificar.
**Pull request #2:** [abierto y en borrador](https://github.com/anonymit-project/album-numismatico/pull/2), dirigido a la rama de documentación de la PR #1.

## Estado vigente — estrategia operativa aprobada (27/11/2026)

**Objetivo activo:** aplicar la estrategia operativa D-024 para construir progresivamente un catálogo numismático mundial propio. P1–P9 de D-024 y P10–P14 están aprobadas y desarrolladas en `docs/CATALOG_OPERATIONS.md`. D-023 establece la dirección estratégica y D-024 concreta su operación conceptual; ninguna autoriza ingesta, implementación física ni MVP.

### Criterios aprobados
- P10–P14 (2026-11-30): criterios verificables para `reviewed`/`high_coverage`, registro documental del alcance y lagunas, correspondencia de los siete niveles con el modelo sin entidades redundantes, y plantilla/frecuencia orientativa de auditoría.
- Ambición mundial progresiva: emisores actuales e históricos, monedas, billetes, familias/series, diseños, piezas y emisiones.
- El catálogo será propio y consolidado; ninguna fuente externa tendrá autoridad única ni podrá sobrescribir automáticamente datos verificados.
- Toda incorporación externa pasará por staging conceptual: normalización, deduplicación, procedencia, evaluación de conflictos y revisión antes de consolidarse.
- Cobertura de metadatos independiente de cobertura de imágenes. Se permiten fichas sin fotografía y placeholders; D-008 sigue plenamente vigente.
- No se exige completar el catálogo mundial antes del MVP ni se promete exhaustividad absoluta.

### Límites y continuidad
- Fase 0 sigue abierta; no iniciar SQL, arquitectura física, importadores ni código de producto.
- La investigación operativa CELLAR permanece aparcada salvo petición expresa.
- No repetir la evaluación general de datasets modernos ya documentada. La posible incorporación de candidatos requiere auditoría de muestras, procedencia y derechos.
- Rama activa de esta iteración: `research/source-automation-2026-11`. No modificar ni fusionar `main` sin autorización expresa.

### Siguiente tarea
D-024 y su concreción operativa P10–P14 están documentadas. La planificación de los bloques restantes quedó aprobada en D-026; el siguiente trabajo es F0-01, según el plan vigente al inicio de este documento. No implementar ingesta ni iniciar el MVP.

## Objetivo de la iteración

Completar la prueba de cobertura numismática para España, Andorra, Cuba, Ecuador y monedas XOF/XAF; evaluar imágenes y datasets bajo D-008; documentar sin iniciar el MVP.

## Hecho

- Leídos `AGENTS.md`, `docs/STATE.md`, `docs/PRD.md`, `docs/DECISIONS.md`, `docs/DATA_MODEL.md`, `docs/BACKLOG.md`, `docs/MOCKUPS.md` y `docs/CATALOG_SOURCES.md`.
- Verificado el repositorio: `main` y `docs/phase-0-project-context` existen. La rama documental está 22 commits por delante de `main` y 0 por detrás (la cifra de 16 commits del STATE anterior estaba desactualizada). `main` no se ha modificado.
- Localizada la PR #1 sobre la rama documental; permanece abierta y en borrador según el estado documentado y la búsqueda de PR.
- Creada la rama `research/catalog-coverage-2026-11` desde `docs/phase-0-project-context`.
- Probados ejemplos concretos de pesetas, euros regulares y conmemorativos, billetes españoles, Andorra, Cuba CUP/CUC, Ecuador sucre/USD y emisiones CFA XOF/XAF.
- Identificadas como fuentes institucionales útiles BCE/Comisión/DOUE, AFA, Banco de España, Museo Numismático/BCE Ecuador, BCEAO y BEAC.
- Verificados ejemplos de imágenes Commons con declaraciones CC0, CC BY-SA y dominio público, pero no aprobada ninguna incorporación: la licencia fotográfica no elimina las reglas de reproducción del diseño monetario.
- Precisadas las restricciones de reproducción de billetes euro, pesetas, monedas euro y las disposiciones cubanas sobre usos publicitarios.
- Identificados Nomisma, Syllogeum y CANOA como corpus reales de moneda principalmente antigua, sin cobertura suficiente del catálogo moderno. NumisLib anuncia una base de países/monedas, pero su licencia de base no quedó verificada.
- Actualizado `docs/CATALOG_SOURCES.md` con matriz de cobertura, ejemplos, resultados de derechos, datasets y enlaces.

## Resultado de la prueba

- **Cobertura de metadatos:** razonable para euro y CFA a través de autoridades emisoras; dispersa pero útil para peseta y sucre ecuatoriano; débil para Cuba CUP/CUC.
- **Imágenes reutilizables:** no se ha aprobado ninguna imagen de terceros para el catálogo. Las páginas institucionales son referencias; Commons exige análisis doble de licencia de fotografía y derechos/reglas del diseño monetario.
- **Dataset maestro:** no localizado. Los corpus abiertos encontrados se centran en moneda antigua. Numista continúa excluida.
- **Modelo:** XOF y XAF deben seguir siendo monedas diferentes, asociadas a sus autoridades monetarias supranacionales y a sus respectivos estados usuarios. Ecuador requiere distinguir USD usado de la moneda fraccionaria nacional acuñada por el BCE.

## Decisiones consolidadas

No se ha añadido ninguna decisión de producto. D-001 a D-008 siguen vigentes. Se aplica D-008 sin excepciones: no contactar con titulares, no reutilizar imágenes con licencia o derechos ambiguos y usar placeholders cuando no haya un recurso claramente compatible.

## Bloqueos y pendientes

1. No hay dataset abierto verificado que cubra de forma suficiente monedas y billetes modernos del alcance.
2. Cuba necesita una fuente primaria/estructurada mejor para el catálogo CUP/CUC; las referencias secundarias no son base de ingesta.
3. Las imágenes oficiales de Andorra, Ecuador, BEAC y BCEAO no muestran una licencia abierta general en los recursos revisados.
4. Las imágenes de pesetas y monedas euro encontradas en Commons no se aprueban automáticamente; la compatibilidad de la reproducción concreta debe quedar acreditada antes de incorporarlas.
5. Las imágenes oficiales de billetes euro solo son candidatas si se usan tal como permite el BCE, con «SPECIMEN» y los límites técnicos.
6. Continúan pendientes las validaciones de modelo, mapa, conservación, valoración histórica, backend/hosting, privacidad de identificación por foto, mockups y aprobación de cierre de Fase 0.

## Siguiente paso exacto (histórico; sustituido el 27/11/2026)

La continuación operativa de CELLAR quedó aparcada por la reorientación posterior. No ejecutar este paso salvo petición expresa. El siguiente paso vigente figura en «Estado vigente — estrategia de catálogo mundial» al inicio de este documento.

### Plan histórico de CELLAR (no vigente)

Probar CELLAR con un segundo aviso de moneda euro de otra clase (preferiblemente una nueva cara nacional regular, además de la conmemorativa de 2 € ya validada). Después, definir y probar un mapeo pequeño Formex/XML → staging con tests, sin conectarlo todavía al catálogo de producto. Para BEAC/BCEAO, preparar una extracción controlada de texto desde el manifiesto de páginas, con detección de cambios y revisión humana. Cuba permanece sin ingesta automatizada ni imágenes. No iniciar el MVP.

## Reglas para retomar

Leer, en este orden: `AGENTS.md`, este archivo, `docs/PRD.md`, `docs/DECISIONS.md`, `docs/DATA_MODEL.md`, `docs/BACKLOG.md` y `docs/CATALOG_SOURCES.md`. El repositorio es la fuente de verdad; si el chat contradice estos documentos, identificar la discrepancia y actualizar la documentación con el usuario.


## Iteración de automatización y fuentes estructuradas (25/11/2026)

**Rama:** `research/source-automation-2026-11`, creada desde `research/catalog-coverage-2026-11`.

### Hecho
- Releída la documentación de Fase 0 y comprobado el estado de PR #1 y PR #2 (abiertos, draft, sin fusionar). PR #3 también sigue abierto y draft, pero es una rama documental paralela basada en PR #2.
- Verificada la infraestructura de EUR-Lex/CELLAR: servicio SOAP/XML con registro, REST, SPARQL, RSS/Atom y documentos Formex. Revisada la guía oficial de desarrolladores que explica la jerarquía WEMI, el endpoint SPARQL, la obtención del identificador de fichero en Item y la descarga mediante negociación HTTP. Identificados ejemplos 2026 de avisos del DOUE para conmemorativas de 2 € y cambio de caras nacionales regulares.
- Documentados campos observables en los avisos: país emisor, tema, descripción, diseñador cuando consta, tirada estimada y fecha de emisión.
- Verificada la estructura HTML de BEAC: familias actuales e históricas, enlaces a PDF y tabla documental de piezas demonetizadas; detectada prohibición expresa de reproducción en una brochure oficial.
- Verificada la estructura HTML de BCEAO: billetes vigentes, retirados, anteriores a BCEAO y monedas; las páginas históricas están organizadas por los ocho estados miembros. La página de monedas ofrece datos técnicos de al menos las piezas de 200 y 500 FCFA.
- Localizados textos normativos primarios cubanos sobre emisión y reproducción de dinero; la Resolución 357/1994 describe la emisión inicial de CUC, pero la copia localizada está alojada fuera de un dominio institucional. No se encontró catálogo abierto ni API.
- Actualizado `docs/CATALOG_SOURCES.md` con métodos de extracción, límites, URLs y condiciones de reutilización.

### Resultado
- **Euro:** automatización viable a nivel de detección y recuperación de metadatos/documentos mediante CELLAR/EUR-Lex; aún falta probar la consulta filtrada exacta.
- **BEAC/BCEAO:** extracción de metadatos por lotes factible desde páginas concretas; no hay API/feed de emisiones identificado. Revisión humana obligatoria.
- **Cuba:** sigue siendo la mayor laguna; solo se puede avanzar con documentación jurídica y curación manual limitada.
- **Imágenes:** no se aprueba ninguna imagen nueva. Las imágenes monetarias quedan fuera de la ingesta por defecto.

### Pendiente y bloqueos
1. Se ha preparado una consulta SPARQL con un ELI real y confirmado el contenido del aviso desde el índice web, pero no se ha podido ejecutar el endpoint ni descargar Formex desde este entorno; no considerar validada la automatización de extremo a extremo.
2. No se ha probado un parser en BEAC/BCEAO ni se ha auditado exhaustivamente cada PDF; la extracción propuesta es documental, no código ejecutado.
3. La Resolución 357/1994 del CUC se ha localizado en una copia secundaria; falta una copia oficial accesible. No tratarla como fuente de importación.
4. No se ha encontrado licencia abierta general para imágenes de BEAC/BCEAO/Cuba.
5. No hay un dataset moderno maestro de monedas y billetes.

### Siguiente paso exacto
Ejecutar una prueba de concepto de CELLAR: consulta SPARQL de avisos de monedas euro, recuperación del recurso Item y descarga Formex/XML por negociación HTTP; contrastar el resultado con una alerta RSS personalizada. Validar el mapeo de campos antes de plantear un importador. En paralelo, definir el manifiesto versionado de páginas BEAC/BCEAO (sin descargar imágenes). Mantener Cuba en estado manual/documental. No iniciar el MVP.


## Prueba de concepto CELLAR (25/11/2026)

- Recuperado desde el índice web oficial el texto de C/2026/406 (Lituania), confirmando los campos numismáticos del aviso: país emisor, tema, descripción, diseñador, tirada estimada y fecha de emisión.
- Revisada la documentación oficial de CELLAR Knowledge Graph y RSS/Atom; se preparó una consulta SPARQL concreta contra el ELI de C/2026/406 para extraer Work/Expression/Manifestation/Item.
- **No se pudo ejecutar la consulta ni descargar el Formex desde el entorno del agente.** Las pruebas directas fallaron por restricciones de red/DNS de esta sesión, no por un fallo demostrado de CELLAR.
- No se había configurado una alerta EUR-Lex ni ejecutado un parser. La prueba documental inicial no validaba todavía la cadena técnica.

### Resultado actualizado tras la ejecución manual del usuario
- El usuario ejecutó la consulta SPARQL en el editor oficial de CELLAR y obtuvo **seis resultados**: tres manifestaciones para español (`SPA`) y tres para lituano (`LIT`), en formatos `pdfa2a`, `fmx4` y `xhtml`.
- Se recuperó en navegador el Item XHTML español y se visualizó el aviso completo.
- Se descargó el Item Formex español como ZIP, con tres XML y un TIFF. Se examinó el XML principal español y se confirmó que contiene el texto del aviso, la referencia a la imagen y los campos numismáticos.
- Se examinó el XML principal lituano proporcionado por el usuario. Conserva una estructura Formex equivalente y permite identificar los mismos datos numismáticos en lituano.
- Campos contrastados en ambas expresiones: emisor (Lituania), tema (Lituania Menor), diseñador (Rolandas Rimkūnas), autor del escudo (Arvydas Každailis), tirada estimada (500.000) y fecha de emisión (cuarto trimestre de 2025).
- La consulta, los URIs, los recursos recuperados, el contenido XML y los límites están documentados en [`docs/CELLAR_POC.md`](CELLAR_POC.md).

### Conclusión
**Prueba manual positiva de extremo a extremo para un aviso concreto y dos idiomas.** Queda demostrado el acceso SPARQL, la localización WEMI, la recuperación de XHTML/Formex y la lectura de los campos numismáticos. No equivale a automatización desatendida, parser probado, cobertura general ni autorización para reutilizar las imágenes.

### Pendiente
1. Validar un segundo aviso de otra clase (preferiblemente una nueva cara nacional regular) para comprobar variación documental.
2. Implementar y probar, solo como herramienta de investigación y no como código de producto, un mapeo Formex/XML a un esquema de staging con tests.
3. Mantener sin cambios la política de imágenes: no incorporar el TIFF ni otros diseños monetarios sin derechos verificados.
4. Continuar las tareas de Fase 0 de modelo, fuentes, licencias, mapa, valoración, mockups y costes.

## Estado de PR #4

PR #4 permanece abierta, en borrador y sin fusionar. Los cambios de esta iteración se registran en la misma rama de investigación; no se modifica `main` ni se inicia el MVP.


## Segunda prueba CELLAR — Mónaco C/2026/419 (25/11/2026)

### Hecho
- Ejecutada manualmente la consulta SPARQL y localizados Work, Expressions, Manifestations e Items.
- La Expression inglesa (ENG) ofrece `pdfa2a`, `fmx4` y `xhtml`.
- Descargado el Item Formex como ZIP con 3 XML y 8 TIFF.
- Identificado el XML principal: `C_202600419EN.000101.fmx.xml`.
- Confirmado que el XML contiene datos estructurados de ocho denominaciones, emisor, fecha de emisión y diseños; para la moneda de 2 € incluye además ceca e inscripción del canto.
- Documentada la prueba y sus límites en `docs/CELLAR_POC.md`.

### Resultado
**Segunda prueba manual positiva** de recuperación y lectura de Formex para otro aviso y emisor. Junto con C/2026/406, refuerza la viabilidad de CELLAR como fuente de metadatos numismáticos. No acredita automatización general ni un parser probado.

### Límites y pendientes
- La prueba fue manual; no se ha implementado ni ejecutado automatización desatendida.
- Los 8 TIFF no se incorporan. La disponibilidad/descarga de imágenes no resuelve sus derechos de reutilización; se mantiene D-008.
- Siguiente paso técnico, cuando se autorice: diseñar una muestra de mapeo Formex → staging y sus tests. No desarrollar todavía el parser ni iniciar el MVP.


## Investigación de detección de avisos oficiales (25/11/2026)

### Hecho
- Revisada la documentación oficial de CELLAR RSS/Atom. El canal ingestion notifica eventos CREATE, UPDATE y DELETE, con filtros por fechas y clases WEMI. Las entradas aportan identificadores de evento, recurso (cellarId), raíz lógica (rootCellarId), clases, identificadores asociados y fecha.
- Confirmado que CELLAR no documenta un filtro temático numismático en ese feed; la detección requiere filtrar posteriormente los eventos mediante metadatos/títulos y, cuando proceda, SPARQL.
- Revisada la documentación oficial de RSS de EUR-Lex: permite generar feeds a partir de búsquedas guardadas. Requiere cuenta/EU Login y el límite documentado es de 50 búsquedas guardadas compartidas con alertas por correo.
- Identificadas dos variantes recurrentes de títulos de avisos de caras nacionales de monedas euro; una búsqueda temática tendría que contemplar ambas y validarse con ejemplos anteriores.
- Comparativa y recomendación documentadas en docs/CELLAR_POC.md.

### Resultado y recomendación
CELLAR RSS/Atom es el candidato principal para una futura detección técnica por su trazabilidad de eventos y recursos WEMI. EUR-Lex RSS es un contraste temático complementario, pero depende de búsquedas guardadas en una cuenta. Se recomienda un flujo híbrido, deduplicación por identificador lógico y staging con revisión humana.

### No verificado
No se ha ejecutado el endpoint RSS/Atom, comprobado su paginación en operación, creado una alerta EUR-Lex ni medido cobertura, frecuencia, cuotas o SLA. La investigación documental no equivale a una prueba operativa ni a una automatización implementada.


## Prueba operativa CELLAR RSS/Atom — 25/11/2026

- Confirmada la rama `research/source-automation-2026-11`; revisados AGENTS.md, STATE.md, DECISIONS.md, BACKLOG.md y CELLAR_POC.md.
- Intentado el acceso HTTPS al endpoint oficial de ingestion y una petición filtrada. El entorno devolvió `Temporary failure in name resolution`; también falló la resolución DNS de dominios externos de control.
- Diagnóstico: bloqueo de conectividad/DNS del entorno de ejecución, no fallo demostrado de CELLAR. No se recibieron respuestas HTTP.
- No se han verificado en operación las entradas, identificadores, filtros, paginación ni recuperación de metadatos. La estructura descrita sigue siendo documental.
- C/2026/406 (Lituania) y C/2026/419 (Mónaco) siguen confirmados como avisos numismáticos por la documentación y pruebas manuales previas; no se ha confirmado su presencia en el feed.
- Añadida a `docs/CELLAR_POC.md` la hipótesis de deduplicación por evento (`id`), recurso (`cellarId`) y documento lógico (`rootCellarId` + ELI/CELEX cuando exista), pendiente de contraste con respuestas reales.
- No se ha escrito código, configurado alertas ni incorporado datos o imágenes. D-008 y revisión humana permanecen vigentes.

### Siguiente paso exacto

Repetir la prueba operativa desde un entorno con DNS/HTTPS funcional, conservar respuestas RSS/Atom originales, validar filtros por separado, comprobar paginación y seguir eventos hasta sus metadatos WEMI. La tarea permanece abierta; no marcarla como completada.


## Preferencia de organización del trabajo (25/11/2026)

El usuario prefiere trabajar mediante muchos chats breves, cada uno centrado en una tarea sencilla y acotada, en lugar de conversaciones largas con varias tareas acumuladas. Al cerrar cada tarea, preparar un prompt de relevo autosuficiente para un chat nuevo. Mantener además el aviso proactivo cuando el contexto se aproxime a su límite. Norma detallada en `AGENTS.md`.


## Actualización de prueba operativa CELLAR RSS/Atom — 25/11/2026

Esta actualización complementa el resultado anterior de bloqueo DNS: el intento desde el entorno del agente falló por DNS, pero el usuario pudo ejecutar las peticiones desde PowerShell y validar el endpoint.

### Hecho
- Endpoint `https://publications.europa.eu/webapi/notification/ingestion`, con `Accept: application/atom+xml`, accesible desde el entorno del usuario.
- Consulta sin filtros para 19–25/11/2026: HTTP 200, XML Atom válido, página 1, 1.000 entradas y `moreEntries=true`.
- Probados `type=create`, `type=update`, `wemiClasses=DOSSIER` y la combinación `type=create&wemiClasses=ITEM`. Las primeras entradas inspeccionadas en cada caso cumplen los filtros solicitados.
- La combinación create + ITEM devolvió HTTP 200, 1.000 entradas y `moreEntries=true`.
- Los detalles, muestras y límites están documentados en `docs/CELLAR_POC.md`, sección 9.

### Conclusión
**Acceso al feed y filtros básicos validados manualmente.** Esto corrige el estado anterior de “sin respuesta HTTP” para las pruebas realizadas por el agente: el servicio sí respondió desde el entorno del usuario. No se ha validado aún la paginación, la ventana completa, valores múltiples de clases WEMI, eventos DELETE ni la detección fiable de avisos numismáticos.

### Pendiente
1. Probar paginación y comprobar continuidad, huecos y duplicados al superar 1.000 entradas.
2. Investigar la representación de `title`, `summary`, `id` y `link href`, que aparecieron como cadenas plantilla `$item.*` en la salida de PowerShell.
3. Probar valores múltiples de `wemiClasses` y eventos DELETE.
4. Seguir un evento real hasta sus metadatos WEMI y comprobar si puede relacionarse con un aviso numismático conocido.
5. Solo después, valorar un cliente de investigación con persistencia y trazabilidad; no iniciar automatización de producto.

Se mantiene Fase 0, D-008 y revisión humana. No se ha escrito código ni incorporado datos o imágenes al catálogo.


## Actualización de paginación CELLAR RSS/Atom (25/11/2026)

- Página 1 del feed ingestion, para la ventana 19–25/11/2026, descargada desde PowerShell: HTTP 200 y 1.000 entradas.
- En una prueba previa comunicada, página 2 también devolvió HTTP 200 y 1.000 entradas.
- Las tres primeras entradas de página 2 comparten timestamp con la última observada de página 1 (`2026-11-19T00:49:36.274+01:00`). Esto no prueba duplicidad; falta comparar identificadores y contenido.
- La descarga de página 1 se hizo con URL literal completa. Para PowerShell se recomienda `Invoke-WebRequest -UseBasicParsing`; no depender de variables creadas en ejecuciones anteriores.
- **Estado:** acceso a ambas páginas observado, pero continuidad, huecos y duplicados siguen sin validar. No deduplicar por timestamp.
- Evidencia y siguiente prueba en la sección 10 de `docs/CELLAR_POC.md`.

### Siguiente paso exacto

Descargar página 1 y página 2 en una sola ejecución de PowerShell, conservar las respuestas y comparar sus elementos de frontera usando los campos XML reales. Inspeccionar XML crudo si los campos de identidad aparecen como plantillas. No abordar todavía otros filtros ni automatización.


## Actualización: paginación operativa CELLAR — 25/11/2026

- P1–P5 de la ventana 19–25/11/2026 descargadas desde PowerShell: HTTP 200 y 1.000 entradas por página; al menos 5.000 entradas recuperadas.
- notifReq:moreEntries=true observado en P3, P4 y P5; no se ha localizado la página final.
- Fronteras P1/P2, P2/P3 y P3/P4: timestamp compartido, pero cero claves cellarId|updated repetidas. Recuentos de entradas con el timestamp frontera: 38/11, 4/4 y 68/5.
- P1–P3 conservaron hashes idénticos de claves ordenadas en consultas repetidas, incluida una tras unos 15 minutos. Esto no demuestra estabilidad ante inserciones ni estabilidad de P4/P5.
- cellarId|updated es una clave candidata de deduplicación, no una garantía global. No usar updated solo como cursor.
- Evidencia detallada en docs/CELLAR_POC.md, sección 11.

### Siguiente paso exacto

Continuar desde page=6 hasta la condición terminal notifReq:moreEntries. Registrar por página el número de entradas, moreEntries y límites temporales. No diseñar aún el cursor incremental ni implementar sincronizador. Después probar estabilidad de las páginas más recientes y cambios por inserciones tardías. Mantener Fase 0 y no iniciar el MVP.

## Actualización CELLAR — límite de paginación localizado provisionalmente (25/11/2026)

- El usuario inspeccionó los metadatos de la respuesta Atom de P9: el feed incluye `startDate`, `endDate`, `page` y `moreEntries`, pero no se observó un total de resultados ni enlace a última página.
- Para evitar recorrer secuencialmente todas las páginas, ejecutó una búsqueda exponencial y binaria desde PowerShell.
- El script comunicó P330 con `moreEntries=true` y P331 con `moreEntries=false`; resultado final: límite localizado provisionalmente en P331.
- No se conoce todavía el recuento de entradas de P331 ni si está vacía/parcial/completa. Tampoco se ha comparado la frontera P330→P331 ni comprobado P332.
- La búsqueda binaria presupone monotonía de `moreEntries` respecto al número de página; la salida aportada no incluye la traza de páginas intermedias. Confirmar directamente P330 y P331 antes de dar por validada la condición terminal.

### Siguiente paso exacto

En un chat nuevo, leer los documentos obligatorios y realizar una única comprobación PowerShell de P330 y P331, registrando HTTP, recuento, `page`, `moreEntries` y primer/último `updated`. Comparar la frontera si se dispone de las claves. No recorrer páginas intermedias ni implementar sincronizador/parser. Tras confirmar P331, decidir si una consulta única a P332 aporta valor para caracterizar el comportamiento posterior al final. Evidencia detallada en `docs/CELLAR_POC.md`, sección 12.


## Cierre de validación de paginación CELLAR — 26/11/2026

**Rama:** `research/source-automation-2026-11`  
**Fase:** 0 — investigación; sin código de producto.

### Objetivo de la iteración
Cerrar la comprobación directa del límite de paginación del feed CELLAR ingestion para `startDate=2026-11-19&endDate=2026-11-25`.

### Resultado confirmado por el usuario desde PowerShell

- P330: HTTP 200, página XML 330, 1.000 entradas, `moreEntries=true`; primer/último `updated`: 2026-11-24T23:28:33.843+01:00 / 2026-11-24T23:43:56.595+01:00.
- P331: HTTP 200, página XML 331, 959 entradas, `moreEntries=false`; primer/último `updated`: 2026-11-24T23:43:56.595+01:00 / 2026-11-24T23:58:29.346+01:00.
- P330→P331: cero claves repetidas en la comparación de las últimas 10 y primeras 10 claves `cellarId|updated`. El timestamp de frontera coincide, pero no las claves de esas ventanas.
- P332: HTTP 200, página XML 332, cero entradas, `moreEntries=false`.

### Conclusión
La paginación y la condición terminal quedan **validadas manualmente para esta consulta/captura**. P331 es la última página no vacía observada; P332 confirma el comportamiento posterior al final. No se afirma el total exacto de entradas porque no se registraron recuentos de todas las páginas P1–P329. La comparación de frontera es limitada a ventanas de 10; no demuestra unicidad global ni ausencia de huecos en todo el conjunto.

### No demostrado / no realizado
- Estabilidad entre capturas e inserciones tardías; comportamiento de las páginas recientes bajo nuevas notificaciones.
- Unicidad global de `cellarId|updated` o idoneidad como clave de deduplicación/cursor.
- Extracción y semántica del identificador de evento `id`, `rootCellarId`, eventos DELETE y valores múltiples de `wemiClasses`.
- Cobertura exhaustiva de avisos numismáticos.
- Cliente automatizado, parser, sincronizador o código de producto.
- No se han incorporado datos ni imágenes. D-008 permanece vigente.

### Siguiente paso exacto
Inspeccionar una entrada Atom real en bruto para identificar los campos de evento/recurso (`id`, `cellarId`, `rootCellarId`) y determinar qué representa cada uno. Mantenerlo como una prueba de observación, sin diseñar cursor incremental ni implementar código de sincronización. Antes de actuar en una nueva sesión, releer `AGENTS.md`, `docs/STATE.md`, `docs/DECISIONS.md`, `docs/BACKLOG.md`, `docs/CELLAR_POC.md` y `docs/PRD.md`.


## Inspección de identidad Atom CELLAR — 26/11/2026

### Hecho
- Desde PowerShell, el usuario recuperó la primera entrada de P331 para la ventana 19–25/11/2026 y mostró el XML Atom original (`OuterXml`). HTTP 200; `Content-Type: text/xml;charset=UTF-8`.
- La entrada es `update` y `wemiClass=EXPRESSION`; `classes/class` apunta a `cdm#expression`.
- `cellarId=cellar:36f412cf-e80d-11f1-b745-01aa75ed71a1.0004`; `rootCellarId=cellar:36f412cf-e80d-11f1-b745-01aa75ed71a1`.
- `identifiers` contiene CELEX y consolidation con sufijo `.CES`; `rootIdentifiers` contiene CELEX, consolidation y ELI sin ese sufijo.
- `atom:id` contiene literalmente `${item.cellarUri}_2026-11-24T23:43:56.595+01:00`; `title`, `summary` y `link href` también contienen plantillas `$item.*` sin resolver.

### Interpretación y límites
La muestra apoya que `cellarId` es el recurso concreto (Expression) y `rootCellarId` su raíz documental, y que `identifiers`/`rootIdentifiers` relacionan expresión y documento lógico con CELEX/consolidation/ELI. No valida la semántica completa ni la unicidad de estos campos. El identificador Atom de evento no es utilizable en esta respuesta porque conserva una plantilla literal; no adoptar `cellarId|updated` como sustituto probado. Tampoco se ha seguido aún el recurso hasta metadatos WEMI independientes.

### Siguiente paso exacto
Inspeccionar una segunda entrada de otra clase WEMI (preferiblemente ITEM o WORK) para comprobar si las plantillas sin resolver afectan también a sus campos `id`, `title`, `summary` y `link`. Mantener la prueba manual, sin parser, cliente, sincronizador ni código de producto.

La evidencia detallada queda en `docs/CELLAR_POC.md`, sección 14. Fase 0 y D-008 continúan vigentes; no se incorporan datos ni imágenes al catálogo.


## Segunda inspección de identidad Atom CELLAR — 26/11/2026

### Hecho
- Reutilizada la respuesta P331 ya descargada (ventana 19–25/11/2026; HTTP 200; 959 entradas), sin repetir la petición.
- Inspeccionada la primera entrada `ITEM` encontrada, índice 7 del array XML (base cero).
- La entrada es `type=create`, `wemiClass=ITEM`; `cellarId=cellar:ed772589-e81d-11f1-b745-01aa75ed71a1.0024.02/DOC_1` y `rootCellarId=cellar:ed772589-e81d-11f1-b745-01aa75ed71a1`.
- `atom:id`, `title`, `summary` y `link href` vuelven a contener las plantillas literales `${item.cellarUri}`, `$item.title`, `$item.entrySummary` y `$item.cellarUri`.
- La comparación con la entrada EXPRESSION de la sección 14 muestra las mismas cuatro plantillas en dos clases WEMI y dos tipos de evento distintos. Evidencia completa en la sección 15 de `docs/CELLAR_POC.md`.

### Conclusión y límites
La repetición en dos muestras refuerza que las plantillas no resueltas no son exclusivas de la entrada EXPRESSION observada. No permite generalizar a todo el feed ni establece la semántica/unicidad de los identificadores. `cellarId` y `rootCellarId` sí aparecen materializados en ambas entradas. No usar `atom:id` como ID de evento válido ni adoptar `cellarId|updated` como sustituto global probado.

### Siguiente paso exacto
Seguir uno de los `cellarId` observados hasta sus metadatos WEMI mediante CELLAR/SPARQL, en una tarea separada. No investigar todavía DELETE ni múltiples `wemiClasses`; no implementar parser, cliente, cursor ni sincronizador. Fase 0 y D-008 continúan vigentes; sin datos ni imágenes incorporados al catálogo.


## Cierre de prueba de seguimiento WEMI y planificación — 26/11/2026

### Prueba CELLAR
- Se intentó consultar las propiedades salientes del ITEM `cellar:ed772589-e81d-11f1-b745-01aa75ed71a1.0024.02/DOC_1` en el editor SPARQL oficial.
- La consulta simplificada devolvió `bindings: []`. Una consulta previa con UNION/BIND falló al compilar (Virtuoso SP031).
- Resultado: prueba **inconclusa**. No demuestra que el recurso sea inválido ni que no exista; no se obtuvieron triples con esa URI y consulta. Detalle en la sección 16 de `docs/CELLAR_POC.md`.
- No continuar investigando CELLAR en esta iteración. No implementar parser, cliente ni sincronizador.

### Previsión de producto (estimación orientativa, no compromiso)

Supuesto de planificación: una persona desarrollando con ayuda de herramientas, unas 8–10 horas efectivas por semana, decisiones del usuario en plazos cortos y sin bloqueos extraordinarios de servicios gratuitos. Las estimaciones se recalibrarán tras cerrar Fase 0 y probar el primer esqueleto técnico.

- **Mock-up navegable para revisión:** objetivo de 2–4 semanas desde ahora. Incluye flujos principales y pantallas clave, no backend ni datos reales completos.
- **V1 mínimamente funcional:** objetivo de 3–5 meses desde ahora, condicionado al cierre/aprobación de Fase 0 y a limitar el alcance al MVP descrito abajo.
- Si la dedicación semanal es menor, hay decisiones pendientes o el alcance crece hacia mapa, escáner, catálogo mundial o automatización completa, la fecha se desplaza. No presentar estas fechas como garantía.

### Alcance propuesto para V1

PWA móvil instalable; autenticación; colección privada; catálogo semilla limitado y trazable; álbum con tengo/falta y cantidades; alta/edición manual; importación CSV básica; KPIs sencillos; exportación de datos; diseño adaptable, modo oscuro, CI y pruebas esenciales. Quedan fuera de V1 el globo/mapa avanzado, escáner por foto, importación XLSX avanzada/asistente por lotes, catálogo mundial completo, contribuciones públicas, gamificación y funciones sociales.

### Siguiente paso exacto

Continuar Fase 0 por la tarea de mayor desbloqueo: cerrar el modelo de datos con los casos límite ya definidos y resolver decisiones mínimas de UX/alcance del MVP. Preparar mock-up navegable tras acordar esos flujos. No iniciar código de producto hasta aprobación expresa del cierre de Fase 0.


## 17. Decisión de prototipado y siguiente iteración — 26/11/2026

- El usuario ha aprobado que la siguiente tarea sea construir un **prototipo interactivo responsive**, móvil primero y también usable en ordenador, para validar la viabilidad de la experiencia de la app.
- D-009 autoriza expresamente este prototipo antes del cierre de Fase 0, con límites estrictos: datos ficticios, sin backend, autenticación, sincronización, persistencia real, catálogo ni servicios externos. No es el MVP ni código de producto.
- El objetivo de la siguiente iteración es implementar el prototipo y dejarlo listo para revisión del usuario y su amigo en navegador Android y escritorio.
- La planificación detallada y las estimaciones de dedicación están en docs/BACKLOG.md, sección «Planificación de entregables y estimación».
- **Estimación inicial:** 29–45 horas para construir el prototipo (aprox. 4–6 jornadas de 7–8 h), más 6–10 horas para revisión y ajustes. Son rangos orientativos, sujetos a la estructura existente del repositorio y al feedback.
- La investigación CELLAR queda cerrada como inconclusa en su última prueba (sección 16 de docs/CELLAR_POC.md); no es el siguiente paso.
- Fase 0 continúa abierta. No se ha aprobado el MVP ni se ha modificado main.


## Cambio de alcance del prototipo UX — 26/11/2026

**Decisión vigente:** D-010 aclara D-009. El prototipo será una maqueta visual interactiva para validar diseño, navegación y usabilidad, no una simulación funcional extensa.

### Alcance mínimo
- Recorrido navegable: inicio → emisor → moneda → serie → álbum → ficha.
- Interacciones visibles: tengo/me falta, cantidad sencilla y progreso.
- Búsqueda, filtros y orden básicos que actualicen la vista.
- Diseño móvil primero y responsive para Android y escritorio.
- Datos ficticios, placeholders neutros y sin persistencia.

### Fuera de alcance
No construir flujos de alta/edición, importación/carga simulada, formularios administrativos completos, validación de ficheros, lógica de negocio exhaustiva, backend ni arquitectura de producción. Esos elementos solo se añadirán si una necesidad concreta de validación UX lo justifica.

### Enfoque y estimación revisados
Se prioriza el camino más rápido para obtener una demo navegable, sin imponer framework ni estructura de producción. Estimación preliminar revisada: **4–8 horas de construcción** y **2–3 horas de revisión/correcciones**, pendiente de confirmar al implementar el primer corte visual. La estimación anterior de 29–45 h queda sustituida para este alcance reducido; no se ha cambiado la estimación de un MVP futuro.

### Siguiente paso exacto
Crear el primer corte navegable con diseño responsive y datos ficticios, limitado al recorrido principal y las interacciones descritas. Probarlo realmente en navegador Android y escritorio; si el entorno no permite alguna prueba, documentar la limitación y solicitar la comprobación al usuario. No continuar CELLAR ni ampliar funcionalidades sin autorización.


## Prototipo visual responsive — 26/11/2026

### Alcance y decisiones aplicadas
- Se inicia el prototipo visual interactivo conforme a D-009 y D-010; la Fase 0 permanece abierta y esto no autoriza el MVP.
- Inspección de la rama: existe README y documentación de proyecto, pero no se encontraron `package.json`, `index.html` ni estructura frontend en las rutas habituales. Se elige un único `index.html` autocontenido, sin framework, dependencias ni compilación.
- Se crea `index.html` con navegación Inicio → Emisores → Moneda → Serie → Álbum → Ficha; pantallas de progreso; datos de demostración; placeholders geométricos neutros; posesión/cantidad; búsqueda, filtros y ordenación.
- Diseño responsive con navegación lateral en escritorio y barra inferior en pantallas estrechas. Los cambios son solo memoria de la pestaña/sesión; no hay backend ni persistencia.
- No se modifica el modelo de datos ni se incorporan imágenes, textos o datos numismáticos de terceros. No se añade una decisión de producto nueva; D-010 es suficiente.

### Verificación
- Confirmada por GitHub la creación y posterior ajuste de `index.html` en `research/source-automation-2026-11`.
- No se ha ejecutado el prototipo en un navegador real ni probado Android/escritorio desde este entorno. Tampoco se ha configurado hosting público. La revisión visual/táctil queda pendiente del usuario.
- La muestra contiene ocho piezas ficticias; cantidades y progreso se recalculan al interactuar. No representa catálogo ni reglas numismáticas reales.

### Próximo paso exacto
- Abrir la maqueta en escritorio y Android mediante un servidor estático o una vista previa publicada; revisar navegación, legibilidad, filtros y cambios de posesión/cantidad. Registrar feedback antes de modificar el diseño.
- Para facilitar una URL pública estable, decidir/configurar el hosting estático (por ejemplo, GitHub Pages) en una tarea posterior; no asumir que está habilitado.

### Límites
- El fichero es un prototipo desechable, no arquitectura ni código base del MVP.
- CELLAR continúa aparcado. No reanudar parser, sincronizador ni pruebas de feed en esta iteración.


## Ampliación del prototipo: mapamundi y billetes — 26/11/2026

- Solicitud del usuario: añadir una vista de mapamundi con los países seleccionados y ampliar la muestra para incluir billetes.
- Se amplía el prototipo con una vista de mapa esquemática que destaca España, Francia, Italia y Madagascar. Madagascar se incorpora como emisor de demostración para separar visualmente los marcadores europeos; sus datos son ficticios.
- Se añade un recorrido de serie «Billetes», con placeholders rectangulares y ejemplos de denominaciones en euros; para Madagascar, ejemplos de ariary. Se mantiene la interacción de posesión y cantidad.
- El mapa es una ilustración esquemática, no un mapa geográfico preciso ni un globo 3D; no calcula aún progreso por país. No usa teselas ni recursos cartográficos externos.
- La ampliación sigue siendo UX desechable: sin persistencia, backend ni imágenes monetarias reales.

### Verificación y límites
- Cambios registrados en la rama de investigación y revisados por contenido/estructura del HTML.
- No se ha ejecutado en navegador ni validado visualmente en Android/escritorio. La forma, precisión geográfica y usabilidad del mapa deben revisarse en la siguiente prueba manual.
- El mapa no sustituye la futura decisión de cartografía D3-geo/Natural Earth ni resuelve estados históricos, territorios o uniones monetarias.

### Siguiente paso exacto
- Abrir la vista previa y probar en escritorio y Android la navegación Mapamundi ↔ emisor y Álbum → Billetes → Ficha. Recoger feedback antes de otra ronda.


## Estado de publicación y revisión externa — 26/11/2026

Esta sección actualiza la situación de entrega descrita en los apartados anteriores, que reflejaban el estado previo a la publicación.

- El usuario confirma que ha publicado el prototipo mediante GitHub Pages, ha conseguido abrir la página renderizada (no solo el código fuente HTML) y ha compartido la URL con un amigo para recoger feedback.
- La publicación y la revisión por el amigo se registran como **confirmación comunicada por el usuario**; no se han verificado independientemente desde esta sesión ni se ha inspeccionado la URL publicada.
- El amigo todavía no ha enviado feedback. No hay observaciones recibidas ni cambios de UX aprobados.
- Sigue pendiente una revisión propia en navegador real, tanto en Android como en escritorio. No se debe marcar como validada la experiencia responsive hasta realizarla.
- El prototipo sigue siendo desechable, con datos ficticios y sin backend, persistencia, autenticación o sincronización. La Fase 0 permanece abierta.

### Próximo paso exacto
Esperar el feedback del amigo. Cuando llegue, clasificar cada observación como usabilidad, diseño, funcionalidad o preferencia personal; evaluar impacto/esfuerzo y proponer una ronda acotada de correcciones. En paralelo o después, realizar la revisión propia en Android y escritorio. No ampliar el prototipo mientras no haya evidencia concreta que lo justifique.


## Reorientación del trabajo tras publicar el prototipo — 26/11/2026

### Decisión operativa vigente
No se esperará el feedback del prototipo para continuar con las tareas de descubrimiento. La validación UX queda **diferida, pero no cancelada**: el usuario ya ha publicado la demo en GitHub Pages y la ha compartido con un amigo; se recogerá y aplicará el feedback cuando esté disponible. La revisión propia en Android y escritorio también queda pendiente, pero ninguna de estas actividades bloquea el trabajo actual de Fase 0.

### Trabajo activo
Retomar la validación del modelo conceptual y su encaje con el catálogo, usando casos representativos: Andorra, Cuba (CUP/CUC), Ecuador (sucre/USD y moneda fraccionaria nacional), euro, XOF/XAF y peseta, además de emisores/monedas históricos cuando afecten a las relaciones temporales. Partir de `docs/DATA_MODEL.md` y contrastar con la evidencia y limitaciones de `docs/CATALOG_SOURCES.md`. El objetivo inmediato es detectar huecos estructurales y precisar qué entidades, relaciones, vigencias y procedencia requiere el modelo; no crear todavía un catálogo exhaustivo ni importar datos.

### Límites que no cambian
- Fase 0 sigue abierta. No se ha aprobado su cierre ni el inicio del MVP.
- No escribir código de producto ni convertir el prototipo en base de producción.
- Mantener D-008: no incorporar datos o imágenes sin derechos compatibles verificados.
- La investigación CELLAR queda aparcada; no reanudar parser, feed, cursor o sincronizador salvo petición expresa.
- La validación de backend/hosting, privacidad, conservación, valoración, mapa y catálogo semilla sigue pendiente.

### Siguiente paso exacto
Realizar una revisión estructural de `docs/DATA_MODEL.md` contra los casos enumerados y la evidencia de `docs/CATALOG_SOURCES.md`. Entregar una matriz caso → entidades/relaciones necesarias → cobertura actual → hueco o ambigüedad → propuesta mínima. No modificar el modelo como decisión aprobada sin explicar el impacto y distinguir propuesta de decisión consolidada.


## Validación estructural del modelo numismático — 26/11/2026

**Resultado:** revisión conceptual de `docs/DATA_MODEL.md` frente a Andorra, Cuba CUP/CUC, Ecuador (sucre, USD y moneda fraccionaria nacional), euro, XOF/XAF, peseta y monedas históricas, contrastada con `docs/CATALOG_SOURCES.md`.

### Conclusiones
- La separación actual entre emisor, moneda, relación temporal, diseño, emisión y posesión es una base válida; no basta aún para expresar con precisión todas las relaciones de autoridad y estatus monetario.
- Huecos principales detectados: distinguir entidad política de autoridad monetaria; roles explícitos en la relación emisor-moneda; estados y fechas independientes de circulación/retirada/canje; transición monetaria con coexistencia y conversión; identidad por caras compartibles; denominaciones estructuradas.
- Casos críticos: Ecuador (USD utilizado y fraccionaria nacional), euro (múltiples emisores y cara común), XOF/XAF (autoridad supranacional distinta de estados usuarios), Cuba (coexistencia CUP/CUC y retirada), monedas históricas (emisores/autoridades extinguidos y sucesión monetaria).
- Se prepararon seis propuestas no aprobadas: P1 autoridad emisora; P2 roles de relación emisor-moneda; P3 estado monetario de emisión; P4 modelado de caras; P5 transiciones monetarias; P6 denominaciones estructuradas.

### Fuentes y límites de poblamiento
- Euro: BCE/Comisión/DOUE y CELLAR ofrecen buen soporte para metadatos de emisiones y avisos; los derechos de las imágenes de caras nacionales y comunes siguen sujetos a verificación separada.
- Andorra: BCE y AFA ofrecen metadatos de euro y acuerdo monetario; no hay licencia abierta general verificada para imágenes institucionales.
- XOF/XAF: BCEAO y BEAC publican familias y datos técnicos en HTML/PDF; no se identificó API/dataset común ni licencia abierta general para imágenes. Extracción controlada con revisión humana.
- Ecuador: BCE/Museo Numismático permiten contrastar sucre y fraccionarias USD; no se identificó licencia abierta general para imágenes.
- Peseta: Banco de España y Commons ayudan a localizar/contrastar piezas, pero las reglas de reproducción de moneda/billete se deben verificar por separado de la licencia fotográfica.
- Cuba: fuentes normativas y referencias secundarias permiten un esqueleto histórico, pero no existe en lo revisado un catálogo oficial estructurado y reutilizable; no automatizar ni importar imágenes.
- Wikidata CC0 puede enriquecer entidades, códigos y relaciones, pero no es autoridad numismática única. ISO 4217/3166 aportan identificadores, no un catálogo de emisiones. Natural Earth es cartografía, no fuente de soberanía monetaria.

### Estado y límites
- No se modifica `docs/DATA_MODEL.md` ni `docs/DECISIONS.md`: las propuestas requieren revisión y aprobación expresa.
- D-008 permanece vigente. Acceso institucional o licencia de fotografía no implica permiso para reproducir el diseño monetario.
- Fase 0 sigue abierta; no se autoriza MVP ni código de producto.
- D-011 sigue vigente: feedback UX diferido, no cancelado; revisión Android/escritorio pendiente.
- CELLAR permanece aparcado salvo petición expresa.

### Siguiente paso exacto
Revisar y decidir P1–P6. Antes de rediseñar el modelo completo, acordar si se acepta la separación de autoridad monetaria y los roles explícitos de las relaciones. Después concretar el mínimo esquema conceptual revisado y volver a probarlo con los mismos casos. No iniciar implementación.


## Revisión de propuestas del modelo P1–P6 — 26/11/2026

- Revisadas individualmente las seis propuestas frente a Andorra, Cuba CUP/CUC, Ecuador, euro, XOF/XAF y peseta.
- Elaborado `docs/MODEL_REVIEW.md` con problema, alternativas, recomendación mínima, complejidad, consecuencias y matriz de cobertura.
- Recomendaciones técnicas: P1 autoridad monetaria separada (acotada); P2 roles temporales tipados; P3 cronología legal basada en hechos/fechas; P4 caras reutilizables manteniendo identidad por pareja; P5 transiciones tipadas sin confundir coexistencia; P6 valor facial racional exacto más etiqueta original.
- **Estado de aprobación:** ninguna propuesta aprobada. No se modifican `DATA_MODEL.md` ni `DECISIONS.md`; D-008 y D-011 siguen vigentes.
- **Fase 0:** abierta. CELLAR sigue aparcado. No se inicia MVP ni código de producto.
- **Siguiente paso:** el usuario debe aprobar o rechazar P1–P6 individualmente; solo entonces se consolidarán los cambios autorizados.


## Aprobación y consolidación de P1–P6 — 26/11/2026

El usuario ha aprobado expresamente las seis propuestas P1–P6 según las recomendaciones de `docs/MODEL_REVIEW.md`.

- Actualizado `docs/DATA_MODEL.md` con autoridad monetaria independiente, roles temporales emisor-moneda, eventos de estado monetario, caras reutilizables, transiciones tipadas y denominaciones racionales exactas.
- Registradas D-012 a D-017 en `docs/DECISIONS.md`.
- D-001 a D-011 se mantienen, incluida D-008 sin cambios. D-002 conserva la identidad de pieza como pareja de caras.
- La aprobación consolida el modelo conceptual, no un esquema SQL ni autoriza el MVP o código de producto.
- **Fase 0 sigue abierta.** CELLAR continúa aparcado. No se modifica `main`, no se fusionan ramas ni se abre PR.
- Pendiente: validar el modelo actualizado con casos representativos y concretar vocabularios/reglas conceptuales antes de proponer el cierre de Fase 0.


## Validación del modelo consolidado — 26/11/2026

- Validado conceptualmente el modelo consolidado con Andorra, Cuba CUP/CUC, Ecuador sucre/USD, euro, XOF/XAF y peseta; matriz y razonamiento en `docs/MODEL_VALIDATION.md`.
- **Resultado:** cobertura satisfactoria de las relaciones principales. No se detectan contradicciones que justifiquen reabrir D-012–D-017.
- Casos confirmados: coexistencia CUP/CUC sin factor universal; sucre→USD con factor exacto; fraccionaria ecuatoriana denominada en USD; euro con responsabilidades diferentes para billetes/monedas; XOF y XAF separados; peseta→EUR con transición y eventos cronológicos diferenciados.
- Identificados tres huecos de especificación pendientes de decisión: P7 atribución de autoridad por emisión; P8 intención de circulación y unidad nominal de colección; P9 distinción entre uso oficial y uso de facto.
- No se modifican `DATA_MODEL.md` ni `DECISIONS.md` en esta iteración: P7–P9 son propuestas, no decisiones aprobadas. D-008 y D-012–D-017 permanecen intactas.
- Fase 0 continúa abierta; CELLAR aparcado; sin SQL, código de producto, cambios en `main`, merges ni PR.

**Siguiente paso exacto:** revisar y decidir P7–P9. Después, si se aprueban, incorporar solo los ajustes mínimos al modelo y definir vocabularios/reglas conceptuales. No iniciar el MVP.


## Aprobación y consolidación de P7–P9 — 26/11/2026

El usuario ha aprobado expresamente P7, P8 y P9, sin solicitar modificaciones. Se consolidan únicamente sus alcances aprobados:

- **D-018 / P7:** relación opcional y temporal entre emisión y autoridad monetaria, con roles `legal_issuer` y `operational_issuer`, procedencia y sin confundir autoridad con ceca/imprenta.
- **D-019 / P8:** `circulation_intent` opcional en emisión (`intended_for_circulation` / `not_intended_for_circulation`); ausencia significa desconocido. Se conservan unidades nominales originales no oficiales sin crear automáticamente monedas independientes; normalización solo con referencia documentada. Pruebas y patrones quedan como clasificación separada.
- **D-020 / P9:** calificador opcional `use_basis` en `issuer_currency` (`official` / `de_facto`), sin inferir curso legal ni competencia de emisión.

### Documentación consolidada
- Actualizados `docs/DATA_MODEL.md`, `docs/DECISIONS.md`, `docs/MODEL_VALIDATION.md`, `docs/BACKLOG.md` y este `docs/STATE.md`.
- D-008 y D-012–D-017 permanecen intactas; no se reabren.
- No se ha escrito SQL ni código de producto, no se ha modificado `main`, ni se ha fusionado o abierto una PR.
- Fase 0 permanece abierta; CELLAR sigue aparcado; el MVP continúa bloqueado.

### Siguiente paso exacto
Definir vocabularios controlados y reglas conceptuales de validación del modelo ampliado, y volver a contrastar los seis casos con foco en P7–P9. Después continuar las tareas restantes de Fase 0. No iniciar SQL, código de producto ni MVP.


## Vocabularios controlados y reglas conceptuales — 26/11/2026

**Objetivo de la iteración:** definir vocabularios controlados, precisión temporal, procedencia/evidencia y reglas conceptuales de coherencia del modelo consolidado, sin SQL ni código de producto.

### Hecho
- Leídos AGENTS.md, STATE.md, DECISIONS.md, BACKLOG.md, DATA_MODEL.md y MODEL_VALIDATION.md en la rama de trabajo.
- Confirmadas D-001 a D-020 como decisiones aprobadas; no se reabre ninguna.
- Creado [docs/VALIDATION_RULES.md](VALIDATION_RULES.md), con vocabularios iniciales para roles y eventos, tipos institucionales, intención de circulación, transiciones, caras, códigos externos, procedencia y estado de evidencia.
- Definidas reglas de precisión temporal, intervalos, cronología, procedencia por afirmación, relaciones entre entidades, racionales exactos y severidades ERROR/ADVERTENCIA/INFORMACIÓN.
- Contraste explícito completado con Andorra, Cuba CUP/CUC, Ecuador, euro, XOF/XAF y peseta.
- Enlazado el nuevo documento desde DATA_MODEL.md y añadido el resultado a MODEL_VALIDATION.md y BACKLOG.md.

### Resultado y límites
- No se detecta contradicción que obligue a reabrir D-001–D-020 ni cambiar las relaciones aprobadas.
- Se distingue validez estructural, calidad de evidencia y completitud. Los datos desconocidos y la ausencia de códigos ISO no se convierten en errores por defecto.
- Cuba mantiene una limitación de evidencia/cobertura, no un defecto estructural del modelo.
- Trabajo conceptual/documental solamente: no se ha definido SQL, código, JSON Schema ni validador ejecutable.
- D-008 sigue intacta. No se aprueban imágenes ni nuevas fuentes de ingesta.
- Fase 0 permanece abierta y el MVP bloqueado.

### Pendiente / siguiente paso exacto
Solicitar revisión del usuario sobre [VALIDATION_RULES.md](VALIDATION_RULES.md), en particular los valores iniciales de vocabulario y las reglas de fechas/evidencia. No traducir todavía a SQL ni código. Tras su aprobación, continuar con los demás riesgos de Fase 0 (catálogo semilla/derechos, infraestructura, privacidad/moderación, conservación, valoración y mapa) según prioridad actual.



## Revisión de vocabularios y reglas — 26/11/2026

- Leídos los documentos obligatorios: `AGENTS.md`, `docs/STATE.md`, `docs/DECISIONS.md`, `docs/BACKLOG.md`, `docs/DATA_MODEL.md`, `docs/MODEL_VALIDATION.md` y `docs/VALIDATION_RULES.md`.
- Consideradas aprobadas y no reabiertas D-001–D-020.
- Revisada críticamente la propuesta de vocabularios y reglas; se han identificado nueve modificaciones propuestas (V-01–V-09), documentadas en `docs/VALIDATION_RULES.md` sección 11 y resumidas en `docs/MODEL_VALIDATION.md` sección 9.
- Las modificaciones están pendientes de decisión expresa del usuario; no se interpretan como aprobación.
- No se ha implementado SQL, código de producto ni constraints físicos. No se ha cerrado Fase 0.

**Siguiente paso exacto:** recibir la decisión del usuario sobre V-01–V-09. Si se aprueban total o parcialmente, consolidar solo las aceptadas en la especificación principal y actualizar el registro de decisiones/estado. Si se solicitan cambios, analizarlos antes de aplicarlos.



## Aprobación de vocabularios y reglas — 27/11/2026

- El usuario aprobó expresamente V-01–V-09, sin modificaciones, el 2026-11-27.
- Las nueve propuestas se consolidaron en `docs/VALIDATION_RULES.md` como reglas conceptuales aprobadas.
- Se registró D-021 en `docs/DECISIONS.md`. D-001–D-020 permanecen intactas.
- La revisión conceptual de vocabularios y reglas queda aprobada; no equivale al cierre de Fase 0.
- No se ha implementado SQL, código de producto, esquema físico ni validador ejecutable.

**Siguiente paso:** continuar con los demás riesgos y entregables pendientes de Fase 0 según BACKLOG. No iniciar implementación ni MVP hasta completar y aprobar esa fase.


## Simplificación del flujo Git — 27/11/2026

- El usuario ha confirmado que prefiere trabajar normalmente con una única rama `main`, para evitar dudas sobre qué rama contiene la versión actualizada.
- Se registra D-022 en `docs/DECISIONS.md` y se actualiza `AGENTS.md`: `main` será la rama habitual; las ramas temporales y PR se reservarán para casos con una justificación concreta.
- **Transición acordada:** mantener `research/source-automation-2026-11` mientras se completa el bloque de Fase 0 en curso; después revisar e integrar sus cambios en `main` con autorización expresa y continuar directamente en `main`.
- No se han fusionado ramas ni modificado `main` en esta actualización. No se han eliminado ramas ni PR existentes.
- Esta preferencia prima la simplicidad: no introducir procesos Git que no aporten un beneficio claro.

**Siguiente paso:** continuar con los entregables restantes de Fase 0 según el backlog, empezando por revisar prioridades y dependencias actuales. Mantener la rama de trabajo actual durante este bloque. No iniciar SQL, código de producto ni MVP antes del cierre aprobado de Fase 0.
## Evaluación de datasets numismáticos modernos — 27/11/2026

**Objetivo:** identificar y evaluar datasets especializados de monedas y billetes modernos con licencia explícita compatible, sin incorporarlos ni iniciar el MVP.

### Hecho
- Leídos los documentos obligatorios: `AGENTS.md`, `docs/STATE.md`, `docs/PRD.md`, `docs/DECISIONS.md`, `docs/BACKLOG.md` y `docs/CATALOG_SOURCES.md`.
- Evaluados Open Coin Data (Coinection), Banknote Dimensions (Rising-Throne) y NumisLib (World Currencies Database).
- Verificadas declaraciones de licencia en los repositorios: CC BY 4.0 para Open Coin Data y Banknote Dimensions; MIT para NumisLib.
- Comprobada actividad reciente de Open Coin Data (19/11/2026) y actividad de NumisLib hasta 23/04/2026.
- Revisados cobertura declarada/observable, tipos de piezas, atributos físicos, emisiones, mantenimiento y limitaciones de trazabilidad.
- Reconfirmada la exclusión de Numista y descartados como fuentes de ingesta DataVault, Banknotes Online y TheBanknoteDB por condiciones restrictivas o licencia compatible no acreditada.
- Documentada la evaluación y recomendación en `docs/CATALOG_SOURCES.md`.

### Resultado
- **Open Coin Data:** candidato recomendado para estudiar una complementación de monedas euro; no cubre billetes ni otras monedas y requiere auditoría de procedencia por atributo.
- **Banknote Dimensions:** candidato recomendado como complemento experimental de datos físicos; cobertura reducida y algunos valores estimados.
- **NumisLib:** queda en observación; MIT declarada, pero falta confirmar alcance sobre los datos y auditar cobertura y procedencia.
- No se ha encontrado un dataset maestro adecuado para monedas y billetes modernos a escala mundial.
- Ningún dataset ni imagen se incorpora al catálogo. D-008 permanece intacta.

### Límites y siguiente paso
- La evaluación es documental y preliminar; no constituye auditoría exhaustiva ni dictamen jurídico.
- No se han descargado/importado datos, contactado proveedores, implementado código ni iniciado el MVP.
- Fase 0 permanece abierta. La rama de trabajo sigue siendo `research/source-automation-2026-11`; no se crean ramas ni se fusiona nada.
- Siguiente paso: continuar con los riesgos restantes de Fase 0 según BACKLOG. La eventual integración de estos datasets requiere una decisión específica posterior y auditoría de muestras/procedencia.


## Aprobación de la estrategia de catálogo mundial — 27/11/2026 (D-023)

- [x] Proponer catálogo mundial progresivo como objetivo estratégico, no como requisito de exhaustividad previo al MVP.
- [x] Aprobar catálogo propio consolidado: ninguna fuente externa es autoridad única ni sobrescribe automáticamente datos verificados.
- [x] Aprobar separación entre cobertura de metadatos e imágenes; admitir piezas sin imagen y placeholders bajo D-008.
- [x] Registrar los tres criterios aprobados en D-023.
- [x] Actualizar el estado vigente y la continuidad de Fase 0.
- [ ] Diseñar la estrategia operativa del catálogo mundial: taxonomía y métricas de cobertura; arquitectura lógica de fuentes; criterios de aceptación y auditoría; staging, normalización, deduplicación y resolución de conflictos; procedencia por afirmación; derechos; mantenimiento y costes.
- [ ] Presentar decisiones de diseño pendientes antes de consolidarlas.
- [ ] No importar datos ni implementar ingesta durante este bloque de diseño.

**Resultado:** queda aprobada la dirección estratégica mundial progresiva. El catálogo semilla será una primera entrega, no el límite del producto. No se exige completar el catálogo mundial para lanzar el MVP. Fase 0 permanece abierta; D-008 y las restricciones de D-023 siguen vigentes.


## Actualización vigente — estrategia operativa aprobada (27/11/2026)

**Decisión:** D-024 aprobada. El usuario aprobó P1–P9 íntegramente, sin modificaciones ni observaciones.

**Documentación consolidada:**
- `docs/CATALOG_OPERATIONS.md`: estrategia operativa conceptual aprobada.
- `docs/DECISIONS.md`: D-024 añadida.
- `docs/BACKLOG.md`: tareas de Fase 0 derivadas de la estrategia añadidas.

**Resultado:** taxonomía de siete niveles; estados de cobertura independientes de verificación; cinco clases lógicas de fuentes; aceptación/auditoría de fuente, afirmación y registro; staging conceptual obligatorio; procedencia y resolución de conflictos; derechos separados por tipo de material; métricas multidimensionales; crecimiento por unidades independientes; costes y mantenimiento con objetivo de 0 €.

**Riesgos y límites:** no hay denominador mundial fiable; los niveles de cobertura no son nuevas entidades ni sustituyen estados de verificación; licencias de repositorios no necesariamente cubren todo el contenido; similitud no basta para deduplicar; cuotas gratuitas y condiciones pueden cambiar. Umbrales de cobertura, mapeo definitivo al modelo y periodicidad de auditoría siguen pendientes.

**No realizado:** no se descargaron ni importaron datasets, no se descargaron imágenes, no se implementaron automatizaciones, staging físico, SQL ni código de producto. No se inició el MVP.

**Estado de fase y rama:** Fase 0 permanece abierta. Trabajo limitado a `research/source-automation-2026-11`; no modificar ni fusionar `main`.

**Siguiente tarea recomendada:** cerrar las cuestiones conceptuales pendientes de D-024 (criterios para `reviewed`/`high_coverage`, alcance conocido y correspondencia de niveles con el modelo) o seleccionar el siguiente bloque pendiente de Fase 0. No implementar ingesta todavía.


## Cierre documental de F0-04 — mantenimiento y revisión humana (2026-12-01; D-030)

**Objetivo:** definir el mantenimiento del catálogo numismático y los mecanismos de revisión humana, sin implementación.

### Hecho
- Leídos los documentos obligatorios: `AGENTS.md`, `docs/STATE.md`, `docs/PRD.md`, `docs/DECISIONS.md`, `docs/BACKLOG.md`, `docs/DATA_MODEL.md`, `docs/CATALOG_OPERATIONS.md`, `docs/CATALOG_SOURCES.md` y `docs/VALIDATION_RULES.md`.
- Analizadas y aprobadas expresamente P30–P37, sin modificaciones ni observaciones.
- Consolidada D-030 en `docs/DECISIONS.md` y desarrollada la política en `docs/CATALOG_OPERATIONS.md` §§15–16.
- Definida la responsabilidad del administrador-curador y la aceptación humana obligatoria de cambios del catálogo maestro.
- Concretados detección de cambios, periodicidades trimestral/semestral/anual y revisiones extraordinarias, flujo de revisión, resolución de conflictos, obsolescencia y preservación histórica.
- Separadas las tareas automatizables de las decisiones que requieren revisión humana.
- Definidos tres niveles de madurez operativa y estimaciones de esfuerzo no garantizadas.
- Actualizado `docs/BACKLOG.md` con el cierre de F0-04.

### Resultado y límites
- F0-04 queda completado documentalmente.
- La V1 puede operar con mantenimiento manual selectivo; la automatización queda para una evolución posterior y siempre como apoyo.
- Las estimaciones de 1–3 h/mes (inicial), 3–6 h/mes (intermedio) y 4–10 h/mes (avanzado) son hipótesis de planificación, no compromisos ni garantía de escalabilidad mundial.
- La curación del catálogo maestro no habilita contribuciones de usuarios: D-029 sigue excluyéndolas de V1.
- No se ha modificado `DATA_MODEL.md`; no se ha implementado código, automatización, importador ni infraestructura; no se han descargado ni importado datos.
- D-008 y D-024–D-029 permanecen vigentes. Fase 0 sigue abierta y V1 bloqueada.

### Pendiente / siguiente paso exacto
Iniciar únicamente F0-05: definir escala de conservación y tratamiento de monedas sin cotización o equivalencia histórica, leyendo los documentos obligatorios indicados en el prompt de relevo. No iniciar F0-06 ni tareas posteriores en paralelo.

## Estado vigente — filtros cruzados del álbum (2026-12-24)

- PR #7 continúa abierta, en borrador, sin fusionar; rama `feature/visual-album-first-pass`, base `main`.
- Incorporado filtro de moneda independiente y combinado con país/emisor. Ambos valores se aplican conjuntamente a `filterAlbumPieces`.
- El filtro de moneda se obtiene del catálogo y se persiste dentro de `user_preferences.active_filters.currencyId`, sin migración.
- Añadidas pruebas unitarias para moneda aislada y combinaciones incompatibles emisor/moneda. CI del último commit pendiente de confirmación.
- La auditoría de imágenes confirma que `catalog_image` dispone de autor, referencia, atribución y restricciones, pero la lectura actual no exige esos campos ni resuelve la elegibilidad de derechos del diseño. No importar imágenes todavía.
- Inventario documentado: 60 diseños españoles (44 euro, 16 peseta), todos monedas; 0 billetes y 0 imágenes.
- Siguiente paso: endurecer la admisión de imágenes con comprobación explícita de procedencia de la fotografía y derechos del diseño, y diseñar/ejecutar una matriz de curación por cara. Para billetes euro, respetar reproducciones oficiales SPECIMEN del BCE; para monedas euro españolas, mantener el criterio conservador de la auditoría hasta resolver autorización.
