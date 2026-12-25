# Matriz de cobertura numismática — auditoría independiente

Corte: 2026-12-25. Rama: feature/visual-album-first-pass. PR #7 Draft, abierta y sin fusionar.

## Criterio de estado
- Completo: universo delimitado y contrastado con fuentes primarias; variantes, emisiones y caras aplicables identificadas.
- Parcial: hay registros, pero faltan periodos, diseños, variantes, emisiones, caras o verificación.
- Pendiente de investigación: universo no delimitado/contrastado.
- No aplicable: atributo que no corresponde.

Diseño, emisión, año, variante, cara e imagen son entidades conceptualmente distintas. Una denominación no equivale a un diseño.

## 1. Inventario real de Supabase
Consulta directa: 68 diseños, 245 emisiones, 60 imágenes, 71 caras de diseño y 2.404 evidencias. No hay diseños de billetes. España: 52 diseños EUR/229 emisiones y 16 diseños ESP/16 emisiones. Las ocho denominaciones ordinarias de peseta solo tienen un diseño y una emisión de 2000 cada una. Hay ocho diseños/emisiones adicionales de 2.000 pesetas entre 1994 y 2001.

La FNMT describe su catálogo Moneda Española 1868–2024 como 2.100 monedas clasificadas, 1.016 tipos, 1.834 variantes/defectos/errores, 758 monedas de colección, 53 pruebas, 90 ensayos y 538 disposiciones/documentos. Frente a ese universo, los 16 diseños ESP actuales no demuestran cobertura histórica.

## 2. Peseta española — monedas

| Periodo / grupo | Universo a catalogar | Supabase | Estado |
|---|---|---:|---|
| Gobierno provisional y primeras emisiones, desde 1868/1869 | Todas las denominaciones, valores fraccionarios, alegorías, escudos, fechas y cecas | Sin diseños identificados | Pendiente de investigación |
| Alfonso XII y Alfonso XIII | Todas las denominaciones, retratos, bustos, escudos, metales, años y variantes | Sin diseños identificados | Pendiente de investigación |
| Segunda República | Emisiones oficiales, variantes y emisiones extraordinarias | Sin diseños identificados | Pendiente de investigación |
| Guerra Civil | Emisiones de autoridades/territorios y medios de pago; separar monedas oficiales de fichas y vales | Sin diseños identificados | Pendiente de investigación |
| Estado español / Franco | Todas las denominaciones, retratos, escudos, leyendas, aleaciones y años | Sin diseños identificados | Pendiente de investigación |
| Juan Carlos I y transición | Series, retratos, escudos, cambios de diseño, valores y años | 8 diseños finales (1, 5, 10, 25, 50, 100, 200 y 500 ptas), todos con emisión 2000 | Parcial e insuficiente |
| Plata, colección y emisiones especiales | 2.000 ptas, metales preciosos, carteras, pruebas, ensayos y emisiones no circulantes | 8 diseños de 2.000 ptas (1994–2001) | Parcial |
| Variantes, errores y falsas de época | Diferenciar variante de cuño, error, ensayo, falsa de época y emisión oficial | No identificados | Pendiente de investigación |

La lista anterior describe el contenido actual de la base, no el universo histórico. Los periodos son agrupaciones de investigación, no series homogéneas.

## 3. Peseta española — billetes

| Periodo | Universo | Diseños en Supabase | Estado |
|---|---|---:|---|
| Banco de España, desde 1874 hasta Guerra Civil | Más de 50 emisiones históricas según BDE; todas las denominaciones, fechas, firmas, series, numeraciones, grabadores y cambios | 0 | Pendiente de investigación |
| Guerra Civil | Emisiones del Banco de España, autoridades territoriales, emisiones locales y vales; clasificar emisor y curso legal | 0 | Pendiente de investigación |
| Banco de España / FNMT, 1940–2002 | Emisiones desde la primera fabricación FNMT en 1940; retratos, monumentos, firmas, series, fechas y variantes | 0 | Pendiente de investigación |
| Pruebas, especímenes y billetes no circulados | Muestras, pruebas, anulados y piezas de colección diferenciadas | 0 | Pendiente de investigación |

