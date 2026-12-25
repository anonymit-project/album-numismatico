# Estrategia operativa del catálogo numismático mundial

**Fecha:** 2026-11-30  
**Rama:** `research/source-automation-2026-11`  
**Estado:** estrategia conceptual aprobada; Fase 0 abierta.  
**Decisiones relacionadas:** D-008, D-021, D-023 y D-024.

## 1. Objetivo y límites

Definir cómo crecerá un catálogo propio de monedas y billetes con ambición mundial progresiva, sin prometer exhaustividad ni exigir completar el mundo antes del MVP.

Esta estrategia fija las reglas operativas de cobertura, procedencia, verificación y revisión. El contrato técnico y los mecanismos de conectores se especifican en GLOBAL_CATALOG_TECHNICAL_DESIGN.md; este documento sigue siendo la referencia para políticas de operación y aceptación. Ninguno de ambos autoriza por sí solo cambios de esquema o publicación en producción.

Principios:
- El catálogo consolidado es propio; ninguna fuente externa tiene autoridad única.
- La calidad, identidad y procedencia prevalecen sobre el volumen bruto.
- Los metadatos pueden existir sin imágenes; D-008 gobierna íntegramente la reutilización visual.
- La cobertura y la verificación son dimensiones distintas.
- La ampliación es incremental y puede avanzar a distinta profundidad por emisor, moneda, familia o emisión.

## 2. Taxonomía y cobertura

### 2.1 Niveles del catálogo

La planificación de cobertura distingue siete niveles conceptuales:
1. **Emisores:** entidades actuales e históricas con atribución acreditada.
2. **Monedas:** unidades monetarias vigentes, históricas o compartidas.
3. **Familias y series:** conjuntos de piezas relacionados histórica o numismáticamente.
4. **Diseños:** identidad visual formada por la combinación de caras, conforme a D-002 y D-015.
5. **Emisiones:** emisiones concretas con sus atributos, fechas y responsabilidades cuando estén documentadas.
6. **Piezas:** denominaciones y tipos de moneda o billete del catálogo.
7. **Variantes:** diferencias identificables y relevantes para el coleccionista.

Estos niveles sirven para medir y planificar cobertura; no crean por sí mismos nuevas entidades ni alteran `DATA_MODEL.md`. Su correspondencia exacta con las entidades del modelo debe mantenerse explícita al desarrollar futuros trabajos.

### 2.2 Estados de cobertura

Cada ámbito evaluado puede describirse con uno de estos estados:
- `not_assessed`: no evaluado.
- `identified`: existencia identificada.
- `skeleton`: estructura básica registrada.
- `partial`: cobertura parcial conocida o con lagunas.
- `reviewed`: alcance conocido revisado con criterios documentados.
- `high_coverage`: cobertura amplia respecto de un alcance definido, sin afirmar exhaustividad.
- `blocked`: existen obstáculos relevantes documentales, técnicos o de derechos.

Los estados se aplican de forma independiente a cada nivel y ámbito; no se heredan automáticamente de un emisor a sus monedas o emisiones. Deben acompañarse de fecha de evaluación, alcance y explicación de lagunas cuando sea posible.

No equivalen a `verification_status` de las afirmaciones. Una familia puede tener cobertura parcial y contener algunas afirmaciones verificadas; una ficha identificada puede seguir sin verificación suficiente.

Los criterios operativos aprobados para ambos estados se detallan en la sección 14. No se utilizan porcentajes universales ni se confunde cobertura con verificación de afirmaciones.

## 3. Arquitectura lógica de fuentes

Se distinguen cinco clases, sin jerarquía universal automática:

1. **Identificadores y vocabularios generales:** ISO 4217, ISO 3166, Wikidata y sistemas equivalentes. Ayudan a identificar y normalizar; no prueban por sí solos soberanía, uso, curso legal ni competencia emisora.
2. **Fuentes institucionales primarias:** legislación, boletines oficiales, bancos centrales, autoridades emisoras y organismos monetarios. Se priorizan para hechos jurídicos y responsabilidades institucionales.
3. **Datasets especializados:** conjuntos de datos numismáticos abiertos con licencia compatible, alcance conocido y contenido auditable. Son complementos, no autoridades únicas.
4. **Referencias auxiliares:** museos, bibliografía académica, catálogos especializados y comunidades. Sirven para descubrir, contrastar o documentar provisionalmente.
5. **Curación propia:** investigación, normalización, correspondencias y decisiones documentadas del catálogo.

