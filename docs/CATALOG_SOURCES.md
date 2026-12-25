# Fuentes del catálogo y licencias

**Estado:** prueba documental de cobertura completada; selección de fuentes aún provisional.  
**Verificación:** 2026-11-25.  
**Regla:** no importar ni redistribuir datos o imágenes hasta validar las condiciones aplicables al recurso concreto y registrar su procedencia.

## Conclusión ejecutiva

**Política aprobada:** no se contactará con proveedores para pedir excepciones. Solo se reutilizarán datos o imágenes con una licencia pública explícita, dominio público verificable o permiso ya existente y aplicable. Si hay dudas, se excluye el recurso o se conserva únicamente el enlace de referencia.

No existe una única fuente que resuelva el catálogo mundial con cobertura, fiabilidad, licencia y automatización adecuadas. La estrategia recomendada es un **catálogo propio, pequeño, curado y versionado**, construido mediante fuentes complementarias:

1. **Fuentes oficiales de emisores y autoridades monetarias** para validar diseños, fechas y emisiones.
2. **Wikidata (CC0)** para entidades, monedas, identificadores y relaciones históricas; nunca como autoridad numismática única.
3. **Wikimedia Commons** como posible fuente de imágenes, siempre con revisión de licencia y derechos por archivo.
4. **Numista** queda excluida de la ingesta y de la aplicación: sus condiciones no garantizan el uso previsto.
5. **ISO 4217 / ISO 3166** como sistemas de códigos; no como catálogo numismático.
6. **Natural Earth** para geometrías cartográficas, no para definir emisores monetarios.

La automatización debe limitarse a importar cambios desde fuentes con derechos compatibles, generar propuestas y registrar diferencias. La aprobación de piezas numismáticas seguirá siendo curada.

## Matriz comparativa

