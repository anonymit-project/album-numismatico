## Estado vigente — Álbum numismático (2026-12-24)

**Git:** PR #7 abierta y en borrador, sin fusionar. Rama `feature/visual-album-first-pass`, base `main`. HEAD validado: `3c88fe350c523d57776a5684c13dbd79877f1219`. No se ha modificado `main`.

**CI:** SUCCESS en el HEAD `3c88fe3` — lint, typecheck, tests, build e integración PostgreSQL. Run: https://github.com/anonymit-project/album-numismatico/actions/runs/51575725480.

**Catálogo Supabase:** 60 diseños españoles (44 EUR, 16 ESP), 245 emisiones, 68 registros de cara compartidos, 0 billetes, 9 imágenes y 18 evidencias de imagen.

**Cobertura visual:** matriz de 120 posiciones en `docs/IMAGE_CURATION_MATRIX.md`. Hay 9 imágenes oficiales incorporadas (9 anversos/caras nacionales) y 111 posiciones pendientes. Las imágenes son de 2 c 2002, 10 c 2002, 20 c 2002, 50 c 2003, 1 € 2010, 2 € 2002, 2 € Quijote 2005, 2 € Poblet 2026 y 2 € artículo 49 2026. No hay fotografías personales ni recreaciones IA.

**Código:** filtros cruzados emisor/moneda y persistencia mantenidos; error de `SearchView` corregido. Admisión de imágenes con procedencia documentada y clasificación verificada por `catalog_evidence`. Se distingue fotografía, imagen oficial, reproducción digital y recreación IA. Las imágenes específicas de emisión solo se muestran en el diseño exacto y con el año visible; la cara se vincula mediante evidencia porque `catalog_image` permite emisión o cara, pero no ambas columnas a la vez.

**Derechos:** las 9 imágenes se registran como oficiales BDE/BCE. Las condiciones de reutilización no se declaran abiertas en las páginas consultadas; se anota esta limitación y el uso doméstico privado, sin afirmar que sean libres.

**Supabase:** no se han aplicado migraciones ni alterado el esquema. Solo se han insertado 9 imágenes y 18 evidencias; no se han modificado emisiones, diseños ni posesiones.

**Pendiente:** completar búsqueda y admisión de las 111 posiciones restantes, priorizando caras comunes/reversos, pesetas y conmemorativas; validar visualmente en navegador cuando esté disponible. India y fotografías personales siguen aplazadas.