La autoridad de una fuente depende del atributo y del hecho concreto. Una fuente normativa puede acreditar curso legal, pero no necesariamente peso o diámetro; un catálogo técnico puede ser mejor para dimensiones, pero no para la competencia legal de emisión.

La evaluación de cada candidato debe distinguir licencia del software, licencia de la base de datos, derechos de contribuciones y derechos de imágenes/diseños. La disponibilidad pública no equivale a permiso de reutilización.

## 4. Aceptación y auditoría

La aceptación se realiza en tres planos independientes:

### 4.1 Fuente
Registrar identidad del responsable, alcance, tipo, licencia y derechos conocidos, procedencia, localizadores, idioma, fecha de consulta, mantenimiento, disponibilidad y limitaciones. La evaluación de licencia debe cubrir el contenido que se pretende reutilizar, no solo el repositorio o su software.

La ficha operativa de auditoría incluirá como mínimo: identificación y responsable; URL/identificador; clase y alcance (emisores, monedas, periodos y materiales); licencia y derechos por tipo de contenido; fecha de consulta y versión/estado observado; mantenimiento conocido; disponibilidad y dependencias; calidad, granularidad y limitaciones; decisión (aceptada, condicionada o rechazada) y justificación; incidencias; responsable de revisión y próxima fecha prevista. La aceptación de una fuente no implica aceptar todas sus afirmaciones ni todos sus contenidos.

### 4.2 Afirmación
Comprobar que la fuente respalda exactamente el atributo y el ámbito indicados; conservar literal original y normalización; registrar precisión temporal, localizador y estado de verificación. Aplicar las reglas de `VALIDATION_RULES.md`, incluidas V-01–V-09.

### 4.3 Registro consolidado
Comprobar identidad y tipo de entidades, relaciones, compatibilidad temporal, duplicados, conflictos y procedencia. La falta de evidencia suficiente suele mantener el registro provisional o generar advertencia; no debe convertirse en una afirmación inventada.

La auditoría periódica de fuentes debe observar disponibilidad, cambios de estructura, mantenimiento, alcance, licencias/condiciones y calidad. Una fuente inactiva no invalida automáticamente hechos históricos que documentó.

No se define una puntuación numérica universal de confianza ni una jerarquía automática de fuentes.

## 5. Flujo conceptual de ingesta y staging

Toda incorporación externa pasa conceptualmente por estas etapas:

1. **Captura:** identificar fuente, versión o estado observado, fecha, alcance y localizador.
2. **Staging:** conservar la representación original sin alterarla.
3. **Normalización:** producir una representación alineada con el modelo propio, conservando el vínculo al original y las reglas aplicadas.
4. **Correspondencia y deduplicación:** proponer entidades coincidentes sin fusionar automáticamente registros ambiguos.
5. **Validación:** aplicar vocabularios, reglas estructurales y temporales.
6. **Conflictos y revisión:** conservar evidencias incompatibles y resolverlas con intervención documentada.
7. **Aceptación:** incorporar al catálogo consolidado solo la información que supere los criterios correspondientes; lo provisional puede permanecer identificado como tal.

El staging conserva como mínimo dos perspectivas: dato original de la fuente y dato normalizado propuesto. Debe distinguir altas, actualizaciones, correcciones, posibles duplicados y conflictos. Una actualización de fuente genera una propuesta revisable; no sobrescribe automáticamente una afirmación verificada.

Este flujo es una especificación conceptual, no autorización para implementar importadores ni automatizaciones.

## 6. Procedencia y conflictos

La trazabilidad se asocia a la afirmación concreta, no solo a la ficha. Debe permitir reconstruir fuente, versión/consulta, localizador, valor original, normalización, actividad o método, revisión y cambios.

Reglas:
- No sobrescribir silenciosamente afirmaciones verificadas.
- Conservar evidencias incompatibles y marcar la afirmación como `disputed` cuando proceda.
- Distinguir error, dato antiguo, diferencia de alcance y dato incompleto.
- Resolver según la naturaleza del atributo, jurisdicción, periodo y alcance de la fuente.
- Registrar la justificación, responsable/actividad y fecha de resolución.
- Mantener historial y enlaces entre afirmaciones sustituidas y sucesoras.
- No deduplicar solo por similitud de nombre, denominación, año o imagen: dos registros pueden ser emisiones o variantes distintas.