## 4. Euros españoles

| Grupo | Universo | Estado actual |
|---|---|---|
| Circulación ordinaria | Ocho denominaciones; caras nacionales y comunes; generaciones, retratos, mapas comunes y años | Parcial. La consulta devuelve entre 2 y 4 diseños por denominación según valor, pero no existe matriz exhaustiva denominación × periodo × cara × año |
| Conmemorativas de 2 € | Todas las caras nacionales, emisiones conjuntas, años y reversos comunes aplicables | Parcial. Consulta actual: 33 diseños y 54 emisiones; cifras históricas previas de 29/32 requieren reconciliación por IDs |
| Monedas de colección | Plata, oro, valores no ordinarios y emisiones no destinadas a circulación | Pendiente de investigación |
| Reversos comunes | Diseño UE-15 y mapa ampliado, por denominación y fecha de aplicación | Parcial |

No inferir año de acuñación, emisión, impresión o circulación a partir del campo year: actualmente es un entero sin tipología temporal.

## 5. Otros emisores del euro

La matriz debe incluir los siguientes emisores y entidades con derecho de emisión, y comprobar en cada caso la fecha efectiva de adopción/acuerdo, series nacionales, cambios de jefe de Estado, monedas conmemorativas, colección y reversos comunes.

| Emisor | Diseños nacionales | Variantes/cambios | 2 € conmemorativos | Colección/no circulante | Estado |
|---|---|---|---|---|---|
| Alemania | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Andorra | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Austria | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Bélgica | Pendiente | Series y monarcas por verificar | Pendiente | Pendiente | Pendiente de investigación |
| Bulgaria | Pendiente; verificar adopción/emisiones 2026 | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Chipre | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Croacia | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Eslovaquia | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Eslovenia | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| España | Véase sección 4 | Véase sección 4 | Véase sección 4 | Véase sección 4 | Parcial |
| Estonia | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Finlandia | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Francia | Pendiente | Cambios de 1 € y 2 € desde 2022 por detallar | Pendiente | Pendiente | Pendiente de investigación |
| Grecia | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Irlanda | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Italia | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Letonia | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Lituania | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Luxemburgo | Pendiente | Cambios de retrato por verificar | Pendiente | Pendiente | Pendiente de investigación |
| Malta | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Mónaco | Pendiente | Cambios de soberano y series por verificar | Pendiente | Pendiente | Pendiente de investigación |
| Países Bajos | Pendiente | Cambios de monarca por verificar | Pendiente | Pendiente | Pendiente de investigación |
| Portugal | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| San Marino | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente de investigación |
| Ciudad del Vaticano | Pendiente | Pontífices y sede vacante por verificar | Pendiente | Pendiente | Pendiente de investigación |

Es un ámbito de auditoría, no una afirmación de que todos los emisores tengan idéntico estatus o volumen en cada año. Los microestados requieren tratamiento específico de acuerdos y cecas.

## 6. Modelo de datos — evaluación inicial

El esquema separa catalog_design, catalog_issue, design_side y catalog_image; permite vincular una emisión a un diseño y asociar anverso/reverso. Es una base válida, pero presenta límites relevantes:

1. catalog_design solo tiene un obverse_side_id y un reverse_side_id. No expresa limpiamente múltiples variantes de una cara sin duplicar diseño o crear ambigüedad.
2. No hay entidad explícita de variante ni relaciones tipadas por cara, cuño, ceca, leyenda, retrato o periodo.
3. catalog_issue.year no distingue acuñación, emisión, impresión, puesta en circulación ni curso legal.
4. No hay modelo específico de series de billetes, firmas, numeración, impresor, grabador, fecha de impresión o espécimen.
5. series es texto libre; no sustituye un modelo tipado de series/firmas.
6. Las caras comunes pueden compartirse mediante design_side_id, pero su aplicabilidad debe restringirse por denominación, moneda y periodo.
7. No se observan atributos completos de canto, peso, composición por capas, orientación ni tiradas por ceca/variante.
8. No se distingue mediante taxonomía formal moneda oficial, prueba, ensayo, error, falsa de época, ficha, vale o emisión local.

