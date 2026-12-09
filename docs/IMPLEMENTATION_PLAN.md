# Plan técnico de implementación — Fase 1

**Estado:** plan inicial de trabajo, abierto a revisión por evidencia técnica. No amplía el alcance de V1 de D-033 ni modifica el modelo conceptual aprobado.

## Objetivo

Construir incrementalmente una PWA privada y sincronizada para dos o tres usuarios, priorizando el catálogo fiable y el ciclo de consulta/registro de posesiones. Presupuesto objetivo: 0 €; no contratar ni activar servicios de pago sin autorización específica.

## Arquitectura de partida recomendada

- **Frontend:** React + TypeScript + Vite. Aplicación cliente PWA, móvil primero, escritorio usable.
- **Hosting estático:** Cloudflare Pages Free, sin Functions en la primera versión si no son necesarias.
- **Backend:** Supabase (PostgreSQL y Auth), condicionado a mantener el uso dentro del plan Free y verificar región/condiciones al crear el proyecto.
- **Seguridad:** catálogo público de solo lectura para authenticated; inventario y preferencias privados con RLS por usuario. No exponer claves privilegiadas en cliente.
- **Globo:** D3-geo + geometrías Natural Earth locales, SVG/Canvas, sin tiles ni servicios cartográficos externos; el álbum debe seguir funcionando si el globo falla.
- **Calidad:** TypeScript, tests unitarios/de integración y CI en GitHub Actions. Instalación limpia con `npm ci`.

## Incrementos de implementación

### F1-00 — Preparación técnica y autorización (completado, 2026-12-04)
- [x] Registrar autorización expresa de inicio de Fase 1.
- [x] Traducir D-033/D-034 a incrementos verificables sin ampliar V1.
- [x] Identificar dependencias que deben resolverse antes de su implementación.
- [x] Verificar las condiciones públicas de partida de proveedores y toolchain.

### F1-01 — Fundación frontend y calidad (completado, D-038)
- Scaffold React + TypeScript + Vite, vistas, responsive, lint, typecheck, Vitest y CI.
- Lockfile v3 versionado; CI ejecuta `npm ci`.
- Criterio de salida: build reproducible y checks automáticos verdes; sin credenciales ni backend real.

### F1-02 — Esquema físico PostgreSQL (completado, D-039)
- Migraciones SQL versionadas, constraints, fixtures y pruebas de integración PostgreSQL 17.12.

### F1-03 — Autenticación y aislamiento privado (parcialmente implementado; D-040)
- [x] Google OAuth decidido con cuentas habituales.
- [x] FK `auth.users`, RLS por propietario y catálogo de solo lectura autenticada.
- [x] Pruebas PostgreSQL de aislamiento entre dos usuarios y rechazos de acceso indebido.
- [x] SDK `@supabase/supabase-js@2.120.0` integrado con cliente condicionado por variables de entorno.
- [x] Sesión persistente, renovación automática, recuperación de sesión y escucha de cambios.
- [x] Inicio Google OAuth y cierre de sesión.
- [x] Protección de la aplicación y estados sin configuración/configuración inválida/sesión ausente.
- [x] Pruebas unitarias de validación de configuración y bloqueo de claves privilegiadas.
- [ ] Crear/configurar proyecto Supabase con guía y acción del usuario; no hacerlo en esta iteración.
- [ ] Desactivar altas públicas y preaprovisionar identidades autorizadas.
- [ ] Validar OAuth/JWT/renovación/cierre de sesión reales antes de producción.
- Storage personal no aplica a V1 por D-033/D-039.

## Dependencias y decisiones aún abiertas

- **Autenticación:** método resuelto por D-040; la configuración externa y la prueba OAuth real siguen pendientes.
- **Cuentas/proyectos externos:** requieren guía y acción expresa del usuario.
- **Producción:** bloqueada hasta completar revisión de privacidad/proveedores, pruebas reales, exportación/eliminación y backups/restauración.
- **Modelo conceptual:** no se amplía; cualquier cambio requiere propuesta separada y aprobación.
- **Imágenes:** D-008 prevalece; placeholders por defecto.