La resolución puede concluir que dos fuentes describen hitos diferentes (por ejemplo, autorización y circulación), que una tiene alcance jurisdiccional distinto o que una contiene un error. La elección no se hace por precedencia automática de una clase de fuente.

## 7. Derechos de datos, textos e imágenes

Evaluar por separado:
- **Datos estructurados:** licencia de la base/contenido y derechos de terceros.
- **Textos y descripciones:** permiso de reutilización o redacción original propia.
- **Fotografías:** licencia individual, autoría, atribución y condiciones.
- **Diseño monetario representado:** derechos y restricciones aplicables al diseño, independientes de la licencia fotográfica.

Una licencia CC BY o MIT declarada para un repositorio no demuestra que cada dato, contribución o imagen esté cubierto. Tampoco una licencia de fotografía autoriza necesariamente la reproducción del diseño monetario.

Aplicación:
- D-008 prevalece sin excepciones.
- No contactar con titulares para solicitar permisos particulares.
- Ante ambigüedad, no incorporar el material; conservar, si resulta útil, una referencia bibliográfica/enlace.
- Priorizar metadatos; admitir fichas sin imagen y placeholders neutros.
- No descargar ni importar imágenes por defecto.

## 8. Métricas de cobertura y calidad

No se publicará un único porcentaje de «cobertura mundial»: no existe un denominador fiable que enumere todas las emisiones y variantes que han existido.

Medir por separado:
- **Geografía e identidad:** emisores identificados, evaluados y documentados.
- **Monedas:** monedas vigentes e históricas identificadas y documentadas.
- **Profundidad numismática:** familias, diseños, emisiones, piezas y variantes registradas por ámbito.
- **Calidad de evidencia:** afirmaciones verificadas, parcialmente verificadas, no verificadas y disputadas.
- **Procedencia:** afirmaciones con fuente y localizador identificables.
- **Derechos:** recursos con derechos evaluados y aptos para el uso previsto.
- **Salud operativa:** duplicados y conflictos pendientes, fuentes sin revisar, propuestas pendientes y antigüedad de revisiones.

Toda tasa o porcentaje debe declarar numerador, denominador, ámbito y fecha. Si el denominador es solo el conjunto de elementos identificados, debe decirlo expresamente; no presentarlo como porcentaje de todas las emisiones existentes.

La ausencia de imagen no es por sí sola un defecto de calidad ni reduce la cobertura de metadatos. Puede medirse como indicador descriptivo independiente.

## 9. Crecimiento progresivo

El catálogo crecerá por unidades de cobertura independientes, sin exigir que todos los emisores alcancen la misma profundidad. Una región puede tener emisiones ampliamente documentadas mientras otra conserva solo un esqueleto de emisores y monedas.

Etapas orientativas:
- **A — Esqueleto mundial:** identificar emisores, monedas y relaciones históricas.
- **B — Cobertura institucional:** incorporar familias, series y emisiones respaldadas por fuentes.
- **C — Enriquecimiento especializado:** añadir atributos técnicos, diseños, tiradas y complementos auditados.
- **D — Profundización histórica:** investigar periodos y entidades con documentación dispersa.
- **E — Mejora continua:** corregir, completar y ampliar según lagunas y necesidades.

Son etapas de trabajo, no puertas secuenciales globales: pueden coexistir en ámbitos diferentes. La prioridad considerará relevancia, disponibilidad/calidad de evidencia y coste de investigación/mantenimiento. Ninguna etapa exige completar el catálogo mundial antes del MVP.

## 10. Costes y mantenimiento

Se mantiene el presupuesto objetivo de 0 €. Priorizar fuentes públicas con condiciones compatibles, procesos por lotes y curación selectiva. No introducir servicios de pago para resolver problemas que puedan abordarse razonablemente con revisión y procesamiento controlado.

El coste económico cero no significa coste operativo cero: la investigación, revisión, auditoría, almacenamiento y mantenimiento consumen tiempo y pueden depender de cuotas gratuitas o condiciones cambiantes. Antes de cualquier implementación se deberán verificar límites, almacenamiento, frecuencia permitida, disponibilidad, cambios de licencia y posibles costes indirectos.

