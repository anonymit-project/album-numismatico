# Plan técnico de implementación — Fase 1

**Estado:** plan inicial de trabajo, abierto a revisión por evidencia técnica. No amplía el alcance de V1 de D-033 ni modifica el modelo conceptual aprobado.

## Objetivo

Construir incrementalmente una PWA privada y sincronizada para dos o tres usuarios, priorizando el catálogo fiable y el ciclo de consulta/registro de posesiones. Presupuesto objetivo: 0 €; no contratar ni activar servicios de pago sin autorización específica.

## Arquitectura de partida recomendada

- **Frontend:** React + TypeScript + Vite. Aplicación cliente PWA, móvil primero, escritorio usable. Vite permite compilar recursos estáticos y ofrece plantilla React/TypeScript oficial; requiere Node.js 20.19+ o 22.12+ según la documentación consultada el 2026-12-04.
- **Hosting estático:** Cloudflare Pages Free, sin Functions en la primera versión si no son necesarias. Los recursos estáticos se sirven sin coste según límites publicados; el plan Free publica hasta 500 builds mensuales y un build concurrente.
- **Backend:** Supabase (PostgreSQL, Auth y Storage), condicionado a mantener el uso dentro del plan Free y verificar región/condiciones al crear el proyecto. El plan Free publica 500 MB de base de datos, 1 GB de Storage y 50.000 MAU; no incluye backups automáticos descargables y puede pausar proyectos con baja actividad durante siete días.
- **Seguridad:** catálogo público de solo lectura; inventario y preferencias privados con RLS por usuario. No exponer claves privilegiadas en cliente. No relajar RLS para tareas de mantenimiento.
- **Globo:** D3-geo + geometrías Natural Earth locales, SVG/Canvas, sin tiles ni servicios cartográficos externos; el álbum debe seguir funcionando si el globo falla.
- **Calidad:** TypeScript con chequeo explícito, tests unitarios de dominio, tests de integración para políticas/consultas y pruebas end-to-end de flujos críticos; CI en GitHub Actions. Las herramientas y versiones concretas se fijarán al crear el scaffold y se verificarán entonces.

La arquitectura es una recomendación técnica de partida, no una garantía de coste cero, disponibilidad o cumplimiento jurídico. Las cuotas y políticas pueden cambiar y deberán revalidarse antes de producción.

## Incrementos de implementación

### F1-00 — Preparación técnica y autorización (completado, 2026-12-04)
- [x] Registrar autorización expresa de inicio de Fase 1.
- [x] Traducir D-033/D-034 a incrementos verificables sin ampliar V1.
- [x] Identificar dependencias que deben resolverse antes de su implementación.
- [x] Verificar las condiciones públicas de partida de Supabase Free, Cloudflare Pages y Vite.

### F1-01 — Fundación frontend y calidad
- Crear scaffold React + TypeScript + Vite.
- Incorporar estructura de componentes, rutas/vistas, diseño responsive y accesibilidad básica.
- Añadir lint, chequeo de tipos, tests y CI.
- Sustituir gradualmente el prototipo monolítico; no presentar los datos ficticios del prototipo como catálogo real.
- Criterio de salida: build reproducible y checks automáticos verdes; sin credenciales ni backend real.

### F1-02 — Esquema físico PostgreSQL
- Traducir el modelo conceptual aprobado a migraciones versionadas.
- Separar catálogo, procedencia/evidencias, diseño/emisión y posesiones.
- Definir claves, constraints, índices y reglas temporales sin añadir entidades/campos de dominio no aprobados.
- Añadir fixtures pequeños y pruebas para los seis casos de MODEL_VALIDATION.
- Criterio de salida: migraciones reproducibles y validación automatizada del esquema.

