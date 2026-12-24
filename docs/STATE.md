## Estado vigente — Álbum numismático (2026-12-24)

**Git:** PR #7 abierta y en borrador, sin fusionar. Rama `feature/visual-album-first-pass`, base `main`. HEAD actual: `1fbeec20ad489a2a0d97b64aae220ae008a347d1`. No se ha modificado `main`.

**CI:** revisión anterior `08e7cc8` falló en typecheck por falta de `currencyId` en `SearchView`; corregido. CI del HEAD actual en ejecución en el momento de esta actualización.

**Catálogo Supabase (solo lectura):** 60 diseños españoles (44 EUR, 16 ESP), 245 emisiones, 68 registros de cara compartidos, 120 posiciones visuales anverso/reverso, 0 billetes y 0 filas en `catalog_image`.

**Código:** filtro cruzado emisor/moneda y persistencia mantenidos; `SearchView` corregido. La admisión de imágenes exige cara exacta, URL HTTPS, autor, referencia, condiciones/licencia documentadas, atribución y fecha de revisión. Las imágenes asociadas a una emisión no se reutilizan como imagen genérica del diseño. Las restricciones se registran sin exigir que el archivo se declare libre de derechos.

**Clasificación:** `catalog_evidence` ya admite `subject_type='catalog_image'`. Se utiliza `field_name='image_type'` y valores controlados en `excerpt`: `photograph`, `official_image`, `digital_reproduction`, `ai_recreation`. La aplicación solo muestra imágenes con clasificación verificada y etiqueta el tipo, incluida «Recreación IA». No se necesita migración.

**Investigación:** matriz de 120 caras en `docs/IMAGE_CURATION_MATRIX.md`. Se han localizado candidatos oficiales BDE/BCE y de Commons para parte del catálogo, pero no se ha importado ninguno. Persisten huecos importantes en monedas ordinarias y conmemorativas; los candidatos deben validarse por cara y emisión antes de admisión.

**Pendiente:** completar búsqueda y selección de las 120 caras; incorporar activos verificados; validar UI responsive y CI verde. India y fotografías personales siguen aplazadas.