La revisión se priorizará por volatilidad y valor. Como calendario inicial orientativo, sujeto a ajuste tras observar cada fuente:
- **Alta volatilidad:** trimestral (por ejemplo, fuentes de emisiones recientes y avisos institucionales).
- **Volatilidad media:** semestral (catálogos institucionales con actualizaciones periódicas).
- **Baja volatilidad:** anual (catálogos históricos y bibliografía estable).

No son garantías de actualización ni automatizaciones. Se adelanta la revisión ante cambios de licencia/condiciones, estructura o API, incidencias de disponibilidad, conflictos relevantes o cambios de alcance. La desaparición de una fuente no invalida automáticamente los hechos históricos que documentó; se registra la incidencia y se conserva la referencia/procedencia disponible.

## 11. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Confundir cobertura con exhaustividad | Estados por ámbito y métricas con denominador explícito |
| Licencia del repositorio confundida con licencia de todo el contenido | Auditoría de datos, contribuciones, textos, fotografías y diseños por separado |
| Duplicación o fusión errónea | Correspondencias propuestas y revisión de identidad; no deduplicar solo por similitud |
| Conflictos históricos | Evidencia por afirmación, alcance temporal/jurisdiccional y resolución trazable |
| Dependencia de una fuente | Arquitectura multicapa y referencias independientes |
| Sobrecarga de mantenimiento | Actualización selectiva y priorizada |
| Cuotas gratuitas o condiciones cambiantes | Verificación antes de implementar y alternativa manual |
| Apariencia de catálogo completo con lagunas desconocidas | Declarar alcance conocido y limitaciones; evitar porcentajes mundiales engañosos |
| Ausencia de imágenes | Separar cobertura de metadatos e imágenes y usar placeholders |

## 12. Pendientes explícitos de Fase 0

Antes de diseñar una implementación física quedan por decidir o validar:
- Priorizar las siguientes tareas de Fase 0 y, cuando proceda, contrastar estos criterios con ámbitos numismáticos reales. Los criterios de cobertura, el registro documental y la correspondencia conceptual se han concretado en la sección 14.
- Plantilla operativa de evaluación de licencia y derechos por contenido.
- La política de priorización, revisión humana y escalabilidad se concreta en la sección 15 (F0-04; D-030).
- Verificación de costes/cuotas de cualquier servicio concreto cuando se evalúe infraestructura.

Estos pendientes no invalidan la estrategia aprobada ni autorizan a saltar a implementación.

## 13. Resolución

El usuario aprobó P1–P9 íntegramente el 2026-11-27, sin modificaciones ni observaciones. Se consolidan como estrategia operativa conceptual del catálogo mundial progresivo. D-008, D-021 y D-023 permanecen vigentes; D-001–D-023 no se alteran. Fase 0 continúa abierta.


## 14. Criterios operativos de cobertura y auditoría — aprobados el 2026-11-30 (P10–P14)

### 14.1 Estados `reviewed` y `high_coverage`

Los estados se asignan explícitamente a un ámbito y nivel de cobertura. No se heredan de un emisor a sus monedas, emisiones u otros ámbitos y no sustituyen el estado de verificación de las afirmaciones.

**`reviewed`** requiere que se cumplan todos estos criterios:
1. Alcance delimitado: nivel, entidades/ámbito, periodos y clases de elementos incluidos y excluidos.
2. Inventario conocido: elementos identificados dentro del alcance, distinguiendo registros confirmados, candidatos y desconocidos.
3. Fuentes pertinentes examinadas: fuentes consultadas, fecha y alcance efectivo de cada consulta documentados.
4. Procedencia trazable: las afirmaciones relevantes cuentan con fuente y localizador identificables, según la evidencia disponible.
5. Lagunas y límites documentados: ausencias, periodos sin documentación, cobertura desigual y limitaciones de las fuentes descritos expresamente.
6. Conflictos tratados: discrepancias resueltas con justificación o conservadas explícitamente como disputadas; no se exige que toda discrepancia quede resuelta para revisar el ámbito.
7. Auditoría registrada: fecha, responsable/actividad, alcance, resultado y cuestiones pendientes.

`reviewed` acredita que el alcance conocido ha sido revisado con método documentado; no afirma que todos los datos estén verificados ni que se conozca todo el universo existente.

