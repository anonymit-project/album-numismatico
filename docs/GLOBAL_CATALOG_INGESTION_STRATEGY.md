> **Estado documental (2026-12-25):** este documento conserva la motivación y los principios de alcance del catálogo mundial. Para evitar mantener tres especificaciones paralelas, las reglas operativas vigentes se consolidan en CATALOG_OPERATIONS.md y el contrato, conectores, staging y reconciliación técnica se especifican en GLOBAL_CATALOG_TECHNICAL_DESIGN.md. En caso de solapamiento, prevalecen esos dos documentos junto con DECISIONS.md (en particular D-001 y D-008). No tratar este texto como una especificación de implementación independiente.

# Estrategia de catálogo mundial escalable y autónomo

**Fecha:** 2026-12-25  
**Estado:** propuesta de arquitectura y reglas de producto; todavía no implementada en código ni en Supabase.

## 1. Decisión fundamental

El catálogo mundial no puede construirse investigando manualmente cada moneda ni dependiendo del conocimiento del propietario. Debe funcionar como un **sistema de descubrimiento, normalización, reconciliación y publicación de datos**, alimentado por fuentes externas identificadas.

No existe una única base pública, completa, neutral y reutilizable que cubra todas las monedas mundiales, históricas, variantes, billetes e imágenes. La automatización debe combinar registros internacionales, bancos centrales, casas de moneda, diarios oficiales, museos y catálogos especializados. Las fuentes pueden discrepar y muchas no permiten reutilizar sus imágenes.

Por tanto, el objetivo realista no es prometer «todas las monedas del mundo» desde el primer día, sino conseguir:
- un modelo universal que no dependa de España ni del euro;
- un proceso repetible para incorporar cualquier emisor;
- cobertura medible por universo y periodo;
- importación automática de datos respaldados por fuentes;
- una cola pequeña y explícita de conflictos, excepciones y revisiones;
- trazabilidad completa para corregir y actualizar sin rehacer el catálogo.

## 2. Delimitar el universo sin perder extensibilidad

No mezclar en una única cifra piezas de naturaleza distinta. Mantener ámbitos independientes y filtros combinables:

1. **Circulación:** monedas y billetes oficiales emitidos para circulación.
2. **Conmemorativas y colección oficiales:** moneda legal no destinada a circulación ordinaria, metales preciosos, series y carteras.
3. **Histórico/desmonetizado:** emisiones oficiales de autoridades y Estados históricos.
4. **Pruebas y ensayos:** piezas de prueba, patrones, ensayos y proyectos no circulantes.
5. **Variantes y errores:** variantes de cuño, marcas, fechas, estrellas, composición, canto y errores documentados.
6. **Medios de pago relacionados:** fichas, vales, emisiones locales o territoriales; siempre separados de moneda soberana oficial.
7. **Billetes:** catálogo propio de diseños, emisiones, series, firmas, fechas y variantes.

El usuario podrá elegir el ámbito de colección. No exigir que todos los usuarios cataloguen pruebas, errores o fichas para considerar completo el catálogo circulante.

## 3. Arquitectura de datos: cuatro capas

### A. Registro de emisores y autoridades
Entidad estable para país/territorio, Estado histórico, banco central, autoridad monetaria, casa de moneda y entidad emisora. Las fronteras y soberanías cambian: no usar el país actual como identidad histórica de una emisión.

Fuentes de referencia:
- ISO 3166 para códigos territoriales actuales e históricos cuando proceda (no es un catálogo de emisores).
- ISO 4217 para códigos monetarios y periodos de vigencia (no basta para monedas locales, unidades históricas o emisiones).
- Listas de miembros/emisores del BCE y Comisión Europea para euro.
- Bancos centrales, tesoros, casas de moneda y diarios oficiales para autoridad legal efectiva.

### B. Registro de monedas/unidades monetarias
Identificar unidad, subdivisiones, relación de conversión, periodo legal, circulación y sucesión monetaria. Una moneda puede ser compartida por varios emisores; un emisor puede usar varias monedas a lo largo del tiempo.

