# Backlog

Prioridad orientativa. Este bloque es la única planificación activa; las secciones posteriores se conservan como registro histórico y no prevalecen sobre D-033/D-034.

## Fase 0 — cerrada formalmente (2026-12-02; D-035)

- [x] F0-01 a F0-08 completados documentalmente.
- [x] P64–P72 aprobadas y registradas en D-034.
- [x] Cierre formal autorizado y registrado en D-035.
- [x] Cadena documental integrada en `main`: PR #1–#3 y PR #5; PR #4 sustituida y cerrada.

## Fase 1 — iniciada (2026-12-04; D-036)

- [x] F1-00 Preparación técnica, registro de autorización y plan de implementación.
- [x] F1-01 Fundación frontend completado (2026-12-06; D-038): scaffold React + TypeScript + Vite, vistas, responsive, lint, typecheck, Vitest, CI y manifest PWA; lockfile versionado y CI con `npm ci`. GitHub Actions #25 terminó correctamente con Node.js 26.13.1.
- [x] F1-02 Esquema físico PostgreSQL completado (2026-12-06; D-039): migración versionada y fixtures de los seis casos; Frontend CI #28 (`47634124334`) pasó checks e integración PostgreSQL 17.12 en `825e39c8d5e7f8e8de8a8277328e45b29b951ac6`.
- [ ] F1-03 Autenticación y aislamiento (en curso; D-040): migración FK/RLS y pruebas de aislamiento PostgreSQL incorporadas; SDK y flujo Google OAuth/sesiones integrados en frontend. Pendiente proyecto Supabase, configuración Google OAuth, altas restringidas y prueba OAuth/JWT real. Storage personal no aplica a V1 (D-033).
- [ ] F1-04 Catálogo semilla curado y trazable para los seis contextos, sin imágenes no autorizadas.
- [ ] F1-05 Álbum, búsqueda y gestión manual de posesiones; progreso por piezas distintas.
- [ ] F1-06 Globo ortográfico simplificado con D3-geo/Natural Earth y fallback.
- [ ] F1-07 Exportación, eliminación, backups/restauración, privacidad y preparación de producción.

## Condiciones activas de ejecución

- [ ] Mantener gasto en 0 €; no contratar ni activar facturación.
- [ ] No crear proyectos cloud ni desplegar sin guiar al usuario y confirmar cada paso externo.
- [x] Método de autenticación resuelto: Google OAuth (D-040).
- [ ] No crear/configurar proyecto Supabase ni credenciales externas hasta guiar al usuario y recibir su acción expresa.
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