Recomendación no aplicada: evolución aditiva y compatible con entidades catalog_variant, fechas tipadas/eventos de emisión, asociación cara-emisión-variante y series de billetes/firmas. Mantener tablas y claves actuales, backfill trazable y pruebas; no ejecutar DDL hasta aprobar el modelo. No se ha modificado Supabase.

## 7. Auditoría visual — estado demostrado

- 60 imágenes/60 URL y 71 caras de diseño en la base.
- Evidencia verified significa que la evidencia fue revisada; no demuestra inspección física actual, resolución adecuada ni permiso de reproducción.
- La cifra anterior de 104/136 posiciones cubiertas describe el catálogo parcial existente, no exhaustividad histórica.
- No se ha inspeccionado físicamente el conjunto de 60 recursos ni validado el frontend en navegador durante esta auditoría.
- Procedencia institucional, atribución y verificación numismática no equivalen a licencia de reproducción.

## 8. Fuentes principales

1. Banco de España, Historia de la peseta: https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/historia-peseta/
2. FNMT, Historia de la peseta: https://www.fnmt.es/es/historia-de-la-peseta
3. FNMT, Moneda Española 1868–2024 (catálogo de tipos, variantes, pruebas, ensayos y colección): https://tienda.fnmt.es/fnmttv/fnmt/es/Productos/Artes-Gr%C3%A1ficas/Libro-%22Moneda-Espa%C3%B1ola-1868-2024%22/p/91302107
4. FNMT, moneda de colección: https://www.fnmt.es/es/productos-y-servicios/moneda-y-billetes/moneda-de-coleccion
5. BCE, monedas euro: https://www.ecb.europa.eu/euro/coins/html/index.en.html
6. Comisión Europea, caras nacionales: https://economy-finance.ec.europa.eu/euro/euro-coins-and-notes/euro-coins/national-sides-euro-coins_en
7. Comisión Europea, tipos, reversos comunes y reglas de cambio: https://economy-finance.ec.europa.eu/euro/euro-coins-and-notes/euro-coins/types-euro-coins_en
8. BCE, monedas conmemorativas de 2 €: https://www.ecb.europa.eu/euro/coins/comm/html/index.en.html

## 9. Próximos pasos verificables

**Actualización 2026-12-25:** iniciado el inventario documental de monedas de peseta en `docs/PESETA_COIN_INVENTORY.md`, con fuentes FNMT/Banco de España y separación explícita entre tipos circulantes, pruebas, variantes, errores, falsas de época y medios de pago locales. Es un inventario inicial, no exhaustivo.

1. Obtener y estructurar el índice de tipos/variantes del catálogo FNMT 1868–2024; contrastar entradas con decretos, órdenes y documentos oficiales.
2. Reconstruir las más de 50 emisiones de billetes desde 1874 con Banco de España, incluyendo firmas, series y fechas.
3. Reconciliar los 33 diseños/54 emisiones actuales de 2 € con los recuentos previos, por IDs y evidencias.
4. Crear matrices por emisor europeo y año con BCE, Comisión y diarios oficiales.
5. Diseñar el modelo aditivo de variantes y fechas tipadas antes de poblar variantes ambiguas.
6. Inspeccionar todas las imágenes por URL, dimensiones y cara; validar navegador cuando exista herramienta gráfica.

Conclusión: pesetas = parcial/incompleta; billetes españoles = pendiente; euros españoles = parcial; demás emisores = pendiente; exhaustividad global = no demostrada.