### F1-03 — Autenticación y aislamiento privado (cerrado documentalmente, 2026-12-23; D-041)
- [x] Resolver el método: Google OAuth con cuentas habituales de los usuarios (D-040).
- [x] Vincular las tres tablas privadas a `auth.users`, establecer `auth.uid()` como `owner_id` predeterminado y aplicar RLS CRUD por propietario.
- [x] Restringir el catálogo a lectura autenticada y bloquear anon y escritura desde authenticated mediante políticas y privilegios.
- [x] Ejecutar pruebas PostgreSQL en CI para aislamiento, propietario falsificado, acceso anónimo, escritura del catálogo y borrado en cascada.
- [x] Integrar el SDK, sesión persistente/renovable, inicio Google OAuth, cierre de sesión y protección de la aplicación.
- [x] Probar desde la aplicación con dos cuentas reales: perfil propio visible, perfil ajeno invisible y rechazo de INSERT con `owner_id` falsificado (HTTP 42501). Eliminar perfiles temporales.
- [x] Desplegar y comprobar las migraciones en Supabase. Frontend CI #48 (`48292502700`) pasó instalación, lint, typecheck, 9/9 tests, build y PostgreSQL 17.12.
- Storage de fotografías personales no aplica a V1 (D-033/D-039).
- Las pruebas funcionales de colección y preferencias se realizarán con sus pantallas/operaciones en F1-05. Las comprobaciones de privacidad, exportación, eliminación y preparación de producción permanecen en F1-07.
- **Criterio de salida:** autenticación real operativa y aislamiento de perfiles probado con dos identidades reales; cumplido. No repetir auditorías generales sin un cambio concreto o incidencia.

### F1-04 — Catálogo semilla trazable (iniciado)
- Primer subconjunto de España importado: ocho diseños ordinarios de 2000 y dos emisiones circulantes de 2.000 pesetas (2000 y 2001), según `docs/SEED_SPAIN_PROPOSAL.md`.
- [x] Seed reproducible en `supabase/seed.sql`, con IDs estables, seis fuentes y 155 evidencias por campo.
- [x] Ejecutar en el proyecto Supabase existente y repetir para comprobar idempotencia: 1 emisor, 1 moneda, 1 autoridad, 20 caras, 10 diseños y 10 emisiones; recuentos estables.
- [ ] Completar las emisiones circulantes de 2.000 pesetas de 1994–1999.
- [ ] Cargar las ocho denominaciones estándar del euro español, diferenciando solo los cambios visuales acreditados.
- [ ] Incorporar las dos conmemorativas de 2 € (Altamira 2015 y Poblet 2026).
- No inventar años, tiradas, metales ni diseños; desconocidos permanecen NULL. No importar imágenes ni textos protegidos; usar placeholders hasta verificar derechos por archivo.
- Tras validar España, continuar progresivamente con Andorra, Cuba (CUP/CUC), Ecuador (sucre/USD), XOF y XAF.
- **Criterio de salida del primer lote completo:** seed reproducible, referencias estables, evidencias por afirmación y validación PostgreSQL sin alterar el modelo conceptual.

### F1-05 — Álbum, búsqueda y posesiones
- Navegar emisor → moneda → diseño/emisión.
- Buscar y filtrar catálogo.
- Alta/edición/borrado manual de posesiones, cantidades y conservación orientativa.
- Progreso sobre piezas distintas y denominadores conocidos; nunca inferir exhaustividad.

### F1-06 — Globo simplificado
- Integrar D3-geo y Natural Earth local.
- Marcadores solo con coordenadas defendibles.
- Fallback sin mapa y pruebas de rendimiento móvil.

### F1-07 — Privacidad, portabilidad y operación
- Exportación y eliminación de datos/cuenta.
- Backups cifrados independientes en dos ubicaciones y restauración probada.
- Revisión de privacidad/proveedores, incidentes, costes, límites y pruebas Android/escritorio antes de producción.

## Dependencias y decisiones aún abiertas

- **Autenticación:** Google OAuth y la integración real están completados y cerrados documentalmente en F1-03 (D-041).
- **Proyecto Supabase:** el proyecto existente fue creado/configurado por el usuario y las migraciones están aplicadas. Cualquier servicio, proyecto o gasto nuevo requiere guía y acción expresa del usuario.
- **Producción:** bloqueada hasta completar revisión jurídica, RLS/Storage, exportación/eliminación, backups/restauración y aceptación funcional.
- **Modelo conceptual:** no se amplía por conveniencia de implementación; cualquier cambio requiere propuesta separada y aprobación.
- **Imágenes:** D-008 prevalece; placeholders por defecto.

## Fuentes oficiales consultadas (2026-12-04)