### C. Catálogo numismático canónico
Jerarquía conceptual:
- familia/serie;
- diseño;
- cara (anverso/reverso/canto);
- variante;
- emisión/lote/fecha/ceca;
- ejemplar o fotografía concreta.

Los billetes requieren atributos específicos (serie, firma, impresor, numeración, fecha, formato y variantes). No forzar su modelado como monedas.

### D. Evidencias y recursos
Cada dato importante debe conservar fuente, URL/identificador, entidad que publica, fecha de consulta, referencia de página/documento, fragmento o resumen verificable, método de extracción, licencia/condiciones y nivel de confianza. Las imágenes tienen procedencia, derechos y correspondencia facial independientes del dato histórico.

## 4. Ingesta automatizada: flujo objetivo

1. **Descubrimiento:** identificar emisores y autoridades a partir de registros de referencia y directorios mantenidos.
2. **Conectores por fuente:** APIs, feeds, catálogos descargables, páginas oficiales, documentos PDF y, cuando sea legal, OCR.
3. **Extracción:** obtener candidatos de denominación, fechas, autoridad, metal, dimensiones, diseño, caras, series y referencias.
4. **Normalización:** mapear vocabularios y unidades a un esquema canónico; preservar siempre el texto original.
5. **Resolución de entidades:** deduplicar diseños/emisiones con identificadores de fuente, rasgos y coincidencias; nunca fusionar solo por parecido visual.
6. **Validación automática:** reglas de fechas, cronología, denominaciones, composición, moneda, autoridad, cara, relaciones y duplicados.
7. **Confianza y publicación:** publicar automáticamente solo datos que superen umbrales explícitos y tengan evidencia suficiente; los conflictos pasan a revisión.
8. **Actualización incremental:** reconsultar fuentes según frecuencia, detectar cambios y conservar versiones/historial.
9. **Auditoría de cobertura:** comparar lo catalogado con inventarios/series oficiales de cada fuente, indicando qué se conoce, qué falta y qué no se puede verificar.

La IA puede extraer, clasificar, sugerir correspondencias y resumir documentos. **No puede inventar tipos, fechas, variantes, emisores ni imágenes para rellenar huecos.** Toda afirmación publicada debe enlazar a evidencia recuperable.

## 5. Niveles de confianza y cola de excepciones

- **A — Primaria confirmada:** disposición legal, banco central, casa de moneda, catálogo oficial o registro institucional directo.
- **B — Institucional secundaria:** museo, colección pública o publicación académica con identificación y procedencia.
- **C — Especializada:** catálogo numismático reconocido, con referencia localizable.
- **D — Comunidad/comercio:** candidato útil para descubrir piezas, no suficiente por sí solo para confirmar estatus legal o variante.
- **U — No resuelto:** conflicto, dato incompleto o fuente no recuperable.

No bloquear la ingesta mundial por cada duda menor: almacenar el candidato con estado pendiente y mantenerlo fuera de la vista como dato confirmado. La revisión humana se reserva para conflictos, fusiones dudosas, estatus legal, variantes raras, derechos y piezas sin fuente sólida.

## 6. Fuentes: estrategia por cobertura

No asumir que un sitio comercial o un agregador es fuente de verdad universal. Mantener un registro de conectores con:
- emisor/periodo/ámbito cubierto;
- campos que realmente proporciona;
- identificadores y formato;
- condiciones de acceso, licencia y límites de uso;
- fecha de última comprobación;
- calidad histórica y huecos conocidos.

Prioridad:
1. Bancos centrales, tesoros, casas de moneda, imprentas oficiales y diarios oficiales.
2. Organismos internacionales y registros normalizados.
3. Museos, bibliotecas y colecciones públicas digitalizadas.
4. Catálogos académicos/especializados.
5. Agregadores numismáticos y comunidades como fuentes de descubrimiento y contraste.

