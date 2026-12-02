# Mockups y comportamiento UX

## Estado

Se han revisado dos iteraciones conceptuales de la interfaz. Son prototipos de interacción, no una implementación ni un catálogo real. Las piezas, cifras y marcadores mostrados son datos ficticios.

## Navegación prevista

Pestañas principales exploratorias: Álbum, Mapa y Resumen. El producto completo podrá incorporar Buscar, Escáner, Importar/Exportar y Perfil/Ajustes.

## Álbum — requisitos confirmados

- Selector de país/emisor visible y fácil de localizar en la cabecera del álbum. La selección determina las piezas mostradas.
- Navegación conceptual: emisor → moneda → serie → piezas.
- Orden predeterminado por denominación (orden numérico/natural, no alfabético simple).
- Filtro de tipo: todas, monedas o billetes.
- Filtros de posesión: todas, las tengo, me faltan; posteriormente duplicados y wishlist.
- Los filtros y preferencias deben persistir por usuario y sincronizarse entre dispositivos; no pedir que se vuelvan a aplicar en cada visita.
- Piezas poseídas a color; piezas faltantes desaturadas/atenuadas.
- Control explícito «Lo tengo / Me falta» y cantidad visible cuando se posee más de una.
- Una pieza puede mostrarse con ilustración neutra si aún no hay imagen autorizada.

## Mapa

El prototipo con marcadores es únicamente demostrativo. La solución final debe estudiar países actuales, microestados, territorios dependientes, emisores históricos y uniones monetarias. No se ha decidido aún cómo representar estados desaparecidos ni cómo colorear progreso.

## Resumen

KPIs ilustrativos; las métricas definitivas dependerán del catálogo validado y de las reglas de completitud.

## Pendiente de validación

- Jerarquía visual y densidad de la página de álbum.
- Cómo presentar monedas comunes y monedas supranacionales.
- Selector de emisor cuando existan emisores históricos o territorios.
- Comportamiento en móvil y escritorio.
- Mapa final y leyenda.


## Prototipo visual interactivo reducido — 26/11/2026

Conforme a D-010, la siguiente entrega no es una simulación completa de la aplicación. Es una maqueta visual navegable para validar jerarquía, diseño, navegación y usabilidad.

### Recorrido que debe cubrir
Inicio/resumen → selector de emisor → moneda → serie → álbum → ficha de pieza.

### Interacciones que sí aportan valor
- Seleccionar emisor, moneda y serie.
- Cambiar entre «Lo tengo» y «Me falta».
- Ajustar una cantidad simple.
- Ver el progreso del álbum actualizarse.
- Buscar, filtrar y ordenar el conjunto de demostración.

### Elementos que no es necesario implementar
Alta y edición completas, importación/carga de ficheros, validaciones, procesos administrativos y simulación detallada de operaciones. No añadirlos por parecer funcionalidades del PRD: solo se incluirán si una prueba UX concreta los necesita.

### Criterios de diseño
- Móvil primero, cómodo con interacción táctil; escritorio también debe ser útil.
- Datos ficticios claramente reconocibles y placeholders neutros.
- La posesión se distingue visualmente; las piezas faltantes aparecen atenuadas.
- No usar imágenes monetarias de terceros sin derechos verificados (D-008).
- Sin persistencia: los cambios viven solo mientras la demo está abierta.


## Ampliación solicitada — mapamundi y billetes (26/11/2026)

- La navegación incluye una pestaña «Mapamundi» accesible en móvil y escritorio.
- El mapa de la demo destaca los emisores incluidos en los datos de muestra. Se usa Madagascar como ejemplo distante para que el usuario pueda valorar marcadores separados; no implica prioridad de catálogo ni una decisión sobre el alcance geográfico.
- Los billetes aparecen como una serie diferenciada dentro del flujo emisor → moneda → serie → álbum → ficha. Se emplean rectángulos neutros, no reproducciones monetarias.
- En esta iteración el mapa es esquemático, plano y no interactivo por país; el usuario debe validar si la representación es suficiente para la revisión UX.


## Alcance UX aprobado para V1 — F0-07 (2026-12-02; D-033)

### Navegación
- Navegación principal: Inicio, Álbum, Mapamundi, Buscar y Ajustes.
- El Mapamundi/globo se mantiene en V1 por decisión expresa. No se elimina ni se trata como una idea descartada.
- El globo inicial será una vista 3D sencilla para explorar emisores/contextos del catálogo y consultar una señal básica de cobertura/progreso. El mapa plano, capas históricas complejas, métricas configurables y visualizaciones avanzadas quedan para iteraciones posteriores.
- El mapa no será un requisito para completar tareas de colección y su fallo o falta de datos no impedirá usar el álbum.

### Álbum y búsqueda
- Jerarquía emisor → moneda → serie → pieza, con selector de emisor visible.
- Vistas cuadrícula y lista; orden natural por denominación; monedas, billetes o ambos.
- Filtros de posesión todas/tengo/me faltan, persistentes por usuario y sincronizados.
- Búsqueda global básica con resultados diferenciados por tipo de entidad.
- Piezas poseídas a color y faltantes atenuadas; placeholder neutro si no hay imagen con derechos compatibles.

### Ficha y posesión
- Ficha con información numismática disponible y distinción entre diseño/pieza y emisión.
- Alta/edición/eliminación manual de posesión; cantidad, año/emisión cuando proceda, conservación opcional según D-031 y notas privadas.
- No incluir en el primer alcance fotografías propias, adquisición, ubicación física ni valoración manual.
- La cantidad de ejemplares se muestra, pero el progreso cuenta diseños/piezas distintas, no ejemplares.

### Inicio y progreso
- KPIs limitados a datos disponibles y denominadores conocidos.
- Progreso por emisor, moneda y serie. Debe quedar claro qué parte del catálogo está incorporada; no extrapolar al catálogo mundial.
- No confundir una pieza ausente del catálogo con una pieza que el usuario no posee.

### Ajustes, privacidad y dispositivos
- Tema claro/oscuro, preferencias persistentes y experiencia móvil Android/escritorio.
- Datos privados por defecto y sincronizados entre dispositivos.
- Exportación/eliminación, RLS, Storage privado y backups/restauración son requisitos del producto y de operación previos a producción, no adornos opcionales.

### Evaluación responsive
El prototipo index.html contiene reglas responsive para escritorio y móvil (breakpoints de 850 y 390 px), pero F0-07 no ha ejecutado pruebas en dispositivos Android físicos ni una matriz de navegadores. Antes de dar por validada la UX de implementación habrá que probar tamaños pequeños, orientación, teclado, foco/contraste, navegación táctil, accesibilidad y rendimiento con un volumen representativo de catálogo.

### Limitaciones del prototipo actual
La demo es ficticia y no persistente; no representa autenticación, seguridad, sincronización, búsqueda global real, gestión completa de posesiones, exportación, eliminación, configuración, conservación ni valoración. Sus datos/contadores y filtros requieren corrección antes de reutilizarla como base de producto. No debe confundirse con una implementación validada.
