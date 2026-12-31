# Álbum numismático

Aplicación web progresiva (PWA) para catalogar monedas y billetes actuales e históricos y gestionar colecciones privadas con una experiencia visual de álbum de cromos.

> **Estado:** Fase 1 iniciada (D-036), tras el cierre formal de Fase 0 (D-035). El prototipo UX desechable se conserva en `prototype/index.html`; la aplicación React es una fundación técnica, todavía sin catálogo ni backend.

## Objetivos

- Consultar un catálogo fiable de piezas, organizado por emisor, moneda y emisiones.
- Registrar posesiones, cantidades, años, duplicados y piezas buscadas.
- Ver lo que se tiene a color y lo que falta atenuado.
- Consultar progreso y estadísticas; más adelante, explorar colecciones en mapa.
- Importar y exportar inventarios.
- Sincronizar colecciones privadas entre dispositivos.

El catálogo crecerá progresivamente: no se promete exhaustividad mundial desde el MVP. La fiabilidad, trazabilidad y licencia de los datos e imágenes prevalecen sobre la amplitud.

## Alcance inicial acordado

MVP previsto para 2 usuarios: España (pesetas y euros, incluidas conmemorativas) y un conjunto pequeño de emisores adicionales; álbum visual, marcado de posesión/cantidad, importación Excel/CSV y estadísticas básicas. La app será PWA, móvil primero, con escritorio útil para importaciones. Presupuesto objetivo: 0 €.

## Estado actual

- Fase 0 está cerrada y Fase 1/MVP está iniciada por autorización expresa (D-036).
- Prototipo visual responsive conservado en `prototype/index.html`, separado de la aplicación React. Sigue siendo una demo ficticia y no persistente.
- Mockups conceptuales revisados: Álbum, Mapa y Resumen.
- Requisitos y decisiones de producto se documentan en `docs/`.
- La investigación documental está consolidada. La implementación avanza por incrementos; ver `docs/STATE.md`, `docs/BACKLOG.md` y `docs/IMPLEMENTATION_PLAN.md`.

## Cómo trabajar

1. Leer `AGENTS.md` y `docs/STATE.md` antes de cada tarea.
2. Tratar `docs/PRD.md` y `docs/DECISIONS.md` como requisitos y decisiones vigentes.
3. Trabajar directamente en `main` por defecto; usar ramas temporales solo cuando exista una razón concreta y revisar su integración antes de cerrar el trabajo.
4. Mantener el alcance V1 aprobado en D-033; no contratar servicios, activar facturación ni desplegar sin autorización específica.
5. Verificar documentación oficial para precios, cuotas, APIs, versiones y licencias.
6. Al cerrar cada iteración, actualizar STATE, DECISIONS y BACKLOG y dejar instrucciones de continuación.
7. **Cierre de cada chat:** terminar con una pregunta concreta o con un prompt de relevo autosuficiente, conforme a `AGENTS.md`.

## Documentación

- [Política de trabajo](AGENTS.md)
- [Requisitos del producto (PRD)](docs/PRD.md)
- [Estado actual](docs/STATE.md)
- [Registro de decisiones](docs/DECISIONS.md)
- [Modelo de datos](docs/DATA_MODEL.md)
- [Fuentes y licencias del catálogo](docs/CATALOG_SOURCES.md)
- [Backlog](docs/BACKLOG.md)
- [Mockups y comportamiento UX](docs/MOCKUPS.md)
- [Privacidad y RGPD](docs/PRIVACY.md)
- [Historial de cambios](docs/CHANGELOG.md)

## Desarrollo

Requisitos locales: Node.js 26.13.1 (o una versión compatible con Vite 8: 20.19+ o 22.12+) y npm 10.9+.

```bash
npm ci
npm run dev
npm run check
```

La fundación usa React 19.3.1, TypeScript 6.0.3, Vite 8.4.1, Vitest 5.1.2 y ESLint 10.16.0. Las dependencias directas están fijadas a versiones exactas y `package-lock.json` fija el árbol transitivo; CI instala con `npm ci` (D-038).

El prototipo UX original se conserva sin cambios en `prototype/index.html`; contiene datos ficticios y no forma parte de la aplicación React. La nueva aplicación no incluye registros de catálogo de demostración.

La estructura PWA incluye `public/manifest.webmanifest` e icono propio. No se registra service worker ni se activa caché/offline en esta iteración.

## Esquema PostgreSQL (F1-02)

Las migraciones versionadas están en `supabase/migrations/`. La prueba de integración necesita PostgreSQL local accesible por `PGHOST`, `PGPORT`, `PGDATABASE` y `PGUSER` y se ejecuta con `npm run test:db`. En GitHub Actions se levanta una instancia efímera PostgreSQL 17 y se ejecuta la misma migración y el mismo script. Los fixtures se revierten al terminar.

## Publicar en Cloudflare

`npm run build && npm run deploy` publica `dist/` como el Worker `album-numismatico`. El acceso se controla con el inicio de sesión de Google. Requiere `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`. El build necesita las variables `VITE_SUPABASE_*`.

Con el secreto `CLOUDFLARE_API_TOKEN` en GitHub Actions, `.github/workflows/publish.yml` publica solo en cada push a `main` o a `claude/project-thread-lpk8am`.
