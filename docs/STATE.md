## Estado vigente — F1-03 frontend implementado; validación externa pendiente (2026-12-09; D-040)

**Decisión:** D-040 aprobada: Google OAuth con cuentas Google habituales, acceso cerrado, catálogo compartido de solo lectura y datos privados por propietario.

**Integración frontend incorporada:**
- SDK oficial `@supabase/supabase-js@2.120.0`, versión exacta declarada en `package.json` y árbol fijado en `package-lock.json`.
- Cliente Supabase opcional configurado con `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`; plantilla `.env.example` sin valores reales. `.env.local` queda ignorado por Git.
- Validación de configuración: ausencia, configuración parcial, URL remota HTTPS y rechazo de claves secret/service_role.
- `AuthProvider` recupera la sesión, escucha cambios, gestiona errores y se desuscribe correctamente. Supabase mantiene/renueva la sesión.
- Inicio Google OAuth, retorno al origen de la aplicación y cierre de sesión.
- Protección de toda la aplicación: sin configuración, configuración inválida, carga y sesión ausente muestran pantallas específicas; la navegación privada solo se monta con sesión.
- Pruebas unitarias de la configuración.

**Verificación:** GitHub Actions `Frontend CI` #45 (`48292074986`), commit `aa29d6415243be4773e605d095181d9455fee820`, terminó `success`: `npm ci`, lint, typecheck, 9/9 tests, build y pruebas de migración/RLS sobre PostgreSQL 17.12. La primera ejecución #43 detectó un error de estrechamiento TypeScript al decodificar el payload JWT; se corrigió en `89a52c133ce75d37545bdf798b022e5c569046c1` y la ejecución final pasó. La CI #40 sigue siendo la evidencia específica del cambio RLS previo.

**Límites:** no se ha creado proyecto Supabase, configurado Google OAuth/credenciales, desplegado ni ejecutado prueba OAuth/JWT real. F1-03 no se cierra. Storage personal no aplica a V1 (D-033/D-039).

**Siguiente paso:** comprobar la CI de esta integración. Cuando pase, guiar al usuario en la configuración externa de Supabase y Google OAuth, sin crearla automáticamente.

---

## Estado anterior — F1-03 en curso (2026-12-09; D-040)

**Decisión:** el usuario confirmó Google OAuth con sus cuentas Google habituales. No se requieren cuentas exclusivas para el álbum. D-040 registra acceso cerrado, catálogo compartido de solo lectura y datos privados por propietario.

**Implementación añadida:**
- Migración `supabase/migrations/20261209000000_auth_rls.sql`: FK de las tres tablas privadas a `auth.users` con borrado en cascada; `owner_id` por defecto `auth.uid()`; políticas RLS CRUD de propietario; catálogo de solo lectura para `authenticated`; sin acceso anónimo ni escritura del catálogo desde el cliente.
- `scripts/test-postgres-schema.mjs`: amplía la integración PostgreSQL con roles de prueba y un shim de `auth.uid()`; comprueba dos usuarios, aislamiento de lectura/escritura, falsificación de propietario, acceso anónimo, escritura del catálogo y borrado en cascada.
- `docs/AUTHENTICATION.md`: procedimiento de alta restringida, configuración Google OAuth, recuperación, sesiones, permisos y límites de prueba.
- D-040 registrada en `docs/DECISIONS.md`; BACKLOG y plan actualizados.

**Verificación:** GitHub Actions `Frontend CI` #40 (`48260368871`), commit `cf83b20789327a8600725f131f0ca8a813a40165`, terminó `success`: `npm ci`, lint, typecheck, 2/2 tests frontend, build y `npm run test:db` sobre PostgreSQL 17.12. La prueba RLS de dos usuarios pasó. El primer intento #39 detectó que el helper de rechazos no recibía el parámetro del caso de `owner_id` falsificado; se corrigió y #40 pasó.

**Límites:** las pruebas simulan los roles y `auth.uid()` de Supabase sobre PostgreSQL estándar; no prueban JWT reales, Supabase Auth, Google OAuth ni Storage. No se ha creado proyecto Supabase, configurado credenciales, integrado aún el SDK/frontend ni desplegado. No se crea Storage personal porque las fotos propias siguen fuera de V1 por D-033/D-039.

**Siguiente paso:** completar la integración de Supabase Auth en el frontend y, después, guiar al usuario para crear/configurar el proyecto Free y Google OAuth. Las pruebas reales de autenticación quedarán pendientes hasta esa configuración.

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