| Fuente | Cobertura y utilidad | Derechos / licencia | Cuotas y automatización | Evaluación |
|---|---|---|---|---|
| [Numista API](https://en.numista.com/api/doc/) | Catálogo especializado de monedas y billetes; búsqueda, detalle e identificadores N#. Cobertura y calidad colaborativas, no garantizadas. | Licencia API no transfiere propiedad. Atribución Numista y N# obligatorios. Prohíbe distribución masiva, feeds y reconstrucción sistemática. Excepción de almacenamiento para proyecto personal privado, no público. Imágenes sujetas además a derechos/licencia indicados por recurso. | Plan gratuito: 2.000 peticiones/mes, sin búsqueda por imagen. Metadatos de endpoints concretos: caché hasta 7 días; otros datos no persistentes salvo excepción estricta de proyecto personal. Máximo 10 peticiones concurrentes. Plan de pago: 100 € de activación + mínimo 100 €/mes (sin IVA, con excepción del primer mes). | **Excluir.** No usar API, datos ni imágenes de Numista. No se solicitará aclaración ni excepción. |
| [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) | Emisores, estados históricos, monedas, fechas, códigos, relaciones y enlaces externos. Calidad desigual y cobertura numismática incompleta; los statements pueden carecer de referencias. | Datos estructurados bajo CC0. Imágenes y otros medios enlazados no heredan CC0: revisar su licencia individual. | SPARQL público: límites publicados sujetos a cambios; documentación actual indica aproximadamente 4 consultas/s y 240/min para clientes anónimos, con concurrencia limitada. Dumps JSON semanales e incrementales diarios disponibles; demasiado grandes para el uso inicial. | **Muy recomendable como enriquecimiento**, importación selectiva y reconciliación de entidades; no como fuente única ni como verdad automática. |
| [Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia/en) | Fotografías de monedas y billetes, a veces con anverso/reverso y buena documentación. Cobertura irregular. | Licencia por archivo: dominio público, CC BY, CC BY-SA u otras. Comprobar autor, licencia, atribución, modificaciones y restricciones ajenas al copyright. Commons no garantiza que la información de derechos sea correcta. | MediaWiki API con límites de velocidad introducidos en 2026 y sujetos a cambios. Recomienda User-Agent identificable, concurrencia ≤3 y respetar Retry-After. Metadatos de licencia pueden consultarse mediante imageinfo/extmetadata. | **Candidato preferente para imágenes**, con validación individual y registro de atribución/licencia. No descargar en lote indiscriminadamente. |
| [BCE — monedas euro](https://www.ecb.europa.eu/euro/coins/html/index.en.html) y [Diario Oficial UE](https://eur-lex.europa.eu/) | Denominaciones, caras comunes/nacionales y conmemorativas de 2 €. El Diario Oficial de la UE es la fuente multilingüe autoritativa de publicación de nuevos diseños; la web del BCE puede ir retrasada. | Copyright de cara común: UE/Comisión; caras nacionales: legislación del emisor. La reproducción de monedas euro tiene restricciones específicas; consultar Comisión y autoridad emisora. | Información pública y páginas descargables; no se ha verificado una API de catálogo ni una cuota automatizada estable. Automatizar consulta de publicaciones oficiales, no scraping agresivo. | **Fuente primaria de validación** para euro; imágenes sujetas a análisis jurídico aparte. |
| [BCE — billetes euro](https://www.ecb.europa.eu/euro/banknotes/images/html/index.en.html) | Series, denominaciones, elementos visuales y descargas oficiales de billetes euro. | Reproducciones digitales de billetes completos deben cumplir reglas ECB/2013/10: «specimen» diagonal, límites de tamaño de texto y máximo 72 dpi al 100 %. Las imágenes descargables de baja resolución ya incluyen «specimen». | Descarga manual disponible; imágenes HD solo para usos profesionales y bajo solicitud. No se ha identificado API de catálogo. | **Fuente oficial para metadatos e imágenes de referencia**, pero las imágenes con «specimen» pueden no ser adecuadas para la experiencia visual del álbum. |
| [Banco de España — Gabinete Numismático](https://www.bde.es/wbe/es/punto-informacion/contenidos/servicios/archivo-historico/colecciones-numismaticas/) | Colección institucional de moneda y billete español; fondos de billetes desde Banco de San Carlos (1783) y colecciones históricas. Recurso de consulta y bibliografía, no catálogo exhaustivo descargable. | No se ha localizado una licencia abierta general de imágenes/datos. La reproducción de billetes euro y de billetes o monedas en pesetas se rige por las condiciones y criterios específicos publicados por el Banco de España; comprobar el uso concreto antes de reutilizar. | No se ha verificado API pública ni cuota de automatización. | **Fuente de contraste histórico**, no asumir reutilización de sus imágenes. |
| [ISO 4217](https://www.iso.org/iso-4217-currency-codes.html) / [ISO 3166](https://www.iso.org/iso-3166-country-codes.html) | Códigos normalizados de monedas y países/subdivisiones, incluidos códigos históricos en las listas pertinentes. No describen diseños, emisiones ni todos los emisores numismáticos. | ISO permite uso gratuito de los códigos. La descarga de listas oficiales preparadas y actualizadas automáticamente puede depender de un servicio de pago. No copiar el texto íntegro de las normas ISO. | No se ha confirmado una API gratuita oficial para sincronización. Mantener un subconjunto versionado y revisar cambios publicados por ISO/maintenance agencies. | **Útiles como identificadores**, no como catálogo. Guardar código, fuente y fecha de revisión; permitir emisores sin código ISO. |
| [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) | Geometrías geográficas y límites para mapa. No modela soberanía monetaria, reconocimiento ni emisores históricos con precisión numismática. | Datos en dominio público; uso y modificación permitidos sin atribución obligatoria. | Descargas de ficheros; no requiere API. Automatización por versión publicada. | **Recomendado para cartografía**, separado del modelo de emisores. |

## Condiciones y riesgos determinantes

### Numista: limitación contractual más importante

Los términos oficiales definen «Personal Project» como proyecto privado, no comercial, de una persona y no disponible al público general, clientes ni miembros de una organización. Permiten almacenar datos en ese supuesto, pero excluyen la publicación/redistribución, el acceso de terceros y el uso para operar un servicio comercial o públicamente disponible. También prohíben la recuperación sistemática para reproducir o sustituir el catálogo.

El proyecto prevé dos o tres usuarios y una PWA con cuentas. **No está claro que una aplicación alojada en internet, aunque esté protegida por login y limitada a amigos, entre en la excepción.** No intentaremos obtener una excepción: la fuente queda fuera del proyecto. La cuota gratuita de 2.000 peticiones no elimina estas restricciones. La API no debe ser una dependencia estructural.

La licencia API tampoco equivale a una licencia general de las fotografías. Dado que no vamos a integrar Numista, no utilizaremos sus imágenes.

### Imágenes de billetes y monedas: no confundir acceso con permiso

- Que una imagen sea descargable o aparezca en una API no implica permiso para redistribuirla.
- En Commons, la licencia se decide por archivo. Registrar URL de la página del archivo, autor, licencia/version, atribución, fuente original, fecha de comprobación y modificaciones.
- Para billetes euro, una reproducción digital completa está sometida a reglas anti-falsificación (incluido «specimen» y 72 dpi); las imágenes oficiales disponibles ya llevan esa marca.
- Para monedas euro, los derechos de las caras nacionales corresponden a los emisores; la cara común está protegida por la UE. La Comisión indica que la autorización de caras nacionales conmemorativas debe solicitarse a la autoridad competente.
- En España, la reproducción de billetes euro y de billetes o monedas en pesetas está sujeta a los criterios específicos publicados por el Banco de España; no tratar la licencia de una fotografía como autorización automática para reproducir el diseño monetario.
- Recomendación provisional: no mostrar reproducciones oficiales de billetes/monedas sin comprobar primero que el uso concreto cumple la normativa. Priorizar imágenes propias del usuario y archivos de Commons con licencia individual inequívoca y compatible. En cualquier otro caso, placeholder neutro.

## Arquitectura de ingesta recomendada

1. **Catálogo propio como fuente de verdad:** IDs internos estables y datos versionados en el repositorio.
2. **Procedencia por campo o afirmación:** fuente, URL, identificador externo, fecha de consulta, referencia documental y nivel de confianza. No basta con una fuente general por ficha si cada atributo procede de sitios distintos.
3. **Importadores pequeños y reproducibles:** Wikidata selectivo, publicaciones oficiales y datasets abiertos. Guardar respuestas originales solo si su licencia/condiciones lo permiten.
4. **Revisión humana:** los cambios externos generan propuestas/diffs; no sobreescriben automáticamente datos verificados.
5. **Identificadores externos desacoplados:** tabla external_reference(source, external_id, url, checked_at); permitir varias referencias por entidad.
6. **Derechos separados de los metadatos:** catalog_image debe almacenar titular/autor, licencia, versión, atribución, URL de página del archivo, URL del recurso, restricciones, fecha de verificación y estado de revisión.
7. **Sin imagen válida, hay ficha:** placeholder neutro. Nunca bloquear una pieza por falta de imagen.
8. **Sin API pública estable, no hay dependencia de runtime:** preferir ingesta por lotes y revisión, evitando que la aplicación falle cuando una fuente externa no responda.

## Evaluación de automatización y coste

| Fuente | Automatización inicial viable | Coste publicado / riesgo |
|---|---|---|
| Wikidata | Consultas SPARQL pequeñas o dumps incrementales; guardar IDs Q y referencias. | Sin tarifa por consulta publicada; límites y disponibilidad compartida, sujetos a cambios. |
| Commons | Búsqueda por API y extracción de metadatos por archivo; cola de revisión. | Sin tarifa API publicada; límites de velocidad nuevos en 2026. El coste real es la revisión de derechos. |
| BCE / Comisión / Diario Oficial | Revisar nuevas publicaciones de euro y cambios de páginas oficiales. | Sin precio de acceso identificado; automatización/API concreta pendiente de validar. |
| Banco de España | Consulta documental/manual y bibliografía. | Sin API abierta localizada; derechos de reproducción requieren atención específica. |
| ISO | Revisión periódica de códigos y cambios publicados. | Uso de códigos gratuito; servicio automatizado de listas puede ser de pago. |
| Numista | No se utilizará. | Plan gratuito limitado a 2.000 peticiones/mes; riesgo contractual incompatible con el criterio conservador adoptado. |
| Natural Earth | Descargar versión publicada y actualizar por lotes. | Dominio público. |

## Pendientes de verificación antes de aprobar fuentes

- Ampliar la prueba de cobertura a más denominaciones, años y emisiones históricas; la muestra documental actual no equivale a un censo exhaustivo ni a una importación.
- Revisar individualmente los derechos de las imágenes concretas que se quieran incorporar, especialmente diseños protegidos de billetes y monedas.
- Comprobar si hay feeds, APIs o ficheros oficiales de la Comisión/diarios oficiales que permitan automatización fiable para monedas euro.
- Identificar datasets especializados abiertos y con licencia explícita para billetes/monedas históricas; no se ha confirmado todavía uno que cubra de forma suficientemente fiable el alcance del proyecto.
- Definir política de atribución y retirada de imágenes si cambia una licencia o aparece una reclamación.

## Fuentes oficiales consultadas (25/11/2026)

- [Numista API documentation](https://en.numista.com/api/doc/)
- [Numista API pricing](https://en.numista.com/api/pricing.php)
- [Numista API Terms of Use and License Agreement](https://en.numista.com/api/license.php)
- [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing)
- [Wikidata database downloads](https://www.wikidata.org/wiki/Wikidata:Database_download)
- [Wikidata Query Service access policy](https://www.wikidata.org/wiki/Wikidata:SPARQL_query_service/API)
- [Wikimedia Commons reuse policy](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia/en)
- [Wikimedia API rate limits](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits)
- [ECB — euro coins](https://www.ecb.europa.eu/euro/coins/html/index.en.html)
- [ECB — €2 commemorative coins](https://www.ecb.europa.eu/euro/coins/comm/html/index.en.html)
- [European Commission — copyright and reproduction of euro coins and notes](https://economy-finance.ec.europa.eu/euro/euro-coins-and-notes/copyright-and-reproduction-rules-euro-coins-and-notes_en)
- [ECB — banknote images and reproduction rules](https://www.ecb.europa.eu/euro/banknotes/images/html/index.en.html)
- [Banco de España — Gabinete Numismático](https://www.bde.es/wbe/es/punto-informacion/contenidos/servicios/archivo-historico/colecciones-numismaticas/)
- [Banco de España — autorización de reproducción](https://sedeelectronica.bde.es/sede/es/tramites/autorizacion-reproduccion-billetes-p55.html)
- [Banknotes.com — catálogo secundario de billetes de Cuba (solo referencia, no reutilización)](https://www.banknotes.com/cu.htm)
- [ISO 4217 currency codes](https://www.iso.org/iso-4217-currency-codes.html)
- [ISO 3166 country codes](https://www.iso.org/iso-3166-country-codes.html)
- [Natural Earth terms of use](https://www.naturalearthdata.com/about/terms-of-use/)
- [ECB SDMX web services](https://data.ecb.europa.eu/help/getting-data-web-services-sdmx-0)
- [ECB euro reference exchange rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html)

**Nota de alcance:** esta investigación documental no sustituye asesoramiento jurídico ni constituye una auditoría de cada imagen o dataset. Las cuotas y políticas de servicios externos deben revalidarse antes de desplegar una integración.


## Fuentes oficiales de tipos de cambio (complementario)

El [BCE publica tipos de cambio de referencia frente al euro](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html) para una selección de divisas, normalmente cada día hábil alrededor de las 16:00 CET (salvo cierres TARGET). Ofrece descargas CSV/XML y un servicio web SDMX para consulta automatizada ([documentación SDMX](https://data.ecb.europa.eu/help/getting-data-web-services-sdmx-0)).

- Son tipos informativos, no cotizaciones de transacción.
- La cobertura es una selección de monedas; no debe suponerse que incluya divisas históricas, exóticas, suspendidas o monedas sin mercado representativo.
- El BCE suspendió la publicación del tipo de referencia EUR/RUB desde marzo de 2022 por falta de representatividad.
- Recomendación: usarlo como fuente gratuita primaria para las divisas que cubre, guardar fecha y fuente de cada tasa y dejar sin valoración automática las monedas sin tipo fiable. Para monedas extinguidas, utilizar factores históricos de conversión documentados, no tipos FX actuales.

La API SDMX ofrece acceso programático a datos y metadatos; no se ha identificado una cuota numérica pública ni un precio por consulta en la documentación consultada. Deben respetarse las condiciones del portal y evitar asumir SLA o disponibilidad ilimitada.

## Bancos centrales y autoridades emisoras nacionales

No se ha localizado una API mundial común de bancos centrales. La estrategia realista es una lista de autoridades por emisor: banco central, tesoro, casa de moneda o imprenta oficial según quién publique la información. Sus webs y catálogos son fuentes primarias para emisiones y diseños, pero **no debe inferirse una licencia abierta por el mero hecho de que el contenido sea oficial**. Registrar condiciones de reutilización por país y por recurso; si no hay licencia clara, usar la fuente para verificar metadatos y conservar solo el enlace.


## Prueba de cobertura con piezas y emisiones concretas (25/11/2026)

### Método y criterio de lectura

Se ha realizado una prueba documental de cobertura: localizar una fuente primaria o institucional que permita identificar ejemplos concretos, comprobar qué campos publica y separar el acceso a la información del permiso para reutilizar imágenes. No es un censo exhaustivo ni una importación de datos. No se han descargado ni incorporado imágenes al repositorio.

**Leyenda:** «metadatos» significa que la fuente permite contrastar al menos denominación, periodo/diseño o emisor; no implica que exista un fichero estructurado reutilizable. «Imagen de referencia» significa que se ve o descarga en la web de origen, no que se haya acreditado permiso de redistribución.

### Matriz de muestra

| Ámbito | Ejemplo comprobado | Fuente y cobertura observada | Resultado de reutilización |
|---|---|---|---|
| España — pesetas, moneda | 100 pesetas, 1992 | Commons contiene un archivo identificado como 100 pesetas, fechado en 1992, con autoría fotográfica y declaración de dominio público. | No importar por ahora: la licencia declarada de la fotografía no resuelve por sí sola las condiciones españolas aplicables a la reproducción de la moneda. |
| España — pesetas, billete | 1.000 pesetas, serie 1992; también hay categoría Commons con múltiples denominaciones y años | Commons permite localizar ejemplos y algunos ficheros muestran una licencia o declaración de dominio público. Banco de España publica reglas específicas para reproducir imágenes de billetes y monedas en pesetas. | Fuente de localización, no autorización suficiente. Placeholder hasta que la reproducción concreta encaje inequívocamente en las condiciones oficiales. |
| España — euro regular | Ocho denominaciones y tres diseños nacionales españoles en distintas series | BCE describe las ocho denominaciones y los diseños nacionales españoles, incluidas las series y el cambio de 2010/2015. | Metadatos utilizables como referencia. No reutilizar automáticamente las imágenes del BCE ni las fotos de Commons: los derechos del diseño y de la fotografía son capas distintas. |
| España — euro conmemorativo | Monedas de 2 € conmemorativas | El BCE mantiene un índice por países/años; identifica al Diario Oficial de la UE como publicación autoritativa de los nuevos diseños. | Buena fuente de metadatos y detección de novedades. Las imágenes de las caras nacionales no quedan abiertas por estar publicadas en el BCE/DOUE. |
| España — billete euro | Series 1 y Europa; ocho denominaciones en la familia euro | BCE ofrece imágenes oficiales digitales marcadas «SPECIMEN» y explica las condiciones de reproducción. | Candidato condicionado: solo usar la reproducción oficial que cumpla íntegramente las reglas (marca diagonal, proporciones, contraste, resolución máxima de 72 dpi al 100 % y fondo no confundible). No quitar la marca ni reconstruir una imagen limpia. |
| Andorra — euro | Ocho denominaciones; diseños nacionales descritos por el BCE y la AFA | AFA confirma el acuerdo monetario y la capacidad de Andorra para acuñar euros; BCE describe los motivos de las ocho denominaciones. | Cobertura de metadatos razonable para moneda euro. No se ha encontrado una licencia abierta general para las imágenes institucionales. |
| Cuba — CUP | Billetes del peso cubano de distintas emisiones; ejemplo histórico de 1 peso y emisiones recientes | El catálogo comercial Banknotes.com enumera referencias y diseños; la legislación identifica al Banco Central como emisor. La búsqueda no localizó un dataset oficial descargable con licencia abierta. | Referencias secundarias solo para orientar la investigación. No reutilizar imágenes ni datos extraídos de catálogos cerrados o sin licencia explícita. |
| Cuba — CUC | Billetes convertibles de 1, 3, 5, 10, 20, 50 y 100 CUC, con distintas fechas | Catálogos secundarios documentan la familia. La retirada oficial del CUC comenzó el 1/1/2021 y terminó el 30/6/2021; ISO 4217 registra CUC como código histórico retirado en junio de 2021. | El periodo histórico se puede modelar con fuentes oficiales/normalizadas; no hay base para importar imágenes o un catálogo completo con licencia abierta. |
| Ecuador — sucre | Sucre de 1884 a 2000; el BCE describe la historia y emisiones. Ejemplo: moneda de 1 sucre de 2000, conmemorativa y no puesta en circulación. | Museo Numismático y BCE publican artículos con descripciones y datos técnicos de piezas concretas; no se localizó una licencia abierta general para sus imágenes. | Buena fuente primaria de contraste histórico, no de redistribución de imágenes. El 1 sucre de 2000 debe etiquetarse como pieza no circulante/conmemorativa, no como moneda corriente. |
| Ecuador — dólar estadounidense | Monedas fraccionarias nacionales de 1, 5, 10, 25 y 50 centavos emitidas desde 2000; programa de acuñación 2023–2025 | BCE explica que Ecuador adoptó el dólar el 9/1/2000 y que el banco central continuó acuñando moneda fraccionaria nacional. | Metadatos oficiales verificables. No confundir moneda de curso legal USD con una emisión estadounidense: el emisor/diseño nacional debe quedar diferenciado. |
| XAF — BEAC | Billetes 2020 de 500, 1.000, 2.000, 5.000 y 10.000 CFA; series 2002 y 1992; monedas 2006 y nueva gama tipo 2024 | BEAC publica páginas separadas para billetes vigentes, antiguos y desmonetizados, y para monedas. La página histórica enumera los seis estados de la zona de emisión. | Buena cobertura institucional de familias y denominaciones. No se ha localizado licencia abierta de reutilización de las imágenes institucionales. |
| XOF — BCEAO | Billetes vigentes, billetes retirados y monedas en circulación; billetes anteriores a BCEAO por territorio | BCEAO separa las secciones de billetes vigentes, retirados, anteriores a BCEAO y monedas. La unión monetaria comprende ocho estados miembros. | Buena fuente primaria de familias y contexto histórico. No se ha localizado licencia abierta general para las imágenes. |

### Lectura de cobertura

- **Mejor cobertura institucional:** euro y CFA, porque BCE/Comisión, BEAC y BCEAO publican familias, denominaciones y diseños. La automatización debe ser específica por fuente; no se ha probado una API común.
- **Cobertura histórica razonable pero dispersa:** peseta y sucre ecuatoriano. Los bancos centrales y museos permiten contrastar piezas, pero no ofrecen un catálogo integral abierto listo para importar.
- **Principal laguna:** Cuba. Se pueden localizar referencias y ejemplos, pero no se ha identificado un catálogo público oficial con estructura y licencia reutilizable que cubra CUP y CUC.
- **Billetes:** la documentación institucional ayuda a reconocer series y denominaciones, pero los derechos de imagen son una barrera más fuerte que la disponibilidad visual.
- **No confundir país usuario con emisor:** XOF y XAF son dos monedas distintas y cada una corresponde a una autoridad monetaria supranacional; los países miembros usan la moneda común. El catálogo debe distinguir zona monetaria, autoridad emisora y países usuarios. Andorra y Ecuador también demuestran que el emisor de una moneda no siempre coincide con el país que la utiliza.

### Comprobación individual de imágenes y derechos

Se han localizado ejemplos concretos en Commons, entre ellos una fotografía de 100 pesetas de 1992 declarada de dominio público, un billete ecuatoriano de 100 sucres de 1992 bajo CC BY-SA 3.0 y una fotografía de una moneda española de 2 € bajo CC0. Estos ejemplos demuestran que Commons tiene material con licencias abiertas explícitas, pero **no bastan para aprobar su incorporación**: la licencia de la fotografía no necesariamente despeja los derechos o reglas de reproducción del diseño monetario representado, ni las condiciones de la jurisdicción correspondiente.

- **Pesetas (España):** el trámite del Banco de España contempla la reproducción de billetes euro y de billetes o monedas en pesetas. Para pesetas describe condiciones específicas: tamaño superior al doble o inferior a la mitad del original, un solo lado por soporte y restricciones adicionales para reproducciones de monedas. No dar por válida una imagen Commons sin comprobar también estas reglas y el uso concreto en pantalla.
- **Monedas euro:** la Comisión distingue cara común (derechos de la UE/Comisión, con reglas de reproducción específicas) y cara nacional (legislación del emisor). Para la cara nacional de monedas conmemorativas remite a la autoridad competente. La publicación en el BCE o en el Diario Oficial no equivale a una licencia abierta.
- **Billetes euro:** el BCE permite reproducciones digitales que cumplan sus criterios; sus imágenes oficiales de baja resolución ya incluyen «SPECIMEN». La reproducción completa en línea debe conservar la marca diagonal y no superar 72 dpi al tamaño original, además de cumplir los demás criterios publicados.
- **Cuba:** el Decreto-Ley 361/2018 establece autorización previa del Banco Central para usos publicitarios de imágenes o reproducciones de billetes y monedas que tengan o hayan tenido curso legal. No se ha encontrado una licencia abierta de las imágenes oficiales; quedan fuera de la ingesta.
- **Ecuador, Andorra, BEAC y BCEAO:** que una autoridad publique fotografías no acredita licencia de redistribución. Al no localizarse una licencia abierta explícita para los archivos examinados, se conservan como referencia y no se copian.
- **Commons:** validar siempre la página de archivo y su licencia, autor, procedencia y condiciones; registrar la fecha de revisión. Una etiqueta CC0/PD del fotógrafo no sustituye el análisis de derechos del objeto representado.

**Decisión operativa conforme a D-008:** para esta prueba no se aprueba ninguna imagen monetaria de terceros para incorporar al catálogo. Las imágenes institucionales se usarán como referencia visual y documental, no como assets. Se mantienen los placeholders y las fotos propias de los usuarios como vía segura de visualización, con tratamiento de privacidad ya previsto en el modelo.

### Datasets especializados: evaluación de encaje

| Proyecto | Licencia / tamaño publicado | Encaje con el catálogo del álbum |
|---|---|---|
| [Nomisma.org](https://www.nomisma.org/datasets) | Nomisma declara CC BY para los conceptos publicados en su dominio; los datasets contribuidos mantienen licencias propias (por ejemplo ODbL, CC0, CC BY o condiciones sin licencia indicada). | Infraestructura valiosa de linked open data, pero predominan moneda antigua, hallazgos y colecciones arqueológicas. No cubre de forma suficiente pesetas, euro moderno, billetes, CUP/CUC ni CFA. Evaluar dataset por dataset, no asumir licencia global. |
| [Syllogeum](https://syllogeum.org/data) | Release rights-clean v1.1: 118.883 sightings, 21.512 fichas de tipo, 237.699 imágenes y 9,7 GB. Los metadatos e imágenes conservan las licencias de sus colecciones de origen; el release incluye LICENSE-DATA.md. | Ejemplo positivo de auditoría de procedencia y exclusión de imágenes NC/ND/ambiguas. Es un archivo de moneda antigua, demasiado grande y fuera del alcance moderno prioritario. No incorporar. |
| [CANOA](https://canoanumis.org/en/data/) | Agregador de corpus de moneda antigua; base agregada ODbL 1.0, textos CC BY 4.0, código Apache 2.0; las imágenes siguen siendo © de los museos y las fuentes NC/ND mantienen sus licencias. | No cubre el catálogo moderno. La ODbL requiere revisar obligaciones de atribución y share-alike antes de mezclar bases; las imágenes no son reutilizables por defecto. No incorporar al MVP. |
| [NumisLib](https://numislib.com/) | El sitio anuncia una base abierta de 249 países y 170 monedas, pero en esta revisión no se pudo verificar un texto de licencia de la base descargable ni una versión/dataset con trazabilidad de piezas. | Posible apoyo para relaciones país-moneda, no catálogo numismático demostrado. Estado **VERIFICAR**; no importar hasta localizar licencia exacta, fuente de cada dato y cobertura de emisiones/piezas. |

**Conclusión de datasets:** Nomisma, Syllogeum y CANOA son proyectos reales y útiles en sus ámbitos, pero no resuelven el catálogo moderno mundial. NumisLib no pasa todavía el umbral de verificación de licencia. No se ha confirmado un dataset especializado apto para incorporar ahora.

### Fuentes consultadas en esta prueba

- [BCE — monedas euro](https://www.ecb.europa.eu/euro/coins/html/index.en.html)
- [BCE — monedas conmemorativas de 2 €](https://www.ecb.europa.eu/euro/coins/comm/html/index.es.html)
- [BCE — caras nacionales de 2 €](https://www.ecb.europa.eu/euro/coins/2euro/html/index.es.html)
- [Comisión Europea — derechos de autor y reproducción de monedas y billetes euro](https://economy-finance.ec.europa.eu/euro/euro-coins-and-notes/copyright-and-reproduction-rules-euro-coins-and-notes_en)
- [BCE — imágenes y reglas de reproducción de billetes euro](https://www.ecb.europa.eu/euro/banknotes/images/html/index.en.html)
- [Banco de España — autorización de reproducción](https://sedeelectronica.bde.es/sede/es/tramites/autorizacion-reproduccion-billetes-p55.html)
- [BOE — Ley 10/1975, art. 9](https://www.boe.es/buscar/act.php?id=BOE-A-1975-5294)
- [Commons — moneda española de 100 pesetas, 1992](https://commons.wikimedia.org/wiki/File:ESP-100ptas8.jpg)
- [Commons — billete ecuatoriano de 100 sucres, 1992](https://commons.wikimedia.org/wiki/File:Ecu_100S_AnRvCb_1K240px.jpg)
- [Commons — moneda española de 2 €, 1999](https://commons.wikimedia.org/wiki/File:Espagne_-_Pi%C3%A8ce_de_2_euros_1999.jpg)
- [AFA — monedas euro de Andorra](https://www.afa.ad/en/eu/monedes-en-euros)
- [BCE — Andorra](https://www.ecb.europa.eu/euro/coins/html/ad.en.html)
- [Museo Numismático del BCE Ecuador — monedas y billetes](https://museodelamoneda.bce.fin.ec/index.php/colecciones/monedas-y-billetes.html)
- [BCE Ecuador — seguridad en billetes y monedas](https://www.bce.fin.ec/seguridades-en-billetes-y-monedas/)
- [BCE Ecuador — el último sucre](https://museodelamoneda.bce.fin.ec/index.php/museo/item/132-el-%C3%BAltimo-sucre.html)
- [BEAC — historia de la emisión monetaria en África Central](https://www.beac.int/billets-pieces/histoire-franc-cfa/histoire-de-lemission-monetaire-afrique-centrale/)
- [BEAC — billetes de la gama 2020](https://www.beac.int/billets-pieces/signes-monetaires/billets-de-gamme-2020/)
- [BEAC — billetes demonetizados tipo 92](https://www.beac.int/billets-pieces/signes-monetaires/billets-demonetises/billets-de-gamme-1992/)
- [BCEAO — historia del franco CFA](https://www.bceao.int/fr/content/histoire-du-franc-cfa)
- [BCEAO — billetes retirados](https://www.bceao.int/album-photo/anciens-billets-de-la-bceao-retires-de-la-circulation)
- [BCEAO — billetes anteriores a BCEAO](https://www.bceao.int/album-photo/billets-anterieurs-la-bceao)
- [BCEAO — monedas en circulación](https://www.bceao.int/fr/content/pieces-en-circulation)
- [ISO 4217 Amendment 178 — retirada del CUC](https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/amendments/dl-currency-iso-amendment-178.pdf)
- [Bundesbank — metadatos de Cuba y fin del sistema CUP/CUC](https://www.bundesbank.de/resource/blob/710190/bdb65d76a0d2f93425fdb54224dc87ef/472B63F073F071307366337C94F8C870/metadaten-en-data.pdf)
- [Decreto-Ley 361/2018 — Banco Central de Cuba](https://233773342789-lic.s3.eu-central-1.amazonaws.com/attachments/legislation/cuba/Decreto%20No.361%20-%20Banco%20central%20de%20Cuba_14.09.2018.pdf)
- [Nomisma — datasets y licencias](https://www.nomisma.org/datasets)
- [Syllogeum — datos y procedencia](https://syllogeum.org/data)
- [CANOA — datos y licencias](https://canoanumis.org/en/data/)
- [NumisLib](https://numislib.com/)

**Alcance jurídico:** evaluación conservadora de fuentes públicas, no dictamen legal. No se han solicitado permisos ni aclaraciones a titulares, de acuerdo con D-008.


## Investigación operativa de fuentes y automatización (25/11/2026)

### 1. Euro: Diario Oficial, EUR-Lex y CELLAR

**Hallazgo:** existe una vía oficial estructurada y reutilizable para detectar y recuperar publicaciones sobre nuevas caras nacionales y emisiones conmemorativas. No hace falta depender de scraping visual del sitio del BCE.

- EUR-Lex ofrece un servicio web SOAP para usuarios registrados, con resultados XML. Es gratuito tras registro y tiene límites diarios de llamadas; sirve para buscar, pero no descarga directamente los documentos.
- El repositorio CELLAR de la Oficina de Publicaciones expone metadatos mediante SPARQL y REST, además de documentos en varios formatos. Para actos del Diario Oficial hay contenido en XML Formex; también se ofrecen HTML/XHTML y PDF cuando están disponibles.
- CELLAR ofrece feeds RSS y Atom de ingesta que notifican nuevas publicaciones y modificaciones de documentos/metadatos, incluso por idioma. El feed general puede ser voluminoso y no es, por sí solo, un feed filtrado de monedas.
- EUR-Lex dispone de RSS predefinidos para categorías del Diario Oficial L y C, y permite crear alertas RSS personalizadas para búsquedas/documentos cuando se inicia sesión. La serie C es relevante porque los avisos «New national side of euro coins intended for circulation» se publican ahí.
- La Comisión declara que publica descripciones de los nuevos diseños de monedas. Los avisos encontrados incluyen país emisor, tema de conmemoración, descripción del diseño, tirada estimada y fecha prevista de emisión. También se publican cambios de caras nacionales de monedas regulares (ejemplo: Mónaco, C/2026/419), por lo que el flujo no debe limitarse a 2 € conmemorativas.

**Ejemplos verificables de 2026:**
- [C/2026/406 — Lituania, moneda conmemorativa de 2 €](https://eur-lex.europa.eu/eli/C/2026/406/oj/eng)
- [C/2026/412 — Andorra, moneda conmemorativa de 2 €](https://eur-lex.europa.eu/eli/C/2026/412/oj)
- [C/2026/419 — nuevas caras nacionales regulares de Mónaco](https://eur-lex.europa.eu/eli/C/2026/419/oj/eng)

**Diseño de ingesta recomendado (propuesta, no implementada):**
1. Consultar publicaciones de la serie C mediante CELLAR SPARQL/REST o una alerta RSS de búsqueda EUR-Lex; no consumir sin filtrar el feed global de CELLAR.
2. Filtrar por el título estable «New national side of euro coins intended for circulation» y por el identificador/serie del Diario Oficial. Mantener también una búsqueda secundaria por términos multilingües para detectar cambios de redacción.
3. Obtener el registro/notice y el documento Formex/XML; conservar ELI, CELEX/PUB si existe, número del DOUE, fecha, idioma y URL estable.
4. Extraer campos en una tabla de staging: emisor, tipo (regular/conmemorativa), denominación si se indica, tema, descripción, diseñador, tirada estimada, fecha de emisión y fuente.
5. Generar propuesta de cambio para revisión humana. No crear una pieza definitiva ni sustituir una cara nacional de forma automática.
6. Reconciliar avisos repetidos o correcciones por ELI/identificador de publicación, no por título.

**Limitación pendiente:** se ha verificado la existencia de interfaces y formatos oficiales, y se han identificado ejemplos reales, pero no se ha ejecutado una consulta SPARQL ni configurado una alerta personalizada. La sintaxis final de consulta, los campos CDM más robustos y el comportamiento de paginación deben probarse antes de escribir el importador.

**Reutilización:** la Decisión 2011/833/UE establece reutilización general gratuita de documentos de la Comisión, sujeta a condiciones como citar la fuente y no alterar el sentido, pero excluye materiales que la Comisión no pueda reutilizar por derechos de terceros. Esto permite tratar los metadatos y textos oficiales como candidatos reutilizables con atribución; **no convierte automáticamente las imágenes de diseños monetarios en assets libres**. Las caras nacionales y los derechos de diseños/imágenes deben seguir verificándose por emisor y recurso. No copiar imágenes del DOUE en esta fase.

Fuentes:
- [EUR-Lex — servicio web SOAP/XML y registro](https://eur-lex.europa.eu/content/help/data-reuse/webservice.html?locale=es)
- [EUR-Lex — reutilización de contenido, CELLAR, REST, SPARQL y Formex](https://eur-lex.europa.eu/content/help/data-reuse/reuse-contents-eurlex-details.html?locale=es)
- [CELLAR — datos y servicios](https://op.europa.eu/en/web/cellar/cellar-data)
- [CELLAR — RSS y Atom](https://op.europa.eu/en/web/cellar/cellar-data/rss-and-atom-feeds)
- [EUR-Lex — alertas RSS predefinidas](https://eur-lex.europa.eu/content/help/search/predefined-rss.html)
- [Decisión 2011/833/UE sobre reutilización de documentos de la Comisión](https://eur-lex.europa.eu/eli/dec/2011/833/oj/spa)

### 2. BEAC (XAF): estructura y extracción controlada

**Hallazgo:** la BEAC mantiene una sección oficial organizada por familias y estados, con páginas HTML y documentos PDF descargables. No se ha identificado API pública, feed específico de emisiones ni dataset estructurado descargable.

- La página [Signes monétaires](https://www.beac.int/billets-pieces/signes-monetaires/) enlaza páginas diferenciadas para billetes 2020, billetes 2002, tipos antiguos, billetes demonetizados 1992/1982/1972, monedas 2006, nueva gama de monedas «Type 2024» y monedas demonetizadas.
- La ficha HTML de la gama 2020 describe cinco denominaciones (500, 1.000, 2.000, 5.000 y 10.000 XAF) y sus temas/iconografía. La información está en texto HTML, acompañada de imágenes.
- La sección de billetes demonetizados declara que las gamas 1972, 1982 y los tipos antiguos dejaron de tener curso legal el 1/4/2004; el canje en BEAC terminó el 30/9/2006. La ficha enlaza documentos de las familias.
- La sección de monedas demonetizadas publica una tabla con título, tamaño, ámbito y año; en la consulta aparece una nota de 2026 relativa a la demonetización de la antigua gama.
- Hay PDFs institucionales asociados a las familias y a la historia. Una brochure oficial de la BEAC contiene una prohibición expresa de reproducción o representación, total o parcial, del texto y/o billetes contenidos en esa publicación. Sus imágenes quedan descartadas; no se debe interpretar que la presencia de archivos descargables concede derechos.

**Extracción controlada recomendada:**
- Mantener un manifiesto pequeño de URLs oficiales por familia, con idioma, fecha de revisión, hash/contenido observado y enlace de origen.
- Extraer solo texto HTML visible: denominación, tipo/gama, fechas, estado legal, descripciones y enlaces documentales.
- Tratar los PDF como documentos de referencia; extraer metadatos textuales solo cuando el contenido y sus condiciones lo permitan. No guardar ni redistribuir imágenes.
- Registrar por separado la fecha de emisión, entrada en circulación, retirada de curso legal y fin del canje: no son el mismo evento.
- Toda modificación detectada genera una propuesta revisable. No inferir el estado actual solo por la existencia de una página bajo «signes monétaires».
- Revalidar con las decisiones y notas oficiales de demonetización, especialmente la nota de 2026 de monedas antiguas.

Fuentes:
- [BEAC — Signes monétaires](https://www.beac.int/billets-pieces/signes-monetaires/)
- [BEAC — Billets de la gamme 2020](https://www.beac.int/billets-pieces/signes-monetaires/billets-de-gamme-2020/)
- [BEAC — Billets démonétisés](https://www.beac.int/billets-pieces/signes-monetaires/billets-demonetises/)
- [BEAC — Pièces démonétisées](https://www.beac.int/billets-pieces/signes-monetaires/pieces-demonetisees/)
- [BEAC — brochure du 30ème anniversaire (incluye prohibición expresa de reproducción)](https://www.beac.int/wp-content/uploads/2016/11/billets-et-pieces-brochure-du-30eme-anniversaire.pdf)
- [Estatutos BEAC revisados en 2021, art. 74](https://www.beac.int/wp-content/uploads/2021/11/Statuts-de-la-BEAC-modifi%C3%A9s-2021.pdf)

### 3. BCEAO (XOF): estructura y extracción controlada

**Hallazgo:** la BCEAO también mantiene páginas HTML oficiales separadas por estado y tipo de pieza. No se ha identificado API pública, feed específico de emisiones ni dataset estructurado descargable.

- El índice [Billets et pièces](https://www.bceao.int/fr/content/billets-et-pieces) enlaza billetes con curso legal, billetes demonetizados, billetes anteriores a la BCEAO y monedas en circulación.
- La sección de billetes retirados organiza el material por cada uno de los ocho estados miembros; la sección de billetes anteriores a BCEAO es una categoría histórica separada.
- La página de monedas en circulación publica para las piezas de 500 y 200 FCFA fecha de puesta en circulación (24/12/2003), diámetro, grosor, peso, composición bicolor y temas de anverso/reverso. No es un inventario exhaustivo de todas las denominaciones.
- La página de historia del franco CFA distingue la zona UMOA/BCEAO (ocho miembros) de la zona CEMAC/BEAC (seis miembros); no se deben fusionar XOF y XAF en una moneda o autoridad única.

**Extracción controlada recomendada:**
- Mantener URLs de índice y páginas hijas por estado/serie; detectar altas o cambios en el HTML y en sus enlaces.
- Extraer texto técnico y cronológico, enlazando cada dato con su página concreta.
- Para galerías históricas, tratar cada imagen como referencia no reutilizable salvo licencia expresa del archivo; no descargar en lote.
- No asumir que la página «en circulation» enumera toda la familia: usarla como muestra parcial y mantener los huecos explícitos.
- Revisar la sección de billetes anteriores a BCEAO por país/territorio y periodo antes de modelar esos ejemplares.

Fuentes:
- [BCEAO — Billets et pièces](https://www.bceao.int/fr/content/billets-et-pieces)
- [BCEAO — Billets ayant cours légal](https://www.bceao.int/fr/content/billets-et-pieces)
- [BCEAO — Anciens billets retirés](https://www.bceao.int/album-photo/anciens-billets-de-la-bceao-retires-de-la-circulation)
- [BCEAO — Billets antérieurs à la BCEAO](https://www.bceao.int/album-photo/billets-anterieurs-la-bceao)
- [BCEAO — Pièces en circulation](https://www.bceao.int/fr/content/pieces-en-circulation)
- [BCEAO — Histoire du franc CFA et estados miembros](https://www.bceao.int/fr/content/histoire-du-franc-cfa)

### 4. Cuba (CUP/CUC): fuentes primarias y límite de cobertura

**Hallazgo:** se han encontrado instrumentos normativos primarios que permiten verificar hechos de emisión y algunos atributos, pero no un catálogo oficial abierto, estructurado y con licencia reutilizable para cubrir las series CUP/CUC.

- El [Decreto-Ley 361/2018 del Banco Central de Cuba](https://233773342789-lic.s3.eu-central-1.amazonaws.com/attachments/legislation/cuba/Decreto%20No.361%20-%20Banco%20central%20de%20Cuba_14.09.2018.pdf), publicado en la Gaceta Oficial, establece que el Banco Central tiene el derecho exclusivo de emitir moneda nacional y responsabilidad sobre billetes y monedas (art. 61). El art. 65 exige autorización previa del Banco Central para publicidad que utilice total o parcialmente billetes o monedas que tengan o hayan tenido curso legal o sus reproducciones. La tercera disposición especial también confirma que el Banco Central aprueba y supervisa emisiones numismáticas conmemorativas.
- Se localizó el texto de la [Resolución 357/1994 del Banco Nacional de Cuba sobre la emisión del peso convertible](https://www.oncubanews.com/wmag/wp-content/uploads/2013/12/5.01-Resoluci%C3%B3n-No.-357-de-de-20-de-diciembre-de-1994.-Sobre-la-emisi%C3%B3n-del-peso-convertible.pdf). Es una norma primaria reproducida en un servidor no institucional, no un repositorio oficial. El texto describe la emisión inicial de billetes CUC y enumera denominaciones de 1, 3, 5, 10, 20, 50 y 100 pesos convertibles, con rasgos de diseño y dimensiones. Sirve como pista documental para contrastar, no como dataset ni como permiso de reutilización.
- La [Resolución 50/2003](https://www.cibercuba.com/s/gacetaoficial/resolucion-50-de-2003-de-banco-central-de-cuba) documenta la desmonetización de billetes CUP impresos por el Banco Nacional hasta 1990. El texto se ha localizado en una reproducción secundaria de la Gaceta; conviene localizar el ejemplar oficial antes de utilizarlo como base de datos.
- Se encontró una referencia bibliográfica a un catálogo impreso del Museo Numismático del Banco Nacional de Cuba, «Cuba: Emisiones de Monedas y Billetes 1915–1980», con descripción de campos (fechas, impresor, colores, medidas, aleación, peso y diámetro). No se ha localizado un ejemplar digital oficial abierto ni licencia de reutilización; la referencia comercial no valida el contenido del libro.
- Las búsquedas en los dominios institucionales consultados no localizaron API, CSV, catálogo descargable ni política abierta de reutilización para diseños/imagenes CUP/CUC.

**Conclusión:** para Cuba se puede mantener un esqueleto cronológico apoyado en legislación y fuentes secundarias claramente etiquetadas, pero no generar una carga automática ni declarar completa ninguna serie. Las denominaciones de la Resolución 357/1994 corresponden a la emisión inicial descrita por ese texto, no prueban por sí solas todas las variantes, fechas o emisiones CUC posteriores.

**Restricción de imágenes:** no reutilizar billetes/monedas cubanos ni reproducciones de ellos. El art. 65 del Decreto-Ley 361/2018 exige autorización previa para usos publicitarios; D-008 prohíbe contactar para pedir excepciones. Mantener placeholders y enlaces de referencia. No se ha localizado licencia abierta que permita salvar esta restricción.

Fuentes:
- [Gaceta Oficial — Decreto-Ley 361/2018 (copia digital del texto oficial)](https://233773342789-lic.s3.eu-central-1.amazonaws.com/attachments/legislation/cuba/Decreto%20No.361%20-%20Banco%20central%20de%20Cuba_14.09.2018.pdf)
- [Resolución 357/1994 — texto reproducido, alojamiento no institucional](https://www.oncubanews.com/wmag/wp-content/uploads/2013/12/5.01-Resoluci%C3%B3n-No.-357-de-de-20-de-diciembre-de-1994.-Sobre-la-emisi%C3%B3n-del-peso-convertible.pdf)
- [Resolución 50/2003 — reproducción secundaria de la Gaceta Oficial](https://www.cibercuba.com/s/gacetaoficial/resolucion-50-de-2003-de-banco-central-de-cuba)
- [Referencia bibliográfica del catálogo del Museo Numismático 1915–1980](https://www.cubacollectibles.com/cuba-book-numismatic-museum-cat.html)
- [Bundesbank — metadatos sobre Cuba y unificación monetaria](https://www.bundesbank.de/resource/blob/710190/bdb65d76a0d2f93425fdb54224dc87ef/472B63F073F071307366337C94F8C870/metadaten-en-data.pdf)

### 5. Resultado operativo

| Fuente | Estructura encontrada | Automatización realista | Reutilización |
|---|---|---|---|
| EUR-Lex/CELLAR | SPARQL, REST, RSS/Atom, XML Formex, HTML/PDF | **Alta para detección y descarga de metadatos/textos**; falta probar consulta filtrada de monedas | Metadatos/textos sujetos a política de reutilización y derechos de terceros; imágenes monetarias excluidas por defecto |
| BEAC | HTML por familias/estado + PDFs | **Media**: extracción controlada por URLs conocidas y revisión de cambios; sin API localizada | No usar imágenes; brochure oficial prohíbe expresamente reproducción |
| BCEAO | HTML por categorías y país + galerías | **Media**: extracción controlada de textos y metadatos; sin API localizada | No se localizó licencia abierta de imágenes |
| Cuba CUP/CUC | Legislación y normas dispersas; catálogo impreso referenciado | **Baja**: investigación y curación manual; sin dataset ni API identificados | No usar imágenes; restricción legal y D-008 |

**Decisión de ingeniería recomendada, aún no implementada:** usar un pipeline de ingesta por lotes con manifiestos de fuentes, extracción de metadatos y staging de propuestas; no hacer scraping general ni cargar imágenes. EUR-Lex/CELLAR sería el primer adaptador automatizable. BEAC/BCEAO tendrían adaptadores de páginas específicas con revisión humana. Cuba seguiría como carga manual/documental hasta encontrar un catálogo primario reutilizable.

**Alcance jurídico:** revisión conservadora de documentación pública, no dictamen legal. No se ha contactado con proveedores, autoridades ni titulares; se mantiene D-008.


**Detalle técnico adicional verificado en la documentación de desarrollo CELLAR:** la Oficina de Publicaciones publica una guía para desarrolladores con ejemplo de consulta SPARQL y recuperación de ficheros. El grafo organiza cada publicación en jerarquía WEMI (Work, Expression, Manifestation, Item); el identificador/URL del fichero está en Item. La guía muestra el endpoint `https://publications.europa.eu/webapi/rdf/sparql` y descarga mediante URL de recurso CELLAR con negociación HTTP (por ejemplo, `Accept: application/zip;mtype=fmx4` y `Accept-Language`). Esto concreta el camino técnico y confirma que el adaptador no dependería de automatizar el HTML de EUR-Lex. La guía es un ejemplo de integración, no una consulta específica de monedas ya ejecutada. [Guía oficial de desarrolladores CELLAR](https://op.europa.eu/documents/d/cellar/cellar_ml_dataset_guide) · [Colección Postman oficial CELLAR](https://op.europa.eu/documents/d/cellar/cellartraining-postman_collection_january2025).


### 6. Prueba de concepto CELLAR: consulta preparada y límites de ejecución (25/11/2026)

**Verificado con un documento concreto:** el aviso oficial [C/2026/406 — Lituania](https://eur-lex.europa.eu/eli/C/2026/406/oj/eng) aparece en la serie C y contiene emisor, tema, descripción, diseñador, tirada estimada y fecha de emisión. El motor de búsqueda web recupera el texto completo del aviso. Esto confirma que la fuente primaria tiene los campos necesarios para una ficha de staging.

**Prueba de endpoint:** se intentó abrir el endpoint SPARQL con una consulta GET y acceder al feed de notificaciones desde el entorno de investigación. El endpoint y el feed están documentados oficialmente, pero el entorno de consulta rechazó las peticiones directas a esas URLs; el entorno de ejecución local tampoco dispone de salida DNS/red. Por tanto, **no se considera ejecutada una consulta SPARQL ni una descarga Formex**. No se afirma que CELLAR esté caído: el bloqueo es de acceso desde esta sesión.

**Consulta SPARQL preparada para ejecutar en el editor oficial** ([Advanced SPARQL Query Editor](https://op.europa.eu/en/advanced-sparql-query-editor)); utiliza el ELI de un aviso real y devuelve la jerarquía WEMI, idioma, formato e identificador del fichero:

~~~sparql
PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>
PREFIX purl: <http://purl.org/dc/elements/1.1/>
PREFIX owl: <http://www.w3.org/2002/07/owl#>

SELECT DISTINCT ?work ?expr ?languageCode ?title ?manifestation ?format ?item
WHERE {
  ?work owl:sameAs <http://data.europa.eu/eli/C/2026/406/oj> .

  ?expr cdm:expression_belongs_to_work ?work ;
        cdm:expression_uses_language ?language ;
        cdm:expression_title ?title .
  ?language purl:identifier ?languageCode .
  FILTER(STR(?languageCode) = "ENG")

  OPTIONAL {
    ?manifestation cdm:manifestation_manifests_expression ?expr ;
                   cdm:manifestation_type ?format .
    ?item cdm:item_belongs_to_manifestation ?manifestation .
  }
}
LIMIT 100
~~~

La consulta se ha construido a partir de las propiedades y relaciones que la documentación oficial utiliza para extraer WEMI y filtrar idioma. **Debe ejecutarse y validarse** en el editor: en particular, confirmar que el ELI aparece como owl:sameAs y que devuelve un Item Formex. Si CELLAR no expone ese ELI en esa relación, la alternativa es localizar el Work por el identificador de producción OJ/PUB y repetir la extracción desde su URI.

**RSS/Atom:** el feed de ingesta de CELLAR no es una alerta filtrada por monedas. Permite filtrar por fecha, tipo de evento (CREATE/UPDATE/DELETE) y clase WEMI, pero puede contener publicaciones de muchas colecciones. El patrón viable es consumirlo incrementalmente, deduplicar por cellarId/rootCellarId, recuperar el notice de cada Work y filtrar por título/clase/identificadores. EUR-Lex también permite crear alertas RSS personalizadas a partir de búsquedas guardadas, pero requiere sesión registrada. No se ha creado ninguna alerta ni se ha medido latencia.

**Conclusión de la prueba:** la fuente primaria y los campos de negocio están comprobados; la ruta de datos WEMI y el mecanismo de notificación están documentados; la ejecución de SPARQL, la recuperación del Item y la descarga/parseo de Formex quedan **pendientes de ejecución fuera de este entorno**. No escribir todavía un importador ni marcar la automatización como operativa.

Fuentes adicionales:
- [CELLAR Knowledge Graph: consultas y relaciones WEMI](https://op.europa.eu/en/web/cellar/cellar-data/metadata/knowledge-graph)
- [CELLAR RSS/Atom: parámetros de notificación y paginación](https://op.europa.eu/en/web/cellar/cellar-data/rss-and-atom-feeds)
- [EUR-Lex: alertas RSS personalizadas desde búsquedas guardadas](https://eur-lex.europa.eu/content/help/my-eurlex/my-searches.html?locale=en)
## 7. Evaluación de datasets especializados modernos — 27/11/2026

**Alcance:** localizar datasets especializados de monedas y billetes modernos con licencia explícita compatible. Evaluación documental; no se han descargado ni incorporado datos, no se ha contactado con proveedores y no se ha iniciado código de producto.

### Criterio de admisión

La disponibilidad pública no equivale a permiso de reutilización. Se considera candidato reutilizable únicamente cuando existe una licencia explícita compatible, sin perjuicio de comprobar derechos de terceros sobre los datos y especialmente sobre diseños e imágenes. La licencia del software o del esquema no se presume aplicable a todo el contenido.

### Candidatos recomendados para evaluación adicional

| Fuente | Cobertura y contenido observado | Licencia declarada | Mantenimiento / trazabilidad | Evaluación |
|---|---|---|---|---|
| [Open Coin Data — Coinection](https://github.com/Coinection/Open-Coin-Data) | Catálogo de monedas euro por 23 países emisores; monedas regulares y conmemorativas, organización por país/año e información de emisiones y tiradas. No cubre billetes ni monedas no euro. | CC BY 4.0 explícita en el repositorio; permite reutilización comercial y adaptación con atribución. | Actividad reciente comprobada: commit «Update 2026 week 47» del 19/11/2026. La procedencia granular de cada atributo y la cobertura completa por país/año requieren auditoría adicional. | **Recomendado como complemento euro**, no como fuente primaria única ni como sustituto de DOUE/CELLAR. |
| [Banknote Dimensions — Rising-Throne](https://github.com/Rising-Throne/banknote-dimensions) | Dataset especializado en características físicas de monedas y billetes; cobertura observada limitada a seis monedas (CHF, CNY, EUR, GBP, JPY y USD), 34 billetes y 38 monedas. Incluye dimensiones y otros atributos físicos. | CC BY 4.0 declarada en el proyecto. | Se documentan fuentes y confianza para atributos, pero parte de los valores son estimaciones. Mantenimiento y frecuencia de actualización no quedan suficientemente acreditados. La cobertura anunciada/planificada no debe confundirse con datos ya publicados. | **Recomendado como complemento técnico experimental**, con validación atributo por atributo. |
| [NumisLib — World Currencies Database](https://github.com/NumisLib/world-currencies-database) | Esquema y base relacional para países, monedas, denominaciones, monedas/billetes, especificaciones físicas, diseños, cecas e emisiones. Declara una base SQLite y exportaciones SQL/CSV. Cobertura real y exhaustividad por país no verificadas. | MIT explícita en README y archivo LICENSE del repositorio. La licencia del repositorio debe contrastarse con la procedencia/derechos de cada conjunto de datos y contribución antes de reutilizar el contenido. | Commits observados hasta 23/04/2026, incluidos cambios de restricciones únicas y corrección de duplicados. Trazabilidad de los datos a fuentes primarias insuficiente en la revisión realizada. | **Mantener en observación**. No importar hasta auditar muestras, cobertura y procedencia de registros. |

### Candidatos no admitidos

| Fuente | Motivo |
|---|---|
| [Numista](https://en.numista.com/) | Se mantiene excluida conforme a la evaluación contractual ya documentada: sus condiciones no garantizan la reutilización y redistribución prevista. No reabrir sin evidencia nueva. |
| [DataVault](https://datavault.coins/) | Las condiciones revisadas no permiten incorporar datos sustanciales a una base de datos/producto destinado a terceros; además, es un servicio de suscripción. No utilizar. |
| [Banknotes Online](https://www.banknotesonline.com/) y [TheBanknoteDB](https://www.thebanknotedb.com/) | No se ha acreditado licencia explícita compatible para reutilización del catálogo. La accesibilidad pública no basta. Excluir de ingesta; conservar como referencia solo si resulta útil. |
| [Syllogeum](https://www.syllogeum.org/) y [CANOA](https://www.canoa.org/) | Corpus orientados principalmente a moneda antigua; no satisfacen el alcance de moneda y billete moderno. Las condiciones pueden variar por colección/procedencia. No incorporarlos a este bloque. |

### Recomendación

No existe un dataset maestro que combine cobertura mundial moderna, monedas y billetes, licencia compatible, mantenimiento y trazabilidad suficiente.

1. Priorizar Open Coin Data para estudiar una posible complementación del catálogo euro, manteniendo DOUE/CELLAR y las autoridades emisoras como referencias primarias.
2. Evaluar Banknote Dimensions únicamente para enriquecer atributos físicos, conservando el nivel de confianza y la fuente de cada valor.
3. Mantener NumisLib en observación hasta auditar una muestra representativa de registros y confirmar la licencia aplicable al contenido, no solo al repositorio.
4. No incorporar imágenes de ninguno de estos datasets por el mero hecho de que el dataset tenga licencia abierta. Los derechos del diseño monetario y de cada imagen deben verificarse por separado, conforme a D-008.
5. No importar ni sincronizar datos en esta iteración. La eventual incorporación requerirá una decisión posterior y un mapeo explícito al modelo consolidado.

**Límites de la evaluación:** no se ha realizado una auditoría exhaustiva de todos los registros, ficheros, contribuciones o licencias de terceros. La compatibilidad indicada es una evaluación preliminar de las licencias declaradas y no un dictamen jurídico. No se ha contactado con ningún proveedor o titular.


## Alcance inicial del catálogo semilla — aprobado el 2026-12-01 (D-027)

El catálogo numismático semilla cubre seis contextos representativos:

1. España: peseta y euro.
2. Andorra: euro.
3. Cuba: CUP y CUC.
4. Ecuador: sucre y USD.
5. África occidental: XOF.
6. África central: XAF.

Este alcance es **ampliable** y no limita la ambición de catálogo mundial progresivo de D-023. Es una primera unidad de cobertura para organizar la curación y validar el modelo; no promete exhaustividad de países, periodos, denominaciones, variantes ni emisiones dentro de los contextos seleccionados.

### Estado de aceptación de fuentes

La inclusión de un contexto en el alcance no equivale a disponer de un dataset reutilizable. Las fuentes se evaluarán por separado para cada afirmación/atributo y según su finalidad:

- Wikidata CC0: fuente auxiliar potencial para entidades, identificadores y relaciones; no autoridad numismática única.
- Fuentes institucionales: referencia primaria para contrastar hechos y emisiones; el acceso público no implica licencia abierta de datos, textos o imágenes.
- Open Coin Data y Banknote Dimensions: candidatos condicionados; antes de aceptar registros se requiere auditar muestras, granularidad, procedencia por atributo, exactitud y licencia aplicable.
- NumisLib: pendiente de verificar el alcance real de la licencia sobre los datos y la trazabilidad de los registros.
- Numista: excluida conforme a D-008.

No se ha aprobado la reutilización de ninguna fotografía ni diseño monetario por el mero hecho de que un dataset o repositorio tenga licencia abierta. Los derechos de datos, textos, fotografías y diseños se mantienen separados. Los recursos sin autorización clara solo podrán conservarse como referencia/enlace, cuando proceda.

### Trabajo pendiente de F0-01

- Auditar muestras documentales de los candidatos sin descargar ni importar contenido.
- Registrar procedencia por atributo y limitaciones de calidad.
- Clasificar derechos y restricciones por tipo de material.
- Documentar el inventario conocido, las lagunas, exclusiones y fecha de corte.
- Distinguir fuentes aptas para reutilización, fuentes aptas solo para verificación/referencia y fuentes excluidas.

La aprobación de D-027 delimita el alcance semilla, pero no aprueba la incorporación de datasets, registros, textos, fotografías o diseños concretos. D-008 prevalece.


## Auditoría documental de candidatos para el catálogo semilla — 2026-12-01

Se revisaron las licencias declaradas y muestras representativas de los repositorios, sin clonar, descargar ni importar datasets o imágenes.

### Resultados por candidato

| Candidato | Evidencia revisada | Evaluación para el proyecto |
|---|---|---|
| Open Coin Data — Coinection | LICENSE declara CC BY 4.0. README describe un catálogo de monedas euro. Muestra: España, moneda conmemorativa de 2 € de 2024 (ID ES-2024-200-C), con país, valor, moneda, fecha, diseñador, descripción y tirada. | **Referencia auxiliar condicionada, no importación directa.** La licencia del repositorio es explícita, pero la muestra no aporta procedencia por atributo. Contrastar cada afirmación con DOUE/autoridad emisora antes de incorporarla. No reutilizar imágenes ni descripciones sin auditoría específica de sus derechos/procedencia. Cobertura limitada al euro; no cubre billetes, peseta, CUP/CUC, sucre ni XOF/XAF. |
| Banknote Dimensions — Rising-Throne | LICENSE declara CC BY 4.0 para `data/` y `datapackage.json`. README y muestra CSV/JSON revisados. Incluye fuentes, URL, fecha, confianza y referencia para cada grupo de atributos. | **Candidato reutilizable para atributos físicos auxiliares, sujeto a revisión por atributo.** La muestra EUR/USD es pertinente para parte del semilla; no cubre peseta, CUP/CUC, sucre como moneda propia, XOF ni XAF. Los valores `assumption` (grosor/peso modelados) no son mediciones y no deben presentarse como hechos. Los valores `community` requieren contraste independiente; conservar confianza, URL y fecha. No es un catálogo de diseños/emisiones. |
| NumisLib — World Currencies Database | README describe esquema y ficheros de base de datos/semillas; LICENSE contiene MIT, pero su texto se refiere a “Software” y documentación. La muestra/documentación no ofrece procedencia por registro/atributo ni una delimitación inequívoca de licencia de todos los datos. | **No aceptar para reutilización de datos.** Puede consultarse como referencia de modelado, pero no importar contenido mientras no se pueda acreditar licencia aplicable a los datos y trazabilidad suficiente. No contactar al proveedor conforme a D-008. |
| Wikidata | Datos estructurados CC0; las referencias y calidad varían por afirmación. | **Fuente auxiliar aceptable** para entidades, identificadores y relaciones, seleccionando afirmaciones con referencias adecuadas y conservando procedencia. No usar como catálogo numismático único ni asumir que medios/imágenes enlazados son CC0. |
| Fuentes institucionales | BCE/DOUE, AFA, Banco de España, Museo Numismático/BCE Ecuador, BCEAO/BEAC y fuentes oficiales nacionales. | **Fuentes de verificación primaria**, no autorización general de reutilización. Registrar hechos y enlaces; no copiar textos ni imágenes si no hay licencia explícita compatible. |

### Decisión operativa resultante

- No existe un dataset maestro aceptable para importar el catálogo semilla completo.
- Open Coin Data puede orientar la búsqueda de monedas euro; la aceptación de cada dato requiere contraste y procedencia por afirmación.
- Banknote Dimensions puede complementar especificaciones físicas puntuales, preservando atribución, fuente, fecha y confianza; excluir valores modelados si se pretende registrar medidas reales.
- NumisLib no supera el umbral de licencia/trazabilidad para reutilización de sus datos.
- Wikidata y las fuentes institucionales cumplen funciones auxiliares y de verificación, no sustituyen la curación numismática.
- No se aprueba ninguna imagen de terceros. Los derechos de fotografía y de diseño monetario se evalúan separadamente y D-008 prevalece.
- Para Cuba CUP/CUC, peseta histórica y monedas/billetes XOF/XAF persisten lagunas de catálogo estructurado abierto. Se documentan como cobertura pendiente; no se rellenarán con fuentes secundarias sin trazabilidad suficiente.

**Conclusión F0-01:** el alcance semilla está delimitado y los candidatos principales han sido auditados documentalmente a nivel de licencia declarada, estructura y muestras. La salida viable es un catálogo curado con fuentes institucionales y Wikidata como apoyo, más complementos muy acotados de Open Coin Data y Banknote Dimensions tras validación individual. No se descargó ni importó contenido, no se aprobaron imágenes, no se contactó con proveedores y no se implementó automatización.


## España — fuentes primarias para el primer lote (revisión 2026-12-23)

Fuentes consultadas para preparar la semilla inicial; se usan como referencia factual, no como permiso para copiar sus imágenes o textos:

- **FNMT-RCM, Historia de la peseta** — origen y evolución de la unidad, primera acuñación en 1869 y denominaciones de la última emisión circulante (1, 5, 10, 25, 50, 100, 200 y 500 pesetas): https://www.fnmt.es/es/historia-de-la-peseta
- **Banco de España, folleto de canje de monedas en pesetas** — identifica las monedas que estaban en circulación al inicio del euro y muestra 1, 5, 10, 25, 50, 100, 200, 500 y la pieza de 2.000 pesetas; advierte que los motivos podían variar: https://www.bde.es/f/webbde/INF/MenuVertical/BilletesYMonedas/ficheros/Canje_billetes_monedas_pesetas.pdf
- **Banco de España, Historia de la peseta** — establece el origen normativo de la peseta en 1868 y la acuñación inicial de 1869: https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/historia-peseta/
- **Banco de España, normativa de retirada de monedas** — retirada desde 1-1-2002 y pérdida de poder liberatorio desde 1-3-2002: https://app.bde.es/clf_www/leyes.jsp?id=24453
- **FNMT-RCM, sistema monetario euro 2015** — confirma las ocho denominaciones estándar, sus características físicas y el cambio de efigie de Juan Carlos I a Felipe VI en la emisión de 2015: https://www.fnmt.es/coleccionista/anos-anteriores/emisiones-2015/sistema-monetario-euro-2015-no-circulado
- **FNMT-RCM, emisiones de 2 euros** — fuente institucional de descripción de las emisiones conmemorativas españolas; incluye la Cueva de Altamira (2015) y el Monasterio de Poblet (2026): https://www.fnmt.es/productos-y-servicios/moneda-y-billetes/moneda-circulante/emisiones-de-2-euros
- **BCE, monedas conmemorativas de 2 euros** — confirma que las monedas de 2 euros conmemorativas son competencia nacional y que el Diario Oficial de la UE es la fuente multilingüe autorizada para los anuncios de nuevas emisiones: https://www.ecb.europa.eu/euro/coins/comm/html/index.en.html

**Cautelas:** la documentación del Banco de España sobre monedas de peseta indica que los motivos de anverso/reverso variaban entre emisiones; una denominación no basta para crear una ficha de diseño. La FNMT documenta un cambio de efigie en las monedas de 1 y 2 euros desde 2015, que debe representarse como diseño/emisión diferenciado sin duplicar automáticamente los otros seis valores. Los datos de tirada, metal, diámetro y año solo se incorporarán cuando la fuente los atribuya a la emisión concreta. No se reutilizan las imágenes de estas páginas: se aplican D-008 y las restricciones específicas de reproducción monetaria; placeholder por defecto.


## España — órdenes oficiales de las emisiones finales de peseta (2026-12-23)

Fuentes primarias añadidas para identificar diseños y emisiones concretos:

- [BOE-A-2000-10671 — Orden de 26 de mayo de 2000](https://www.boe.es/eli/es/o/2000/05/26/%282%29): acuerda para 2000 la emisión, acuñación y puesta en circulación de 1, 5, 10, 25, 50, 100, 200 y 500 pesetas; el apartado tercero describe anverso y reverso de cada denominación. El apartado sexto atribuye la acuñación a FNMT-RCM y la puesta en circulación al Banco de España.
- [BOE-A-1999-23605 — Orden de 30 de noviembre de 1999](https://www.boe.es/diario_boe/txt.php?id=BOE-A-1999-23605): acuerda la emisión y puesta en circulación de la moneda de 2.000 pesetas de 2000 dedicada al V Centenario de Carlos V; especifica plata de ley mínima 925 milésimas, 18 g y 33 mm, además de los motivos.
- [BOE-A-2001-5931 — Orden de 22 de marzo de 2001](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2001-5931): acuerda la emisión y puesta en circulación de la moneda de 2.000 pesetas de 2001; la identifica como última emisión circulante de 2.000 pesetas iniciada en 1994 y describe la Matrona Hispania. Especifica plata de ley mínima 925 milésimas, 18 g y 33 mm.
- [Banco de España — Folleto de canje de monedas en pesetas](https://www.bde.es/f/webbde/INF/MenuVertical/BilletesYMonedas/ficheros/Canje_billetes_monedas_pesetas.pdf): confirma qué denominaciones estaban en circulación el 1-1-2002, describe características físicas y presenta las emisiones de 2.000 pesetas de 1994 a 2001. Advierte expresamente que los motivos de las monedas ordinarias variaban por año.

**Criterio de catalogación:** la emisión ordinaria de 2000 y la moneda circulante de 2.000 pesetas de 2001 se separan de las monedas proof/conmemorativas de 2.000 pesetas emitidas en 2001. El valor facial y el año no identifican por sí solos un diseño. Estas fuentes oficiales sirven para verificar hechos y no conceden por sí mismas derechos de reproducción de imágenes.


- [Naciones Unidas — Standard Country or Area Codes for Statistical Use](https://digitallibrary.un.org/nanna/record/286187/files/ST_ESA_STAT_SER.M_49_Rev.4-ES.pdf): tabla de códigos de país, con España identificada como ES / ESP / 724. Referencia para los códigos geográficos del emisor; no es fuente numismática.
- [ISO 4217 Maintenance Agency — Amendment 114](https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/amendments/dl_currency_iso_amendment_114.pdf): mueve la peseta española (ESP, 724) a la lista de códigos históricos con fecha 2002-03.


## España — órdenes BOE para la serie de 2.000 pesetas de 1994–1999 (consulta 2026-12-23)

Se utilizan como fuentes primarias para la descripción de cada emisión, sus características legales y la puesta en circulación:
- [BOE-A-1994-16227 — Orden de 8 de julio de 1994](https://www.boe.es/eli/es/o/1994/07/08/(2)).
- [BOE-A-1995-8216 — Orden de 24 de marzo de 1995](https://www.boe.es/eli/es/o/1995/03/24/(2)). La tirada de 6.151.000 piezas para 1995 se confirma retrospectivamente en la disposición adicional de la Orden de 1996.
- [BOE-A-1996-5092 — Orden de 23 de febrero de 1996](https://www.boe.es/eli/es/o/1996/02/23/(5)).
- [BOE-A-1997-9215 — Orden de 17 de abril de 1997](https://www.boe.es/eli/es/o/1997/04/17/(5)).
- [BOE-A-1998-2981 — Orden de 3 de febrero de 1998](https://www.boe.es/eli/es/o/1998/02/03/(4)). La tirada de 2.324.000 piezas para 1998 se confirma retrospectivamente en la disposición adicional de la Orden de 1999.
- [BOE-A-1999-8865 — Orden de 12 de abril de 1999](https://www.boe.es/eli/es/o/1999/04/12/(1)).

Las seis órdenes fijan plata de ley mínima 925 milésimas, peso 18 g ±1 %, diámetro 33 mm ±0,1 mm, forma circular y canto liso. No se rellenan tiradas no verificadas. La Orden de 1994 advierte que la moneda tendría una trascendencia limitada como medio de pago y volumen relativamente reducido, aunque acuerda su puesta en circulación y poder liberatorio. El folleto del Banco de España, sección III, permite contrastar los motivos anuales y la inclusión de estas piezas entre las monedas de 2.000 pesetas. No se copian imágenes ni textos de las fuentes.


## Candidatos oficiales de billetes (evaluación 2026-12-25)

- **Deutsche Bundesbank — billetes DEM BBK3/BBK3a:** páginas oficiales con fichas por denominación, descripciones de anverso/reverso, dimensiones y primera fecha de emisión. Las imágenes preexistentes del archivo se ofrecen sin coste, con condiciones específicas de reproducción de billetes retirados. No se ha identificado API pública estable ni descarga masiva estructurada; revisar términos de reutilización de los metadatos antes de automatizar. Estado: fuente primaria de referencia, conector no aprobado.  
  https://www.bundesbank.de/en/tasks/cash-management/dem-banknotes-and-dem-coins/-/dem-banknotes-623628
- **BCE — billetes de peseta española:** lista denominaciones y motivos de series antiguas y nuevas, pero no sustituye un inventario por emisión, fecha, firma y variante ni se ha verificado una API de catálogo. Estado: fuente oficial de contraste, no conector automatizado.  
  https://www.ecb.europa.eu/euro/exchange/es/html/index.uk.html

\n\n## Evaluación multidominio para importadores (2026-12-25)\n\n- **CELLAR / EUR-Lex:** fuente primaria reutilizable para metadatos de avisos del Diario Oficial. EUR-Lex ofrece CSV con enlaces a XML Formex, notificaciones y acceso a metadatos/contenido CELLAR mediante SPARQL y REST. La reutilización de texto/documentos debe respetar las condiciones publicadas y no se extiende automáticamente a imágenes/diseños. Referencia: https://eur-lex.europa.eu/content/help/data-reuse/reuse-contents-eurlex-details.html\n- **España, moneda euro:** C/2025/3839 acredita emisor, tema, descripción, volumen estimado y fecha de emisión para la conmemorativa de Salamanca. No representa catálogo general de moneda española.\n- **Mónaco, moneda euro:** C/2026/419 describe las ocho denominaciones nacionales y fecha de emisión septiembre de 2025. Es un buen candidato para probar repetición de ocho denominaciones bajo un mismo aviso.\n- **Alemania, billetes DEM:** Bundesbank BBK3 aporta fichas estructuradas por denominación con color, dimensiones, motivos de anverso/reverso y primera emisión; las series históricas anteriores se enlazan mediante PDF. La institución indica que imágenes existentes del archivo se pueden descargar gratuitamente, pero las condiciones de reproducción de billetes exigen precauciones. No se ha identificado API pública ni exportación de catálogo en lote; HTML/PDF son candidatos a extracción controlada, no conector aprobado.\n- **España, billetes históricos:** el Gabinete Numismático del Banco de España conserva billetes españoles desde 1783 y publicaciones de referencia. La landing consultada no es un catálogo de emisiones estructurado ni prueba una API. Fuente útil para construir el marco de referencia y descubrir publicaciones, no importador automatizable validado.\n- **Decisión técnica provisional:** priorizar CELLAR para monedas euro oficiales; probar Bundesbank como segundo dominio de estructura distinta; mantener los billetes españoles como conjunto de descubrimiento y auditoría hasta hallar un índice estructurado descargable. No prometer que una fuente cubra todos los billetes españoles.\n

## Extractor Bundesbank BBK3/BBK3a — 2026-12-25

- Implementado `scripts/catalog_ingestion/bundesbank_dem_import.py`: descarga únicamente la página oficial de fichas DEM (límite 8 MiB), extrae tablas por denominación y produce candidatos con campos color, dimensiones, anverso, reverso y primera emisión.
- La salida conserva fuente y encabezado; duplicados quedan ambiguos, campos ausentes se declaran y todo queda `needs_review`, `published=false`. No descarga imágenes ni escribe en Supabase.
- Pruebas sintéticas añadidas para extracción, duplicados y rechazo de URL externa. No se afirma todavía que la extracción contra el HTML real haya pasado; requiere ejecución con salida de red.
- La página oficial consultada expone las ocho denominaciones BBK3/BBK3a: 5, 10, 20, 50, 100, 200, 500 y 1.000 DEM. El archivo visual incluye variantes adicionales de 50, 100 y 200 DEM, por lo que denominación y emisión/año deben ser claves separadas; no se debe colapsar cada valor facial en un único diseño.
- El archivo oficial ofrece imágenes digitales gratuitas para uso publicable cuando no existan derechos de terceros, con atribución y solicitud/contacto según el caso. No se han importado imágenes. Evaluar la ficha y las condiciones por activo antes de habilitar descarga automática.
- Fuente: https://www.bundesbank.de/en/tasks/cash-management/dem-banknotes-and-dem-coins/-/dem-banknotes-623628
- Archivo visual: https://www.bundesbank.de/en/bundesbank/numismatics/pictures-archive/banknotes-of-the-bbk-iii-iiia-series-616554


### Archivo de imágenes BBK III/IIIa: variantes por año

La página oficial del archivo visual lista 11 combinaciones denominación/año con anverso y reverso: 5 DEM (1991), 10 DEM (1999), 20 DEM (1991), 50 DEM (1991 y 1996), 100 DEM (1989 y 1996), 200 DEM (1989 y 1996), 500 DEM (1991) y 1.000 DEM (1991). La ficha descriptiva general de BBK3/BBK3a solo presenta una entrada por cada uno de los ocho valores faciales; por tanto, no se debe deduplicar por denominación. El indexador `bundesbank_archive_index.py` empareja etiquetas de anverso/reverso por denominación y año y conserva referencias, sin descargar las imágenes. Fuente: https://www.bundesbank.de/en/bundesbank/numismatics/pictures-archive/banknotes-of-the-bbk-iii-iiia-series-616554