**`high_coverage`** exige todos los criterios de `reviewed` y, además:
1. Un inventario de referencia adecuado al alcance, respaldado por fuentes cuya autoridad, granularidad y periodo sean pertinentes. Si no existe un inventario externo completo, debe explicitarse cómo se construyó el marco de referencia y por qué es suficientemente sólido.
2. Contraste con fuentes institucionales primarias cuando existan y sean pertinentes para los hechos evaluados; no se impone una segunda fuente para cada afirmación si una fuente primaria resulta adecuada para ese atributo.
3. Correspondencia amplia y documentada entre los elementos del inventario de referencia y los registros del catálogo; los elementos no incorporados deben estar explicados.
4. Ausencia de lagunas materiales sin explicación. La materialidad se juzga respecto del objetivo y alcance declarado, y debe justificarse en la auditoría; no se aplica un porcentaje universal.
5. Identificación de periodos, clases de elementos o atributos cuya documentación siga siendo insuficiente.
6. Revisión vigente respecto de los cambios conocidos en las fuentes y ausencia de incidencias críticas pendientes que invaliden la declaración.

`high_coverage` significa cobertura amplia y respaldada respecto de un alcance conocido. No significa exhaustividad absoluta, ni cobertura mundial, ni que cada afirmación individual tenga el estado `verified`. Si no puede defenderse el marco de referencia, el ámbito no debe recibir `high_coverage`, aunque contenga muchos registros.

### 14.2 Registro del alcance conocido y las lagunas

La representación inicial será documental y asociada a la auditoría del ámbito; no se crean entidades nuevas ni un segundo catálogo. Cada evaluación debe describir:

- **Alcance declarado:** nivel de cobertura, emisor/moneda/ámbito geográfico o institucional, periodo, clases de piezas y profundidad pretendida.
- **Marco de referencia:** inventarios, fuentes o método usados para estimar qué elementos deberían considerarse; indicar si es completo, parcial o solo una aproximación.
- **Inventario conocido:** elementos identificados y su correspondencia con el catálogo, distinguiendo confirmados, candidatos y pendientes.
- **Lagunas:** elementos o periodos no documentados, atributos sin evidencia, fuentes ausentes y áreas no investigadas.
- **Exclusiones y límites:** qué queda fuera y por qué; incertidumbres que impiden cuantificar el universo.
- **Fecha y revisión:** fecha de corte, fuentes examinadas y condiciones que obligarían a reevaluar.

No se presentará el número de registros identificados como porcentaje del universo existente. Cualquier tasa debe declarar numerador, denominador, ámbito, fecha y si el denominador es un inventario externo o solo el conjunto conocido. Cuando el universo no sea cuantificable, se describirán las lagunas cualitativamente.

### 14.3 Correspondencia de los siete niveles con el modelo

Los siete niveles siguen siendo una taxonomía de planificación y medición, no siete entidades nuevas:

| Nivel de cobertura | Correspondencia conceptual |
|---|---|
| Emisores | Entidad `issuer`. |
| Monedas | Entidad `currency`. |
| Familias y series | Agrupaciones conceptuales de diseños y emisiones (`catalog_design` / `catalog_issue`); no requieren entidad propia para medir cobertura. |
| Diseños | Entidad `catalog_design`, cuya identidad visual base se rige por D-002 y D-003 y la combinación de caras descrita en el modelo. |
| Emisiones | Entidad `catalog_issue`. |
| Piezas | Unidad de catálogo descrita mediante diseño, emisión y denominación/atributos pertinentes; no se añade una entidad universal `piece`. |
| Variantes | Diferencias documentadas en diseño o emisión según su naturaleza y las reglas de identidad existentes; no se añade una entidad universal `variant`. |

Esta correspondencia no resuelve la granularidad pendiente de familias/series ni todos los casos de variantes. Cuando un caso real requiera mayor precisión, se revisará primero la representación conceptual existente; no se añadirá una entidad solo para facilitar métricas de cobertura. La falta de granularidad se documentará como limitación, sin forzar una equivalencia falsa.

### 14.4 Plantilla y periodicidad de auditoría

La ficha de auditoría de fuente descrita en 4.1 es la plantilla mínima común. Debe conservar la separación entre auditoría de fuente, verificación de afirmaciones y validación del registro consolidado.