Las fuentes deben combinarse por periodo y emisor. No existe obligación de una sola fuente por país.

## 7. Imágenes y derechos: carril separado

La existencia de una imagen en una web oficial no concede automáticamente permiso de reproducción. El pipeline debe guardar:
- URL original y entidad titular;
- autor, si se declara;
- licencia o condiciones exactas;
- permiso solicitado/obtenido y alcance;
- resolución, formato, hash y fecha de descarga;
- cara, diseño, emisión y denominación representados.

Si no hay permiso suficiente, mostrar referencia/enlace o un placeholder; no descargar ni redistribuir. Las recreaciones sintéticas nunca se etiquetan como fotografías ni como reproducción exacta. La prioridad es fidelidad verificable, no rellenar porcentajes.

## 8. Métricas que sí significan cobertura

No usar un porcentaje global sin denominador. Por cada emisor, moneda, periodo y ámbito:
- diseños oficiales conocidos / diseños esperados según inventario de referencia;
- emisiones/fechas documentadas / emisiones enumeradas por fuente;
- caras identificadas / caras aplicables;
- variantes identificadas / variantes declaradas por catálogo;
- campos con evidencia primaria;
- imágenes con correspondencia comprobada;
- imágenes con derechos de uso acreditados;
- candidatos sin resolver y antigüedad de su última revisión.

Un 100% solo se declara respecto a un universo definido y una fuente/inventario que permita calcular el denominador. «No se conoce el total» debe ser un estado válido.

## 9. Plan de ejecución por etapas

### Etapa 0 — Fundamentos (antes de ampliar datos)
- Auditar el esquema actual y diseñar extensiones aditivas para variantes, fechas tipadas, series de billetes, autoridad/emisor histórico, fuentes y versiones.
- Crear contrato de importación canónico y pruebas de validación.
- Definir estados de publicación y niveles de confianza.
- No ejecutar migraciones hasta que el modelo pase revisión de compatibilidad y pruebas.

### Etapa 1 — Piloto controlado
Usar España (peseta + euro) para probar la amplitud histórica y un emisor extranjero con catálogo institucional digital bien estructurado para probar generalización. Incluir monedas y billetes. Medir cuánto trabajo manual queda.

### Etapa 2 — Euro y emisores actuales
Incorporar automáticamente diseños/emisiones ordinarias y conmemorativas desde fuentes BCE/Comisión y casas de moneda nacionales; verificar excepciones y derechos por emisor.

### Etapa 3 — Cobertura mundial circulante
Crear el registro de emisores/monedas actuales y conectores reutilizables. Priorizar países con datos oficiales estructurados. Importar lotes con evidencia y reconciliación automática.

### Etapa 4 — Histórico, colección y variantes
Ampliar por disponibilidad de fuentes. No prometer exhaustividad cuando los catálogos completos sean impresos, comerciales o no digitalizados.

### Etapa 5 — Operación continua
Tareas programadas para detectar nuevas emisiones, cambios de autoridad, nuevas conmemorativas y modificaciones de fuentes. Generar informes de novedades y excepciones; nunca publicar datos dudosos silenciosamente.

## 10. Criterio de éxito y autonomía

El sistema será operativo cuando incorporar un nuevo emisor consista principalmente en activar/configurar un conector, ejecutar importación, revisar excepciones y publicar un lote trazable; no en investigar manualmente moneda por moneda.

Objetivo de automatización: la mayor parte de los registros ordinarios actuales debe entrar sin intervención, reservando intervención humana para excepciones numismáticas, fuentes contradictorias, licencias y variantes especializadas. La proporción real debe medirse durante el piloto, no prometerse por adelantado.

**Decisión pendiente de implementación:** esta estrategia no autoriza cambios de esquema ni importaciones masivas. Primero debe convertirse en un diseño técnico de entidades, conectores, estados, contratos y pruebas, y probarse en una rama con datos de muestra.