- Supabase pricing: https://supabase.com/pricing
- Supabase pausa por inactividad: https://supabase.com/docs/guides/platform/free-project-pausing
- Supabase checklist de producción: https://supabase.com/docs/guides/deployment/going-into-prod
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Vite getting started: https://vite.dev/guide/



## F1-01 — completado (2026-12-06; D-038)

- [x] Crear scaffold React + TypeScript + Vite y estructura por vistas/componentes.
- [x] Establecer navegación V1: Inicio, Álbum, Mapamundi, Buscar y Ajustes.
- [x] Crear base responsive móvil primero y accesibilidad estructural (skip link, foco visible, navegación etiquetada).
- [x] Añadir ESLint, typecheck TypeScript, Vitest y un test unitario de navegación.
- [x] Añadir GitHub Actions para ejecutar lint, typecheck, tests y build en push/PR a `main`.
- [x] Añadir manifest e icono PWA sin service worker ni capacidades offline.
- [x] Preservar el prototipo original en `prototype/index.html`, separado de la app nueva.
- [x] Evitar catálogo, KPIs y marcadores ficticios en las vistas nuevas.
- [x] Generar y versionar `package-lock.json`; migrar instalación de CI a `npm ci` (D-038).
- [x] Ejecutar `npm ci` sin alterar el lockfile y `npm run check` localmente (lint, typecheck, 2/2 tests y build Vite 8.4.1).
- [x] Confirmar build reproducible en CI: GitHub Actions `Frontend CI` #25 (`47627118850`), commit `f48601ef1f9ff340b8faab99d1a26ed79ffa98bf`, Node.js 26.13.1; instalación, lint, typecheck, tests y build correctos.

**Resultado:** criterios de salida cumplidos; F1-01 cerrado formalmente. La ejecución #24 (`63a2310e54a7b814b231ad9e868547e1d462af0a`) ya validaba Node.js 26.13.1, y #25 añade la verificación reproducible con lockfile y `npm ci`.

**Versiones verificadas el 2026-12-04:** Node.js 26.13.1 LTS; Vite 8.4.1; @vitejs/plugin-react 6.3.1; React/React DOM 19.3.1; TypeScript 6.0.3; Vitest 5.1.2; ESLint 10.16.0; typescript-eslint 8.74.0. Licencias declaradas consultadas: MIT para React, Vite, Vitest, ESLint, typescript-eslint y plugin React; Apache-2.0 para TypeScript. No se añadió vite-plugin-pwa: manifest + icono bastan para preparar la estructura sin activar un service worker.


## F1-02 — completado (2026-12-06; D-039)

- [x] Preparar migración PostgreSQL inicial versionada en `supabase/migrations/`.
- [x] Separar tablas de emisor, autoridad, moneda, relaciones, eventos, transición, diseño, emisión, evidencia e inventario privado.
- [x] Traducir vocabularios cerrados y restricciones matemáticas/temporales seleccionadas sin cambiar los documentos conceptuales.
- [x] Añadir fixtures transaccionales para Andorra, Cuba, Ecuador, euro, XOF/XAF y peseta, con casos negativos.
- [x] Añadir servicio PostgreSQL 17 efímero y paso `test:db` a CI; no requiere credenciales ni proyecto externo.
- [x] Verificar localmente `npm run check` (lint, typecheck, 2/2 tests frontend y build).
- [x] Ejecutar/revisar CI con integración PostgreSQL 17.12. `Frontend CI` #28 (`47634124334`), commit `825e39c8d5e7f8e8de8a8277328e45b29b951ac6`, terminó `success` y registró que pasaron los seis casos más los rechazos de constraints.

**Resultado:** criterios de salida de F1-02 cumplidos. El primer intento CI #27 detectó una aserción ejecutada antes de insertar la transición peseta/euro; se corrigió y la ejecución #28 pasó. No modifica `DATA_MODEL.md` ni `VALIDATION_RULES.md`; los fixtures se revierten dentro de una transacción. No implementa autenticación/RLS ni integra `owner_id` con un proveedor. Wishlist y fotografías propias siguen aplazadas por D-033. V-05 y la unicidad temporal de códigos ISO quedan sin constraint más estricto hasta que la precisión conceptual permita expresarlo correctamente.