Frecuencia inicial orientativa:
- Alta volatilidad: trimestral.
- Volatilidad media: semestral.
- Baja volatilidad: anual.

La categoría se asigna según el comportamiento observado y el impacto de los cambios, no solo por el tipo nominal de fuente. Las frecuencias se revisarán si generan trabajo desproporcionado o no detectan cambios relevantes. Cambios de licencia, condiciones de uso o incidencias críticas requieren revisión extraordinaria sin esperar al ciclo ordinario.

### 14.5 Límites

Estos criterios son operativos y documentales. No definen SQL, tablas, campos físicos, automatizaciones, importadores ni herramientas de seguimiento. El registro documental no autoriza descargar o importar datasets o imágenes. D-008 y los límites de D-024 permanecen íntegramente vigentes. Fase 0 continúa abierta.


## 15. Mantenimiento del catálogo y revisión humana — aprobados el 2026-12-01 (P30–P37)

### 15.1 Responsabilidad y autoridad de aceptación

La responsabilidad editorial del catálogo maestro corresponde a un administrador-curador autorizado. La automatización puede detectar, comparar, normalizar y preparar propuestas, pero no tiene autoridad para alterar por sí sola el contenido consolidado.

La aceptación humana es obligatoria para altas, modificaciones, fusiones, retiradas y eliminaciones lógicas. La decisión debe quedar asociada a una persona responsable o actividad administrativa identificable, fecha y justificación. Esta regla se refiere a la curación del catálogo maestro; no habilita contribuciones comunitarias ni modifica la exclusión de contribuciones de usuarios en V1 establecida por D-029.

### 15.2 Detección de cambios

Los cambios pueden detectarse mediante:
1. Revisiones periódicas de las fuentes y comprobaciones de disponibilidad.
2. Comparación de versiones, fechas de modificación, identificadores y contenido, cuando la fuente lo permita.
3. Incidencias extraordinarias: cambios de licencia o condiciones, correcciones oficiales, retirada de publicaciones, cambios estructurales o de API y conflictos relevantes.

La detección genera una propuesta de revisión, no una modificación directa. Si una fuente no ofrece versiones ni mecanismos fiables de comparación, se registra esa limitación y se recurre a consulta manual. No se presupone que todas las fuentes permitan seguimiento automatizado.

### 15.3 Periodicidad y priorización

Se mantienen las periodicidades orientativas aprobadas en D-025:
- Alta volatilidad: trimestral.
- Volatilidad media: semestral.
- Baja volatilidad: anual.
- Incidencias críticas: revisión extraordinaria sin esperar al ciclo ordinario.

La frecuencia se asigna según el comportamiento observado y el impacto potencial del cambio, no solo por la clase nominal de fuente. No se revisará cada registro de forma indiscriminada: se priorizarán cambios detectados, fuentes relevantes, atributos sensibles, lagunas importantes y registros afectados. Las frecuencias podrán ajustarse si generan trabajo desproporcionado o no detectan cambios relevantes.

### 15.4 Flujo de revisión y aceptación

Cada propuesta seguirá, según corresponda, este flujo:
1. Detectar y registrar el cambio, con fuente, fecha, versión/estado observado y localizador.
2. Comparar el dato anterior con el nuevo y conservar ambas representaciones.
3. Identificar afirmaciones, registros y relaciones potencialmente afectados.
4. Comprobar evidencia, procedencia, alcance temporal/jurisdiccional, derechos y reglas de validación.
5. Proponer una acción: aceptar, rechazar, aplazar o mantener como disputada.
6. Obtener la decisión del administrador-curador y registrar responsable, fecha y justificación.
7. Aplicar el cambio aceptado preservando historial, identificadores y relaciones necesarias.

Las propuestas rechazadas o aplazadas no se eliminan silenciosamente: se conserva su motivo y estado para evitar repetir investigaciones y permitir su reevaluación si aparece nueva evidencia. La aceptación de una fuente no supone aceptar automáticamente sus afirmaciones ni todos sus contenidos.

### 15.5 Resolución de conflictos entre fuentes

No se establece una jerarquía universal ni se decide por mayoría de fuentes o puntuaciones automáticas de confianza. La evidencia se pondera según el atributo, el hecho, la jurisdicción, el periodo y la granularidad que se está comprobando.

