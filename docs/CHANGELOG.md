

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
