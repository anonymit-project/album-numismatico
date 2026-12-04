# Álbum numismático

Aplicación web progresiva (PWA) para catalogar monedas y billetes actuales e históricos y gestionar colecciones privadas con una experiencia visual de álbum de cromos.

> **Estado:** Fase 1 iniciada (D-036), tras el cierre formal de Fase 0 (D-035). Existe un prototipo UX desechable en `index.html`, autorizado por D-009/D-010; no es el producto ni supone el inicio de Fase 1.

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

- Fase 0 está cerrada documentalmente; Fase 1/MVP no ha comenzado ni está autorizada.
- Prototipo visual responsive en `index.html`, publicado mediante GitHub Pages según confirmación del usuario y compartido para recibir feedback; sin backend ni persistencia. La revisión UX queda diferida y no bloquea el cierre documental de Fase 0; siguen pendientes la prueba propia en Android/escritorio y el análisis del feedback cuando llegue.
- Mockups conceptuales revisados: Álbum, Mapa y Resumen.
- Requisitos y decisiones de producto se documentan en `docs/`.
- La investigación documental de fuentes y licencias está consolidada; la implementación y validación técnica siguen pendientes de autorización para Fase 1. Ver `docs/STATE.md` y `docs/BACKLOG.md`.

## Cómo trabajar

1. Leer `AGENTS.md` y `docs/STATE.md` antes de cada tarea.
2. Tratar `docs/PRD.md` y `docs/DECISIONS.md` como requisitos y decisiones vigentes.
3. Trabajar directamente en `main` por defecto; usar ramas temporales solo cuando exista una razón concreta y revisar su integración antes de cerrar el trabajo.
4. No introducir código de producto ni iniciar Fase 1/MVP sin autorización expresa e independiente del usuario.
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

El prototipo UX se abre directamente como fichero HTML, sin instalación ni compilación. Esto no establece stack para el MVP; se decidirá durante Fase 1, únicamente tras su autorización expresa.