Una fuente institucional puede ser determinante para un hecho jurídico y no ser la mejor evidencia para dimensiones físicas; un catálogo técnico puede respaldar dimensiones sin acreditar curso legal o competencia emisora. Se conservan las evidencias incompatibles y, si no hay resolución defendible, se mantiene el estado `disputed`. Toda resolución debe documentar la evidencia considerada, el razonamiento, la persona/actividad responsable y la fecha. Deben distinguirse errores, datos antiguos, diferencias de alcance y datos incompletos.

### 15.6 Obsolescencia, correcciones y retirada

Se distinguen expresamente:
- **Corregido:** el valor o afirmación anterior era erróneo; se registra la corrección y su evidencia.
- **Sustituido:** existe un registro sucesor; se conserva el vínculo entre ambos.
- **Histórico:** el registro sigue siendo válido para un periodo pasado, aunque ya no esté vigente.
- **Retirado:** deja de presentarse como activo por una razón documentada, pero se conserva su historial y procedencia.

La desaparición de una fuente no invalida automáticamente los hechos históricos que documentó. No se borran físicamente registros consolidados por simples cambios de fuentes. Las fusiones, alias o sustituciones deben preservar identificadores y referencias desde datos dependientes; cualquier caso ambiguo requiere revisión humana. La retirada no debe convertir monedas o emisiones históricas válidas en datos incorrectos.

### 15.7 Automatización e intervención humana

| Operación | Automatización permitida | Control humano |
|---|---|---|
| Detectar cambios y disponibilidad | Sí, cuando la fuente lo permita | Revisar incidencias relevantes |
| Comparar versiones y preparar diferencias | Sí | Validar interpretación |
| Proponer duplicados o correspondencias | Sí | Obligatorio antes de fusionar |
| Normalizar datos | Proponer | Validar excepciones y aceptar |
| Detectar inconsistencias | Sí | Resolver o documentar |
| Recopilar información sobre derechos | Ayuda documental | Evaluación y decisión obligatorias |
| Aceptar cambios del catálogo | No | Obligatorio |
| Retirar o eliminar lógicamente registros | No | Obligatorio |

La automatización no debe eludir derechos, validación, trazabilidad ni revisión humana. En V1 el proceso puede ser manual; la ausencia de automatización no bloquea el mantenimiento inicial.

### 15.8 Escalabilidad, capacidad y costes

Se definen tres niveles evolutivos, no compromisos de implementación:
- **Inicial (V1):** catálogo semilla, revisión manual selectiva y registro documental de decisiones.
- **Intermedio:** detección automatizada de cambios y bandeja de propuestas pendientes de revisión.
- **Avanzado:** procesamiento por lotes, comparación de fuentes y priorización asistida, siempre con aceptación humana.

Estimaciones orientativas de esfuerzo humano para planificación: inicial, 1–3 horas mensuales; intermedio, 3–6 horas mensuales; avanzado, 4–10 horas mensuales. Son hipótesis no verificadas, dependientes del volumen, volatilidad, calidad de las fuentes y número de incidencias; no garantizan que un catálogo mundial pueda mantenerse dentro de esos rangos. El crecimiento puede exigir revisar la capacidad y priorización.

La prioridad debe equilibrar relevancia numismática, volatilidad, calidad y disponibilidad de evidencia, impacto de los cambios y coste de investigación/revisión. Se mantiene el objetivo económico de 0 €: cualquier servicio, cuota o coste nuevo requiere evaluación y aprobación previa. El coste monetario cero no elimina el coste de tiempo.

### 15.9 Límites

P30–P37 definen política operativa y documental. No autorizan código, importadores, automatizaciones, descargas/importaciones, creación de infraestructura ni inicio de V1. No alteran el modelo de datos, D-008, D-024, D-025, D-026, D-028 ni D-029. La revisión humana del catálogo maestro no equivale a habilitar contribuciones de usuarios. Fase 0 continúa abierta y V1 bloqueada.

## 16. Resolución de F0-04

El usuario aprobó expresamente P30–P37 el 2026-12-01, sin modificaciones ni observaciones. Se consolidan como política de mantenimiento del catálogo y revisión humana, registrada en D-030. No se modifica `DATA_MODEL.md` ni se implementan mecanismos técnicos. Fase 0 permanece abierta.
