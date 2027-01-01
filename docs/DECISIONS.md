# Registro de decisiones

Registro vivo de decisiones de producto. Las propuestas no aprobadas se etiquetan como **PENDIENTE**.

## D-001 — Alcance del catálogo progresivo

- **Estado:** Aprobada.
- **Decisión:** catálogo mundial progresivo; no se promete exhaustividad global. El MVP cubre España (pesetas y euros, incluidas conmemorativas) y algunos emisores adicionales.
- **Motivo:** priorizar fiabilidad y validar el modelo antes de escalar cobertura.

## D-002 — Identidad de una pieza del álbum

- **Estado:** Aprobada.
- **Decisión:** anverso y reverso determinan la identidad visual base. Diferencias de diámetro o composición, por sí solas, no crean otra ficha de álbum; se distinguen cuando el cambio es visualmente relevante o el usuario quiere controlar esa variante.
- **Motivo:** evitar fragmentar el álbum por variantes técnicas que no aportan valor al inventario inicial.

## D-003 — Separación entre diseño, emisión y ejemplar

- **Estado:** Aprobada.
- **Decisión:** modelar por separado el diseño/pieza visual, sus emisiones y los ejemplares/posesiones de cada usuario. El año no genera una ficha visual distinta automáticamente.
- **Motivo:** mantener una identidad estable aunque existan años, acuñaciones o tiradas diferentes.

## D-004 — Privacidad y compartición

- **Estado:** Aprobada.
- **Decisión:** cada usuario tiene inventario independiente y privado por defecto. Puede compartir voluntariamente la colección o partes de ella en modo solo lectura. Nadie puede modificar el inventario de otro usuario.
- **Fuera de alcance:** marketplace y red social.

## D-005 — Imágenes ausentes

- **Estado:** Aprobada.
- **Decisión:** una pieza puede existir sin fotografía. Se mostrará una ilustración/silueta neutra hasta disponer de imagen propia o de una fuente con licencia compatible.
- **Motivo:** no bloquear el catálogo por derechos de imagen.

## D-006 — Comportamiento del álbum y preferencias

- **Estado:** Aprobada.
- **Decisión:** mostrar un selector visible de emisor/país; ordenar por denominación por defecto; permitir filtrar por monedas y billetes; conservar filtros y preferencias por usuario entre sesiones y dispositivos.
- **UX adicional:** controles «Lo tengo / Me falta» y piezas faltantes atenuadas, estilo álbum de cromos.
- **Motivo:** hacer descubrible la navegación y evitar reaplicar filtros en cada visita.

## D-007 — Trabajo en ramas

- **Estado:** Aprobada.
- **Decisión:** trabajar en ramas y proponer cambios mediante pull request; no modificar `main` directamente ni fusionar sin autorización explícita.


## D-008 — Política conservadora de fuentes y reutilización

- **Estado:** Aprobada.
- **Decisión:** utilizar únicamente datos, imágenes y materiales cuya reutilización en el proyecto esté respaldada por una licencia abierta explícita, dominio público verificable o permiso ya concedido. No contactar con proveedores ni titulares para solicitar excepciones o aclaraciones. Si las condiciones son ambiguas, restrictivas o no se pueden comprobar, no incorporar el material; usar la fuente solo como referencia bibliográfica/enlace o dejar un placeholder.
- **Aplicación:** Wikidata para datos estructurados CC0; Wikimedia Commons solo para archivos cuya licencia individual permita el uso previsto y tras registrar atribución y condiciones; Natural Earth para cartografía en dominio público; fuentes oficiales para verificar hechos, sin reutilizar automáticamente sus imágenes o textos protegidos. Numista queda excluida como fuente de importación o integración mientras no exista una licencia pública inequívoca compatible con el uso previsto.
- **Motivo:** evitar riesgos contractuales y de propiedad intelectual, mantener el presupuesto objetivo de 0 € y no añadir decisiones legales innecesarias al usuario.
- **Consecuencia:** primar catálogo pequeño y fiable, aunque haya menos imágenes o cobertura; las fichas sin imagen usarán placeholder.


## D-009 — Prototipo interactivo previo al cierre de Fase 0

- **Estado:** Aprobada.
- **Decisión:** se autoriza construir un prototipo desechable de validación UX antes de aprobar el cierre de Fase 0. Debe ser web responsive, móvil primero y usable también en ordenador. Se probará en navegador móvil Android y escritorio.
- **Alcance:** navegación y flujos simulados con datos ficticios claramente identificados; álbum, emisores/monedas/series, ficha, marcar posesión y faltantes, cantidades, búsqueda, filtros, orden, indicadores básicos, simulación de alta/edición e importación y ajustes cuando aporten valor a la validación.
- **Límites:** sin backend, autenticación real, sincronización, persistencia de servidor, catálogo real, importación efectiva, servicios externos ni imágenes de terceros. Los cambios solo se conservan durante la sesión del prototipo. No crear arquitectura de producción ni reutilizar el prototipo como base automática del MVP.
- **Separación de Fase 0:** esta autorización es una excepción limitada para validar experiencia de uso y viabilidad de interfaz; **no** supone cierre de Fase 0, aprobación del modelo de datos, autorización para iniciar el MVP ni permiso para incorporar código de producto.
- **Criterio de salida:** el usuario y su amigo pueden recorrer los flujos principales en móvil y escritorio, registrar problemas y decidir qué ajustar antes de cerrar Fase 0.
- **Motivo:** reducir incertidumbre de diseño y usabilidad antes de comprometer arquitectura y desarrollo de producto.


## D-010 — Alcance visual del prototipo UX

- **Estado:** Aprobada (aclaración de D-009, 2026-11-26).
- **Decisión:** el prototipo será ante todo una maqueta visual interactiva, móvil primero y responsive, para validar aspecto, navegación y usabilidad de las funcionalidades principales. No se pretende simular fielmente toda la lógica ni los procesos operativos del futuro producto.
- **Interacciones suficientes:** navegación entre inicio, emisor, moneda, serie, álbum y ficha; marcar/desmarcar posesión; ajustar una cantidad sencilla; observar progreso; búsqueda, filtros y orden básicos con respuesta visible.
- **No requerido:** formularios completos de administración, alta/edición funcionales, carga/importación simulada, validación de ficheros, persistencia, lógica de negocio exhaustiva, backend o arquitectura de producción. Se pueden representar visualmente como elementos estáticos o dejarse fuera si no ayudan a validar UX.
- **Datos y recursos:** datos ficticios y placeholders propios/neutros; sin material de terceros no autorizado, conforme a D-008.
- **Tecnología:** priorizar la vía más rápida y sencilla que permita una demo navegable en navegador Android y escritorio. No imponer framework ni modularidad de producción; decidir tras inspeccionar el repositorio.
- **Separación:** mantiene íntegramente los límites de D-009. No cierra Fase 0, no aprueba el modelo ni autoriza el MVP.
- **Motivo:** el objetivo es obtener feedback temprano de diseño y usabilidad, no construir una aplicación simulada.


## D-011 — El feedback del prototipo no bloquea la Fase 0

- **Estado:** Aprobada (2026-11-26).
- **Decisión:** continuar las tareas de descubrimiento aunque el feedback del prototipo UX todavía no haya llegado. La revisión UX se difiere y deja de ser una dependencia para avanzar en modelo, catálogo, fuentes e infraestructura.
- **Alcance de la decisión:** no se cancela la revisión. Cuando el usuario y su amigo aporten feedback, se analizará y se utilizará para ajustar UX y alcance V1. La revisión propia en Android y escritorio también sigue pendiente.
- **Prioridad inmediata:** validar estructuralmente `docs/DATA_MODEL.md` con Andorra, Cuba CUP/CUC, Ecuador, euro, XOF/XAF y peseta, contrastando los requisitos con `docs/CATALOG_SOURCES.md`.
- **Límites:** Fase 0 permanece abierta; esta decisión no aprueba su cierre ni autoriza código de producto/MVP. D-008 sigue vigente. La investigación CELLAR queda aparcada salvo petición expresa.
- **Motivo:** el feedback visual puede recogerse sobre una versión funcional más adelante y no justifica detener la reducción de riesgos de catálogo y modelo.

## D-012 — Autoridad monetaria independiente

- **Estado:** Aprobada (2026-11-26).
- **Decisión:** modelar `monetary_authority` como entidad institucional independiente de `issuer`, relacionada con monedas mediante relaciones temporales y tipadas que identifiquen sus funciones (política monetaria, autoridad monetaria o emisión de billetes).
- **Límites:** no sustituye al emisor político/legal de una pieza. Cecas e imprentas son productores físicos, no autoridades por fabricar. No exigir poblar autoridades históricas sin fuentes suficientes.
- **Motivo:** representar BCEAO/BEAC, BCE/Eurosistema, bancos centrales nacionales y autoridades históricas sin confundir institución, territorio y emisor.

## D-013 — Roles temporales de la relación emisor-moneda

- **Estado:** Aprobada (2026-11-26).
- **Decisión:** sustituir `issuer_currency.issues_own` por roles tipados y temporalmente delimitados. Roles iniciales: `uses`, `legally_issues` y `has_authorized_coinage`; un emisor puede tener varios roles documentados.
- **Límites:** uso no implica competencia legal de emisión. Acuñación/impresión física y membresía en una unión monetaria se modelan por separado. Cada rol requiere procedencia.
- **Motivo:** distinguir estados usuarios, emisores legales y estados autorizados a emitir moneda propia dentro de una moneda compartida.

## D-014 — Cronología de estados monetarios

- **Estado:** Aprobada (2026-11-26).
- **Decisión:** representar cambios legales/económicos mediante eventos tipados, fechados y asociados al ámbito afectado (moneda, relación emisor-moneda o emisión y, cuando proceda, jurisdicción). Tipos iniciales: introducción, inicio de circulación/curso legal, fin de curso legal, retirada de circulación, fin de canje y desmonetización.
- **Límites:** no usar un único estado global como verdad primaria. Una etiqueta podrá derivarse o ser descriptiva. No inventar fechas ausentes. «Conmemorativa» o «no destinada a circulación» es característica de emisión, no estado legal de moneda.
- **Motivo:** distinguir coexistencia, retirada, canje y desmonetización, que pueden ocurrir en fechas diferentes y afectar a ámbitos distintos.

## D-015 — Reutilización de caras en diseños

- **Estado:** Aprobada (2026-11-26).
- **Decisión:** permitir caras/anversos/reversos reutilizables mediante `design_side`; `catalog_design` referencia la pareja concreta de caras.
- **Límites:** identidad visual sigue siendo la combinación de anverso y reverso conforme a D-002. Compartir una cara no fusiona diseños ni crea fichas por cara. La reutilización de imágenes sigue sujeta a D-008.
- **Motivo:** evitar duplicación de caras comunes, especialmente en monedas euro, sin alterar la identidad del álbum.

## D-016 — Transiciones monetarias tipadas

- **Estado:** Aprobada (2026-11-26).
- **Decisión:** representar relaciones dirigidas entre monedas mediante `currency_transition`, con tipo inicial `replacement` o `redenomination`, periodo y factor exacto opcional (unidades destino por unidad origen).
- **Límites:** no asumir que sustitución implica conversión fija. La coexistencia ordinaria se representa con periodos/eventos de uso y estado, no como transición. Registrar circulación paralela solo si existe régimen transitorio específico documentado. XOF y XAF siguen siendo monedas distintas.
- **Motivo:** distinguir sustitución, redenominación y coexistencia sin relaciones ambiguas.

## D-017 — Denominaciones y valores faciales exactos

- **Estado:** Aprobada (2026-11-26).
- **Decisión:** conservar denominación original y añadir, cuando esté documentado, valor facial normalizado como racional exacto (numerador/denominador enteros) respecto de la unidad principal. Se podrá conservar etiqueta de unidad/subunidad.
- **Límites:** no usar coma flotante ni crear monedas independientes para subunidades sin existencia monetaria/legal propia. Para sistemas históricos no decimales o datos incompletos, conservar texto y normalizar solo con equivalencia acreditada.
- **Motivo:** permitir ordenación/comparación fiables sin confundir subunidades —como el centavo ecuatoriano— con monedas independientes.


## D-018 — Atribución de autoridad monetaria por emisión

- **Estado:** Aprobada (2026-11-26).
- **Decisión:** permitir una relación opcional y temporal entre `catalog_issue` y `monetary_authority`, con rol controlado y procedencia. Roles iniciales: `legal_issuer` (competencia/responsabilidad legal de emisión) y `operational_issuer` (ejecución o puesta en circulación).
- **Límites:** no exigir la relación cuando no aporte precisión o falte evidencia. Cecas e imprentas siguen siendo productores físicos, no autoridades. No confundir emisión legal con puesta en circulación.
- **Motivo:** atribuir responsabilidades institucionales a emisiones concretas cuando una moneda y periodo incluyen varias autoridades o funciones.

## D-019 — Intención de circulación y unidades nominales de colección

- **Estado:** Aprobada (2026-11-26).
- **Decisión:** incorporar en `catalog_issue` un atributo opcional y controlado de intención de circulación, con valores iniciales `intended_for_circulation` y `not_intended_for_circulation`. Conservar denominaciones y unidades nominales originales de piezas de colección aunque la unidad no sea una moneda oficial independiente.
- **Límites:** ausencia del atributo significa desconocido; no inferir que una pieza no circuló por falta de evidencia. Las categorías de prueba/patrón quedan separadas. No crear una entidad `currency` para una unidad nominal no oficial (por ejemplo, diners) por el mero hecho de aparecer en una pieza. Normalizar solo cuando exista una unidad de referencia documentada.
- **Motivo:** representar emisiones no circulantes y piezas de colección sin inventar monedas legales ni mezclar intención con estado jurídico efectivo.

## D-020 — Naturaleza oficial o de facto del uso monetario

- **Estado:** Aprobada (2026-11-26).
- **Decisión:** añadir a `issuer_currency` un calificador opcional `use_basis`, con valores iniciales `official` y `de_facto`, independiente del rol temporal `uses`.
- **Límites:** registrar el calificador solo cuando exista evidencia suficiente. No deducir curso legal, adopción oficial ni competencia de emisión a partir del uso de facto; los eventos jurídicos y los demás roles de D-013 permanecen independientes.
- **Motivo:** distinguir la adopción oficial de la circulación de facto de monedas extranjeras, como en Andorra antes del euro.



## D-021 — Aprobación de vocabularios controlados y reglas conceptuales

- **Estado:** Aprobada (2026-11-27).
- **Decisión:** aprobar y consolidar las modificaciones V-01–V-09 de `docs/VALIDATION_RULES.md`, relativas a separación entre fuente y derivación, estado de afirmación y ciclo de vida, semántica de eventos, compatibilidad evento/objeto, extremos temporales, normalización de denominaciones, códigos ISO 4217, solapamientos temporales y gobernanza de vocabularios.
- **Límites:** esta aprobación es conceptual/documental. No autoriza SQL, código de producto, esquema físico ni validador ejecutable. No cierra Fase 0 ni modifica D-001–D-020.
- **Motivo:** reducir ambigüedades y falsos positivos antes de traducir las reglas a validaciones técnicas.


## D-022 — Flujo Git simplificado: `main` como rama habitual

- **Estado:** Aprobada (2026-11-27).
- **Decisión:** usar `main` como única rama activa habitual y trabajar directamente en ella. Crear ramas temporales solo cuando aporten una separación útil y concreta; no exigir pull requests para el trabajo ordinario.
- **Transición:** la rama `research/source-automation-2026-11` se mantiene como rama de trabajo hasta completar el bloque de Fase 0 actualmente en curso. Después se revisará e integrará su trabajo en `main` con autorización expresa, y se retomará el trabajo directo en `main`.
- **Límites:** no descartar ramas, commits o PR existentes sin revisar su contenido y dependencias. No fusionar ni modificar `main` durante esta transición sin autorización expresa. No crear nuevas ramas por rutina.
- **Motivo:** reducir carga operativa y evitar confusión sobre cuál es la versión actualizada del proyecto, manteniendo aislamiento solo cuando aporte valor real.


## D-023 — Estrategia de catálogo numismático mundial progresivo

- **Estado:** Aprobada (2026-11-27).
- **Decisión:** diseñar y construir un catálogo propio con ambición de cobertura mundial progresiva: emisores actuales e históricos, monedas, billetes, familias/series, diseños, piezas y emisiones. La cobertura crecerá por etapas; no se promete exhaustividad mundial ni se exige completar el catálogo antes del lanzamiento inicial.
- **Arquitectura de fuentes:** ninguna fuente externa será autoridad única. Se combinarán identificadores y vocabularios generales, fuentes institucionales primarias, datasets especializados auditados, referencias auxiliares y curación documentada. Los datos externos pasarán por normalización, deduplicación, control de procedencia y revisión antes de incorporarse al catálogo consolidado; no habrá sobrescritura automática de datos verificados.
- **Imágenes:** la cobertura de metadatos es independiente de la disponibilidad de imágenes. Una pieza podrá incorporarse sin fotografía y mostrarse con placeholder. Toda imagen seguirá sujeta íntegramente a D-008; la licencia de un dataset o de una fotografía no se presumirá extensible al diseño monetario.
- **Límites:** el catálogo mundial es una dirección estratégica, no una condición de salida del MVP ni una promesa de registrar absolutamente todas las emisiones. No se aprueba importar datos, implementar ingesta, definir arquitectura física ni iniciar el MVP. Fase 0 permanece abierta.
- **Motivo:** maximizar la cobertura a largo plazo sin depender de un proveedor único, preservar la calidad y trazabilidad por dato y evitar que la falta de imágenes o la exhaustividad retrasen indefinidamente la primera versión.


## D-024 — Estrategia operativa del catálogo mundial progresivo

- **Estado:** Aprobada (2026-11-27).
- **Decisión:** aprobar íntegramente las propuestas P1–P9 de `docs/CATALOG_OPERATIONS.md`: taxonomía de siete niveles; estados de cobertura independientes; arquitectura lógica multicapa de fuentes; aceptación y auditoría separadas para fuente, afirmación y registro; staging conceptual obligatorio; procedencia y resolución trazable de conflictos; evaluación separada de derechos de datos, textos, fotografías y diseños monetarios; métricas multidimensionales sin porcentaje mundial ficticio; y crecimiento por unidades de cobertura independientes.
- **Límites:** decisión conceptual/documental. Los niveles y estados de cobertura no crean entidades ni sustituyen `verification_status`. No se define jerarquía automática universal de fuentes, umbral cuantitativo de cobertura, denominador mundial, SQL, esquema físico, API, automatización, importador ni código de producto. No se autoriza descargar/importar datasets ni imágenes. D-008 permanece íntegramente vigente. Fase 0 sigue abierta y no se inicia el MVP.
- **Riesgos reconocidos:** licencias de repositorio que no cubren necesariamente todo su contenido; deduplicación errónea de emisiones/variantes; falsa sensación de exhaustividad; y dependencia de cuotas/condiciones gratuitas cambiantes.
- **Motivo:** hacer escalable la ambición mundial sin sacrificar trazabilidad, derechos, calidad ni viabilidad operativa, y sin convertir la exhaustividad en requisito previo del MVP.


## D-025 — Criterios operativos de cobertura y auditoría

- **Estado:** Aprobada (2026-11-30).
- **Decisión:** aprobar P10–P14 para concretar la operación de D-024: (P10) criterios verificables y acumulativos para `reviewed`; (P11) criterios adicionales para `high_coverage`, siempre respecto de un alcance conocido y un marco de referencia defendible, sin porcentajes universales ni promesa de exhaustividad; (P12) registro documental del alcance, inventario conocido, lagunas, exclusiones y fecha de corte, sin crear entidades nuevas; (P13) correspondencia de los siete niveles de cobertura con las entidades/agrupaciones conceptuales de `DATA_MODEL.md`, sin introducir entidades redundantes; y (P14) plantilla común de auditoría de fuentes y periodicidades iniciales orientativas trimestral/semestral/anual según volatilidad, con revisiones extraordinarias ante cambios relevantes.
- **Límites:** D-025 desarrolla operativamente D-024, no reabre ni modifica sus nueve propuestas. La cobertura se mantiene independiente de `verification_status`; los estados no se heredan automáticamente. La taxonomía de siete niveles no implica siete entidades. Las periodicidades son orientativas y no autorizan automatización. No se define SQL, esquema físico, importadores ni código; no se autoriza descargar/importar datasets o imágenes. D-008 permanece íntegramente vigente. Fase 0 sigue abierta.
- **Motivo:** hacer reproducibles las declaraciones de cobertura y las auditorías sin inventar denominadores, duplicar el modelo ni imponer una carga de mantenimiento desproporcionada.


## D-026 — Priorización y criterios de cierre de Fase 0

- **Estado:** Aprobada (2026-12-01; P15–P21).
- **Decisión:**
  1. Ejecutar los bloques de Fase 0 en este orden: catálogo semilla, fuentes y derechos; backend/hosting/almacenamiento; privacidad, seguridad y moderación; mantenimiento y revisión humana; conservación y valoración; costes/cuotas/proveedores; revisión UX y alcance V1; auditoría final y propuesta de cierre.
  2. Mantener aparcadas las investigaciones operativas de CELLAR y BEAC/BCEAO, salvo petición expresa.
  3. No exigir un catálogo mundial completo para V1; el catálogo será progresivo y su alcance inicial debe declararse.
  4. Excluir de V1 la identificación por fotografía y las funciones sociales/intercambio. La moderación y privacidad se definirán solo en la medida necesaria para el alcance aprobado.
  5. Comparar como máximo dos alternativas serias al evaluar infraestructura.
  6. No cerrar Fase 0 mientras existan riesgos críticos sin resolver.
  7. Se pueden aplazar tareas no imprescindibles, siempre que queden documentadas con motivo y efecto.
- **Aclaración de aplicación:** aplazar una funcionalidad futura no equivale a dejar sin tratar un riesgo crítico que afecte a la viabilidad, seguridad, privacidad, derechos o coste de la V1. La auditoría final debe distinguir ambos casos.
- **Límites:** esta decisión organiza el trabajo de Fase 0; no autoriza implementación, importaciones, contratación de servicios, cierre de Fase 0 ni inicio de V1. D-008, D-022–D-025 permanecen vigentes.
- **Motivo:** concentrar el esfuerzo en los riesgos que condicionan la viabilidad de la primera versión y reducir trabajo prematuro.


## D-027 — Alcance del catálogo numismático semilla

- **Estado:** Aprobada (2026-12-01).
- **Decisión:** delimitar el catálogo numismático semilla a seis contextos representativos: (1) España — peseta y euro; (2) Andorra — euro; (3) Cuba — CUP y CUC; (4) Ecuador — sucre y USD; (5) África occidental — XOF; y (6) África central — XAF.
- **Carácter ampliable:** este alcance es una primera unidad de cobertura, no un límite geográfico ni funcional. El catálogo propio mantiene la ambición mundial progresiva de D-023 y podrá incorporar posteriormente otros emisores, monedas, billetes, familias/series, diseños, piezas y emisiones, conforme a la disponibilidad de evidencia y derechos compatibles.
- **Límites:** no implica exhaustividad dentro de los seis contextos, no convierte automáticamente sus registros en datos aceptados y no aprueba la incorporación de ningún dataset, imagen o contenido concreto. Se mantienen D-008 y los controles de procedencia, auditoría, staging conceptual y revisión humana de D-024–D-025. No se autoriza descargar/importar contenido ni implementar ingesta.
- **Motivo:** disponer de una muestra inicial manejable que cubra transiciones monetarias, uniones monetarias, monedas históricas y sistemas monetarios diferenciados, sin bloquear la expansión mundial.


## D-028 — Arquitectura candidata de infraestructura V1

- **Estado:** Aprobada (2026-12-01; aceptación expresa del usuario de la recomendación F0-02).
- **Decisión:** adoptar como arquitectura candidata para V1 **Supabase (PostgreSQL, Auth y Storage) + Cloudflare Pages (hosting estático de la PWA)**, intentando operar dentro de los planes gratuitos.
- **Criterios:** mantener el coste objetivo de 0 €; usar PostgreSQL por su adecuación al modelo relacional numismático; colecciones privadas por usuario mediante políticas RLS; almacenamiento privado de fotografías; despliegue desacoplado del backend; y conservar portabilidad mediante exportaciones estándar de PostgreSQL y copias independientes de archivos.
- **Backups y recuperación:** requisito obligatorio diseñar exportaciones periódicas cifradas de base de datos, copia independiente de fotografías, almacenamiento en al menos dos ubicaciones y prueba documentada de restauración. El plan gratuito no aporta backups gestionados suficientes; no considerar el proveedor como única copia.
- **Límites y riesgos:** los límites gratuitos, pausa por inactividad, cuotas, regiones, condiciones y precios pueden cambiar. La capacidad inicial (incluido el almacenamiento reducido) no garantiza que el crecimiento del catálogo y las fotografías siga siendo gratuito. La región europea debe seleccionarse al crear el proyecto y verificarse antes de almacenar datos reales. No se garantiza SLA ni continuidad de producción en planes gratuitos.
- **Alternativa evaluada:** Firebase Spark no se selecciona como alternativa principal por el desajuste de Firestore con el modelo relacional y porque el almacenamiento de archivos exige vincular facturación/plan Blaze según las condiciones verificadas en esta evaluación.
- **Alta de cuentas:** no es necesaria durante F0-02. El usuario deberá registrarse en Supabase y Cloudflare cuando comience la preparación autorizada de V1/despliegue; antes de crear proyectos o introducir datos reales se facilitarán instrucciones paso a paso y se verificará la configuración de región, seguridad y facturación. No se autoriza contratar servicios ni habilitar planes de pago.
- **Límites de aprobación:** decisión de arquitectura candidata, no autorización para crear cuentas/proyectos, implementar, desplegar, cargar datos, iniciar V1 ni cerrar Fase 0. La arquitectura podrá revisarse si cambian las cuotas, requisitos de privacidad o resultados de F0-03/F0-06.
- **Motivo:** equilibrio entre adecuación al modelo de datos, coste inicial, privacidad, portabilidad y simplicidad operativa para 2–3 usuarios.


## D-029 — Privacidad, seguridad y moderación para V1

- **Estado:** Aprobada (2026-12-01; aceptación expresa de P22–P29).
- **Decisión:** aprobar los requisitos de privacidad y seguridad: minimización de datos; privacidad por defecto; autenticación restringida a usuarios autorizados; RLS obligatoria y aislamiento de Storage; medidas mínimas de seguridad; fotografías privadas sin EXIF/GPS y sin envío/entrenamiento externo en V1; exportación y eliminación; backups cifrados independientes en dos ubicaciones y restauración probada; moderación mínima sin contribuciones sociales; y revisión de obligaciones RGPD/LOPDGDD antes del despliegue.
- **Visibilidad:** perfil, colección, posesiones, cantidades, notas, adquisiciones, ubicación física y fotografías serán privados. El catálogo maestro será de lectura general para usuarios ordinarios. No habrá perfiles públicos, compartición ni búsqueda de colecciones en V1.
- **Autenticación:** acceso solo por invitación/autorización, sin registro público. Enlace mágico por correo como opción inicial recomendada, sujeto a validación técnica.
- **Conservación:** exportación JSON/CSV y descarga de fotografías; eliminación de cuenta y datos asociados. Retención máxima propuesta de 90 días para copias históricas, con explicación de la demora de purga y sin reintroducir datos borrados en restauraciones.
- **Moderación:** sin contribuciones, comentarios, mensajería, fotos públicas ni intercambio en V1; capacidad administrativa de bloqueo y canal privado de incidencias. Las contribuciones futuras requerirán revisión humana y política específica.
- **Límites:** requisitos documentales, no implementación ni certificación. RLS, Storage, restauración, eliminación y cumplimiento deberán probarse antes de producción. La compartición voluntaria prevista genéricamente en D-004 queda aplazada para V1 y exige decisión posterior. No se presume aplicabilidad automática de la excepción doméstica; verificar responsable, encargados, región y transferencias antes de desplegar.
- **Dependencias:** D-028 permanece vigente; presupuesto objetivo 0 € y cualquier coste requiere aprobación previa. Fase 0 sigue abierta y V1 bloqueada.
- **Motivo:** proteger inventarios y fotografías privadas con controles proporcionales al tamaño inicial, sin cerrar la evolución futura.


## D-030 — Mantenimiento del catálogo y revisión humana

- **Estado:** Aprobada (2026-12-01; aceptación expresa de P30–P37).
- **Decisión:** establecer un administrador-curador como responsable de aceptar cambios del catálogo maestro; automatización únicamente para detectar, comparar, normalizar y preparar propuestas, nunca para modificar directamente registros consolidados. Exigir aprobación humana y trazabilidad para altas, modificaciones, fusiones y retiradas/eliminaciones lógicas.
- **Operación:** mantener las periodicidades orientativas de D-025 (trimestral/semestral/anual según volatilidad) y revisiones extraordinarias ante incidencias críticas. Priorizar cambios detectados y fuentes/registros relevantes. Registrar propuestas aceptadas, rechazadas y aplazadas con evidencia, responsable, fecha y justificación.
- **Conflictos:** no establecer jerarquía universal, mayoría de fuentes ni puntuación automática. Resolver según atributo, hecho, jurisdicción, periodo y alcance; conservar evidencias incompatibles y mantener `disputed` cuando no exista resolución defendible.
- **Obsolescencia:** distinguir registros corregidos, sustituidos, históricos y retirados. Preservar identificadores, procedencia, historial y relaciones; no borrar físicamente registros consolidados por simples cambios de fuente.
- **Escalabilidad:** comenzar en V1 con mantenimiento manual selectivo; automatización futura progresiva solo como apoyo a la revisión humana. Estimaciones orientativas de 1–3 h/mes para nivel inicial, 3–6 h/mes intermedio y 4–10 h/mes avanzado, expresamente no verificadas ni garantizadas.
- **Límites:** D-030 es una política conceptual/documental. No autoriza automatizaciones, importaciones, código, infraestructura, contribuciones comunitarias en V1 ni gasto adicional. La política de curación del catálogo maestro no modifica D-029 ni la exclusión de contribuciones de usuarios en V1. No cambia el modelo de datos ni reabre D-008, D-024–D-029. Fase 0 sigue abierta y V1 bloqueada.
- **Motivo:** mantener la integridad y trazabilidad de un catálogo mundial progresivo, evitando sobrescrituras automáticas, pérdida de historia y una carga operativa insostenible.

## D-031 — Conservación y valoración de la colección

- **Estado:** Aprobada (2026-12-01; aceptación expresa de P38–P48).
- **Conservación:** utilizar una escala orientativa común de cinco niveles para monedas y billetes: 1 Excelente, 2 Muy bueno, 3 Bueno, 4 Circulado y 5 Muy desgastado. «Sin evaluar» representa ausencia de clasificación, no un grado. Los criterios de observación se adaptan al tipo de pieza; la escala no equivale a una certificación profesional ni se convierte automáticamente a Sheldon/ANA, escala europea u otras. Conservación y autenticidad son conceptos independientes.
- **Conceptos de valor:** mantener separados (1) valor facial original, (2) equivalencia nominal histórica basada en un factor oficial documentado, (3) valoración manual privada de una pieza poseída y (4) valor de mercado. No son magnitudes intercambiables ni deben sumarse como patrimonio.
- **Moneda vigente:** cuando exista cotización fiable y utilizable, calcular el equivalente en EUR a partir del valor facial y cantidad, mostrando moneda original, importe convertido, fecha y fuente de la tasa. Si falla la actualización, se podrá mostrar la última tasa conocida identificando claramente su fecha/antigüedad; nunca presentarla como actual.
- **Moneda sustituida:** calcular equivalencia nominal solo cuando exista factor oficial documentado, exacto y orientado (unidades destino por unidad origen), con procedencia trazable y reutilizando conceptualmente currency_transition de D-016. La equivalencia no implica canje actual. Ejemplos de referencia: 1 EUR = 166,386 ESP; 1 USD = 25.000 ECS, sujetos a verificación documental por afirmación.
- **Moneda retirada, extinta o sin cotización utilizable:** conservar el valor facial histórico sin conversión arbitraria a EUR. La valoración manual es opcional; si no existe, mostrar «Sin valoración», nunca asignar cero automáticamente. No usar tipos informales ni históricos no pertinentes.
- **Indicadores:** mostrar por separado valor facial vigente convertido, equivalencia nominal histórica, valoración manual y valor de mercado cuando exista. No ofrecer total combinado entre estas categorías.
- **Mercado y V1:** no calcular valor de mercado automáticamente en V1. Los precios anunciados no equivalen a precios de venta y faltan cobertura, fuentes verificables, licencias y mantenimiento suficientes. Se permite una valoración manual privada por ejemplar, claramente identificada como estimación del usuario.
- **Modelo y cotizaciones:** no ampliar ahora el modelo conceptual. Se reutilizan la conservación y valoración manual opcional de user_collection_entry, el valor facial racional exacto y currency_transition. La valoración manual pertenece a la posesión, no al catálogo. El histórico completo de cotizaciones se aplaza; para V1 se contempla conservar la última tasa y su fecha mediante caché, con detalles técnicos pendientes.
- **Límites y riesgos:** escala subjetiva; no confundirla con grados profesionales ni autenticidad; tasas obsoletas; factores históricos mal orientados o sin fuente; confusión entre facial y patrimonio; estimaciones manuales desactualizadas; cobertura/licencia de FX y costes aún pendientes de F0-06. No se aprueba una fuente FX concreta ni se autoriza contratar servicios, implementar conversión, modificar esquema físico ni iniciar V1. Fase 0 continúa abierta.
- **Motivo:** ofrecer información útil sin fingir precisión profesional ni convertir equivalencias nominales históricas en una valoración patrimonial.


## D-032 — Costes, cuotas y proveedores externos para V1

- **Estado:** Aprobada (2026-12-02; aceptación expresa de P49–P54).
- **Infraestructura:** mantener Supabase Free como backend candidato y Cloudflare Pages Free para hosting estático, aceptando sus límites, posible pausa por inactividad, ausencia de SLA y necesidad de copias propias. No asumir que el plan gratuito será suficiente a medida que crezcan usuarios, imágenes o catálogo; revisar cuotas y precios antes del despliegue y cuando cambie el uso.
- **Prevención de pausa de Supabase:** incorporar como tarea operativa futura un keep-alive de baja frecuencia mediante GitHub Actions y una consulta real, inocua y de solo lectura a la base de datos. Preferir API HTTPS/PostgREST a automatización de navegador. Usar únicamente credenciales publicables/anon y una lectura permitida por RLS; nunca exponer la clave service_role, abrir tablas privadas ni debilitar políticas para generar actividad. El mecanismo reduce el riesgo de pausa, pero no garantiza que Supabase Free no pause el proyecto; depende de la actividad reconocida por Supabase, de la ejecución del scheduler y de la configuración segura. Antes de implementarlo habrá que verificar que la rama predeterminada y las condiciones de GitHub Actions permiten el cron previsto. Si no puede hacerse de forma segura, aceptar la pausa y documentar el procedimiento de reactivación.
- **Autenticación:** priorizar Google OAuth si todos los usuarios previstos disponen de cuenta Google y la configuración/condiciones actuales siguen siendo compatibles; si no, reevaluar una alternativa de autenticación de bajo coste. No crear credenciales ni cuentas durante Fase 0.
- **Tipos de cambio:** Frankfurter queda como candidato principal para tasas FX, sujeto a verificación de cobertura por moneda/fecha, licencia y atribución al implementar; BCE queda como alternativa institucional para las monedas y series que cubra. No se presupone que una fuente cubra todas las monedas del catálogo ni se extrapolan tasas ausentes. No usar tasas FX para factores históricos de redenominación. La elección final se podrá cambiar si cambian cobertura, condiciones o necesidades.
- **Backups:** mantener exportaciones manuales cifradas e independientes de base de datos y archivos, en dos ubicaciones separadas, y probar restauración. Los backups gestionados del plan gratuito no sustituyen este requisito.
- **Alcance de proveedores:** no introducir analítica, IA, SMTP externo, almacenamiento externo ni otros servicios de pago en V1 sin justificación y aprobación expresa. El objetivo de 0 € es una restricción de diseño, no una promesa de coste cero permanente.
- **Evolución y reversibilidad:** las selecciones de proveedor son decisiones operativas revisables, no dependencias irreversibles. Mantener separación entre dominio y adaptadores/servicios externos, exportación en formatos estándar y documentación de sustitución. Revalidar precios, cuotas, licencias, APIs, región, privacidad y términos antes de producción y tras cambios relevantes.
- **Límites:** decisión documental para orientar el diseño V1. No autoriza altas, contratación, configuración, código, workflows, cambios de esquema, despliegue ni inicio de V1. El keep-alive no está implementado ni probado. Fase 0 sigue abierta y V1 bloqueada.
- **Motivo:** mantener un coste inicial reducido sin ocultar límites de disponibilidad, preservar seguridad y portabilidad y evitar que decisiones actuales impidan evolucionar a otros proveedores.


## D-033 — Alcance funcional V1 y experiencia de usuario

- **Estado:** Aprobada (2026-12-02; aceptación expresa de P55–P63, con modificación de P56 para conservar el globo mundi en V1).
- **Objetivo:** V1 será una aplicación privada, sincronizada y útil para consultar el catálogo progresivo y gestionar manualmente posesiones. No exige catálogo mundial completo ni define el producto definitivo.
- **Navegación:** Inicio, Álbum, Mapamundi, Buscar y Ajustes. Se mantiene expresamente el globo mundi dentro de V1 como vista 3D sencilla de exploración de emisores/contextos catalogados y cobertura/progreso básico. Se aplazan mapa plano, capas históricas complejas, coloreados configurables y métricas cartográficas avanzadas. El globo no debe bloquear el álbum si falla o faltan datos.
- **Álbum y búsqueda:** navegación emisor → moneda → serie → pieza; vistas cuadrícula/lista; orden natural por denominación; filtros básicos por tipo y posesión persistentes y sincronizados; búsqueda global básica.
- **Posesiones:** gestión manual de alta, edición y eliminación; cantidad, año/emisión cuando corresponda, conservación opcional conforme a D-031 y notas privadas. Se aplazan fotos propias, adquisición, ubicación física y valoración manual.
- **Progreso:** indicadores básicos por emisor, moneda y serie. El numerador cuenta diseños/piezas distintas, no ejemplares; los denominadores se limitan al catálogo incorporado y conocido. No se infiere exhaustividad mundial ni se interpreta la ausencia de una ficha como «me falta» confirmada.
- **Imprescindible:** acceso restringido, privacidad por defecto, sincronización, RLS y Storage privado; exportación JSON/CSV, eliminación de cuenta/datos y backups cifrados independientes con restauración probada como requisitos previos a producción conforme a D-029; español, tema claro/oscuro y experiencia adaptable a Android/escritorio; mantenimiento selectivo con aceptación humana conforme a D-030.
- **Aplazado:** importación CSV/XLSX y asistente por lotes; valoración manual y conversión FX en interfaz; fotografías propias, adquisición y ubicación; filtros/estadísticas avanzados; mapa plano y cartografía avanzada; offline; idiomas adicionales.
- **Fuera de V1:** escáner/identificación por foto, wishlist, funciones de intercambio/duplicados, compartición, perfiles públicos, contribuciones, comentarios, mensajería, gamificación, importación automática del catálogo y valor de mercado automático.
- **Modelo:** no se modifica DATA_MODEL.md ni el modelo conceptual. Las funciones iniciales reutilizan los campos/entidades existentes. Cualquier ampliación futura requerirá propuesta separada.
- **Límites:** decisión documental de producto/UX; no autoriza programación, despliegue, cuentas, contratación, importaciones ni cierre de Fase 0. Se mantienen D-008 y D-026–D-032. Fase 0 continúa abierta; V1 bloqueada hasta F0-08 y aprobación expresa de cierre.
- **Motivo:** concentrar la primera versión en el ciclo de consulta y registro de colección, preservar el globo como elemento de exploración diferenciador sin asumir cartografía avanzada, y mantener aplazables las funciones de mayor coste operativo.


## D-034 — Auditoría final de Fase 0 y condiciones de cierre

- **Estado:** Aprobada documentalmente (2026-12-02; aceptación expresa de P64–P72, sin observaciones). F0-08 queda completado documentalmente. La aprobación de esta decisión **no equivale por sí sola a declarar cerrada Fase 0**, autorizar la integración de PR/ramas ni iniciar Fase 1.
- **Auditoría:** revisadas las decisiones D-027–D-033 y la coherencia entre PRD, modelo, reglas de validación, operaciones de catálogo, fuentes, privacidad, mockups y backlog. No se identifica una contradicción conceptual que requiera reabrir el modelo. Se detectaron referencias antiguas de planificación incompatibles con D-033; el bloque activo de BACKLOG se sustituye y el material anterior se conserva expresamente como histórico.
- **Semilla:** iniciar la construcción del catálogo con un lote pequeño y curado de registros representativos de España (peseta/euro), Andorra (euro), Cuba (CUP/CUC), Ecuador (sucre/USD), XOF y XAF. No exigir cobertura homogénea ni exhaustiva. Cada afirmación debe conservar fuente/procedencia y estado de revisión. D-008 prevalece: no incorporar datos, textos, fotografías o diseños sin derechos compatibles verificados; usar placeholders cuando corresponda.
- **Globo mundi:** mantenerlo en V1 mediante proyección ortográfica, D3-geo y geometrías Natural Earth, renderizadas en SVG/Canvas. Se trata de una visualización cartográfica interactiva de apariencia esférica, no de un motor 3D completo. Marcadores solo cuando exista localización defendible; no inventar coordenadas para emisores históricos o territorios ambiguos. Sin teselas ni servicios geográficos externos. El globo no debe bloquear el álbum. Validar técnicamente rendimiento, licencia/versiones y fallback durante desarrollo.
- **Autenticación:** existe una tensión documental entre enlace mágico propuesto en D-029 y Google OAuth condicionado en D-032. No se resuelve unilateralmente en F0-08. Antes de implementar autenticación, confirmar si todos los usuarios previstos disponen de cuenta Google; si no, decidir expresamente enlace mágico u otra alternativa y comprobar coste/entrega de correo y condiciones.
- **Viabilidad y costes:** un MVP de alcance D-033 se considera viable para un desarrollador y con objetivo de gasto inicial 0 €, si se mantiene el alcance acotado, se acepta mantenimiento manual y se respetan cuotas gratuitas. No equivale a garantía de disponibilidad, escalabilidad, coste cero futuro ni ausencia de esfuerzo operativo. Supabase Free + Cloudflare Pages Free siguen siendo candidatos no contratados ni validados en producción. La pausa de Supabase se acepta como riesgo; keep-alive es mitigación no garantizada y solo podrá diseñarse/implementarse con lectura real de solo lectura bajo RLS, sin service_role ni debilitamiento de políticas.
- **Privacidad y seguridad:** los requisitos documentales son coherentes, pero no están implementados ni probados. La revisión jurídica RGPD/LOPDGDD, proveedores, responsable/encargados, región, transferencias, conservación y textos informativos es condición previa a producción. RLS, Storage privado, autenticación, exportación, eliminación, backups y restauración requieren pruebas técnicas reales. No se interpreta la auditoría documental como certificación de seguridad ni dictamen jurídico.
- **Backups:** antes de producción se requieren copias cifradas e independientes de base de datos y archivos en dos ubicaciones separadas, con restauración real probada. No almacenar copias en GitHub ni en el repositorio público. La restauración debe respetar eliminaciones y retención.
- **Condiciones de cierre y autorizaciones:** separar expresamente (1) autorización para declarar cerrada Fase 0; (2) autorización para integrar/consolidar la cadena documental de ramas/PR tras revisar diferencias y dependencias; y (3) autorización para iniciar Fase 1/MVP. Ninguna autorización se presume por la aprobación de las otras. F0-08 y P64–P72 quedan completados/aprobados; Fase 0 permanece abierta hasta recibir la autorización 1. La integración de PR no se ha realizado ni autorizado en esta decisión; Fase 1 no está autorizada.
- **Modelo:** no se modifica DATA_MODEL.md ni VALIDATION_RULES.md. Cualquier cambio futuro requiere propuesta separada y aprobación.
- **Motivo:** cerrar la definición documental sin confundirla con la validación técnica/jurídica, preservar el presupuesto y evitar que el inicio del desarrollo o la integración Git se interpreten como aprobaciones implícitas.


## D-035 — Cierre formal de Fase 0

- **Estado:** Aprobada por autorización expresa del usuario (2026-12-02).
- **Decisión:** declarar formalmente cerrada Fase 0, tras completar documentalmente F0-01–F0-08 y aprobar P64–P72, registradas en D-034.
- **Alcance del cierre:** cierre de la fase de descubrimiento y definición documental. No constituye validación técnica, auditoría de seguridad, dictamen jurídico, certificación de producción ni aprobación automática de tareas posteriores.
- **Autorizaciones independientes:** la integración/consolidación de ramas y PR requiere autorización propia. El inicio de Fase 1/MVP requiere otra autorización expresa e independiente. Ninguna se concede mediante D-035.
- **Estado Git:** el registro se realiza en `research/source-automation-2026-11`. `main` no se modifica. Las PR #1–#4 permanecen abiertas y en borrador, sin fusionar, cerrar ni retargetear.
- **Motivo:** completar formalmente la fase documental sin confundir su cierre con integración de cambios ni comienzo de desarrollo.

- **Actualización posterior — integración documental (2026-12-02):** el usuario autorizó expresamente la integración tras la auditoría de dependencias y diferencias. Se integraron PR #1, #2 y #3 mediante merge commits. El contenido de PR #4 se integró mediante la PR de reemplazo #5, squash commit `cd6b3557883ba4596ddcca8e6fd0a9b51acd1be4`; la PR #4 original se cerró como sustituida. Los SHA de integración quedan registrados en `docs/STATE.md`. Las ramas de origen se conservaron. Esta autorización no inicia Fase 1/MVP, que sigue pendiente de autorización expresa e independiente.


## D-036 — Autorización de inicio de Fase 1

- **Estado:** Aprobada por autorización expresa del usuario (2026-12-04).
- **Decisión:** iniciar Fase 1/MVP conforme al alcance V1 aprobado en D-033 y las condiciones técnicas/de seguridad de D-034.
- **Alcance:** se autoriza el trabajo de diseño físico, implementación incremental, pruebas y preparación técnica necesarios para el MVP. No se amplía el alcance funcional ni se modifican por implicación las decisiones del modelo conceptual.
- **Límites económicos y operativos:** se mantiene el objetivo de 0 €. Esta autorización no autoriza contratar planes, activar facturación, comprar dominios, crear proyectos cloud en nombre del usuario ni desplegar a producción. Las altas y configuración de proveedores se guiarán cuando sean necesarias y requerirán la acción del usuario.
- **Dependencias:** la elección entre Google OAuth y enlace mágico debe resolverse antes de implementar autenticación. No bloquea el scaffold frontend ni el diseño físico de base de datos.
- **Seguridad:** las colecciones seguirán privadas por defecto; RLS y Storage privado son requisitos obligatorios, no tareas opcionales.
- **Motivo:** comenzar la implementación del MVP después del cierre formal de Fase 0 y de la integración documental independiente.


## D-037 — Fundación frontend y toolchain (2026-12-04)

- **Estado:** Decisión técnica aplicada en F1-01; lint, typecheck, 2 tests y build validados en GitHub Actions #13. La reproducibilidad completa queda pendiente del lockfile.
- **Decisión:** adoptar React 19.3.1 + TypeScript 6.0.3 + Vite 8.4.1. Usar Vitest 5.1.2 para tests y ESLint 10.16.0 con typescript-eslint 8.74.0 para lint. Las dependencias directas quedan fijadas a versiones exactas.
- **Compatibilidad:** Node.js 26.13.1 LTS como versión de referencia en `.nvmrc` y CI; mínimo declarado para el proyecto Node.js 22.12.0. Vite 8 requiere Node 20.19+ o 22.12+; TypeScript 6.0.3 se mantiene dentro del rango oficialmente soportado por typescript-eslint (menor que 6.1.0), en lugar de adoptar TypeScript 7.0.2, todavía fuera de ese rango.
- **PWA:** incluir manifest e icono SVG propios, sin registrar service worker ni activar caché/offline. No hay servicios externos.
- **CI:** usar `actions/checkout@v7` y `actions/setup-node@v7`, compatibles con el runtime Node 24 de GitHub Actions; fijar Node de proyecto a 26.13.1.
- **Prototipo:** preservar el HTML original sin cambios en `prototype/index.html`; `index.html` raíz pasa a ser la entrada Vite. El prototipo no es fuente de datos ni implementación de producto.
- **Estructura:** shell React y vistas vacías para Inicio, Álbum, Mapamundi, Buscar y Ajustes. No se incorporan datos ficticios ni se implementan funciones de dominio.
- **Limitación pendiente:** no se ha generado ni versionado `package-lock.json`. Aunque las dependencias directas están fijadas, el árbol transitivo aún puede variar; no se considera cerrada la reproducibilidad completa hasta añadir el lockfile y cambiar CI a `npm ci`.
- **Motivo:** establecer una base actual y mantenible, manteniendo el MVP acotado y evitando introducir servicios o funcionalidad que no corresponden a F1-01.


## D-038 — Instalación reproducible de dependencias (2026-12-06)

- **Estado:** aplicada y validada al completar F1-01. GitHub Actions `Frontend CI` #25 (`47627118850`), commit `f48601ef1f9ff340b8faab99d1a26ed79ffa98bf`, finalizó `success` con Node.js 26.13.1; `npm ci`, lint, typecheck, tests y build correctos.
- **Decisión:** versionar `package-lock.json` (lockfileVersion 3) y usar `npm ci --no-audit --no-fund` en GitHub Actions. Mantener las versiones declaradas en `package.json`; el lockfile fija el árbol transitivo.
- **Verificación:** `npm ci` aceptó el lockfile sin alterarlo; la CI completó lint, typecheck, tests y build en Node.js 26.13.1. Ejecución local adicional: `npm ci` y `npm run check`, 2/2 tests y build correctos.
- **Motivo:** hacer reproducible la instalación en CI y detectar divergencias entre `package.json` y el lockfile de forma temprana.


## D-039 — Convenciones del esquema físico inicial (2026-12-06)

- **Estado:** aplicada y validada al completar F1-02 (2026-12-06). Frontend CI #28 (`47634124334`) en commit `825e39c8d5e7f8e8de8a8277328e45b29b951ac6` terminó correctamente, incluida la prueba de integración PostgreSQL 17.12 para seis casos conceptuales y constraints negativos.
- **Migraciones:** SQL PostgreSQL versionado en `supabase/migrations/`, compatible con el formato de migración de Supabase, sin crear ni configurar un proyecto Supabase.
- **Vocabularios:** materializar los valores aprobados con `CHECK` y no con enums nativos, para que una ampliación aprobada/documentada pueda desplegarse mediante migración explícita. Los campos opcionales siguen aceptando `NULL` cuando el modelo expresa desconocimiento.
- **Referencias polimórficas:** `currency_status_event` y `catalog_evidence` conservan el tipo de objeto + UUID porque pueden referirse a varias entidades existentes. Triggers validan existencia y bloquean borrados que dejarían referencias huérfanas; no se introduce una entidad de dominio unificadora.
- **Códigos ISO 4217:** índice no único; la regla de duplicidad depende de solapamiento temporal y no debe convertirse en unicidad global. La comprobación de solapamientos requiere resolver V-05 (extremos nulos abiertos/desconocidos) y evidencia externa por código.
- **Identidad privada:** `owner_id` UUID sin FK a `auth.users`; no se implementa ni presupone autenticación. F1-03 definirá integración y RLS.
- **Alcance V1:** no se crea tabla de wishlist ni soporte para fotos personales en esta migración inicial; siguen fuera de V1 conforme a D-033.
- **Prueba:** fixtures de seis contextos y casos de rechazo ejecutables contra PostgreSQL 17 temporal en CI. PostgreSQL 17 está soportado por el proyecto PostgreSQL hasta noviembre de 2029 ([política oficial](https://www.postgresql.org/support/versioning/)). No se considerará aprobada la migración hasta que la integración se ejecute y termine bien.
- **Motivo:** preservar la separación conceptual, validar integridad referencial en PostgreSQL real y mantener las decisiones de proveedor/autenticación/operación fuera del esquema inicial.


## D-040 — Google OAuth, registro abierto y aislamiento por usuario (2026-12-12)

- **Estado:** aprobada y actualizada por autorización expresa del usuario; implementación frontend y configuración OAuth probadas parcialmente en F1-03.
- **Autenticación:** utilizar Google OAuth mediante Supabase Auth con las cuentas Google habituales. No se requiere crear cuentas Google específicas ni utilizarlas exclusivamente para el álbum.
- **Acceso y registro:** permitir que cualquier persona pueda registrarse con una cuenta Google y crear una cuenta en la aplicación. Mantener habilitado el registro público de Supabase Auth; no preaprovisionar ni limitar administrativamente las identidades. El alta pública no concede privilegios especiales: los usuarios autenticados solo obtienen los permisos definidos por RLS.
- **Catálogo compartido:** lectura para usuarios autenticados; sin acceso anónimo ni escritura desde el cliente.
- **Datos privados:** posesiones, perfil y preferencias vinculados a auth.users mediante owner_id y protegidos por políticas RLS basadas en auth.uid(). Cada usuario solo puede consultar y modificar sus propias filas.
- **Recuperación:** la recuperación ordinaria depende de Google. No se incorpora contraseña propia ni recuperación por correo. Una sustitución administrativa de identidad requerirá verificación independiente; no habrá transferencia automática de datos.
- **Sesiones:** Supabase Auth gestiona sesión y renovación; la aplicación permite cerrar sesión.
- **Storage:** no se crea bucket ni políticas de Storage para fotografías personales porque esas fotografías están fuera de V1 por D-033/D-039.
- **Límites de verificación:** las pruebas PostgreSQL simulan roles anon/authenticated y auth.uid(); no sustituyen pruebas con JWT, Supabase Auth, Google OAuth ni Storage reales. Las pruebas de aislamiento real entre cuentas siguen siendo requisito para cerrar F1-03 y antes de producción.
- **Motivo:** permitir la incorporación autónoma de nuevos usuarios mediante una identidad Google habitual, sin sacrificar la privacidad de las colecciones ni la separación de permisos.


## D-041 — Cierre documental de F1-03 y transición a F1-04

- **Estado:** Aplicada (2026-12-23), tras las pruebas comunicadas y ejecutadas por el usuario desde la aplicación.
- **Decisión:** declarar F1-03 cerrada documentalmente. Google OAuth, persistencia de sesión y protección de la aplicación están operativos; dos cuentas Google reales comprobaron el aislamiento de lectura de perfiles en ambos sentidos. Un INSERT de perfil con `owner_id` ajeno/falsificado fue rechazado por RLS (HTTP 42501). Los perfiles temporales de prueba se eliminaron y se confirmó su ausencia.
- **Evidencia de implementación:** migraciones F1-03 aplicadas en Supabase; RLS habilitado en las 18 tablas públicas, políticas de propietario en las tres tablas privadas y lectura autenticada en las 15 tablas de catálogo. Frontend CI #48 pasó lint, typecheck, 9/9 tests, build e integración PostgreSQL 17.12.
- **Alcance del cierre:** cierra autenticación y aislamiento de perfiles para continuar con catálogo. No es una certificación de seguridad ni una declaración de preparación para producción. No se repiten pruebas generales sin un motivo concreto. Las operaciones de posesiones y preferencias se comprobarán funcionalmente cuando se implementen en F1-05; los requisitos de producción de F1-07 siguen vigentes.
- **Storage:** no se crea bucket ni se prueba almacenamiento de fotografías personales, fuera de V1 por D-033/D-039.
- **Siguiente paso:** F1-04, catálogo semilla trazable comenzando por España, sin ampliar el modelo ni incorporar imágenes sin derechos verificados.
- **Motivo:** la autenticación real y el aislamiento de perfiles están suficientemente demostrados para avanzar; no convertir comprobaciones futuras de otras funcionalidades en bloqueos artificiales.


## D-042 — Criterios de catálogo para el euro español

- **Estado:** Aplicada (2026-12-23); F1-04 sigue abierta hasta CI y validación final.
- **Decisión:** separar ESP y EUR como monedas distintas; representar cada combinación visual de cara nacional y cara común como diseño, y cada fecha de cuño/emisión como registro de emisión. Para el euro español se incluyen las ocho denominaciones, 15 combinaciones ordinarias de diseño, 200 emisiones ordinarias con fecha de cuño 2001–2025 y las 29 emisiones españolas conmemorativas de 2 € de 2005–2026.
- **Generaciones:** 1, 2 y 5 céntimos conservan su cara común; las denominaciones de 10 céntimos a 2 € usan la cara común antigua hasta 2006 y la actualizada desde 2007. Las monedas de 1 y 2 € muestran a Juan Carlos I hasta 2014 y a Felipe VI desde 2015.
- **Conmemorativas:** se incluyen 17 entregas UNESCO, cinco emisiones conjuntas europeas (Tratado de Roma 2007, UEM 2009, décimo aniversario del euro 2012, bandera europea 2015 y Erasmus 2022) y las demás emisiones nacionales. Se excluyen monedas de colección y acabados destinados exclusivamente a coleccionistas.
- **Tiradas:** los cuadros FNMT de producción publicados con una decimal de millón se registran en notes; mintage permanece NULL si la fuente no da un entero exacto. Los volúmenes BCE de 2026 se registran como 1.500.000 por emisión y se conserva la referencia al volumen máximo del BOE.
- **Cobertura 2026:** se incorporan las dos conmemorativas de 2 €. No se inventan emisiones ordinarias de 2026: el cuadro oficial de producción ordinaria consultado termina en 2025 y no se usa un set de acabado no circulado como prueba de circulación.
- **Especificaciones:** valor facial, diámetro y composición metálica se documentan con evidencias por emisión; las composiciones se toman de las fichas técnicas del Banco de España.
- **Fuentes y límites:** FNMT como catálogo principal; contraste con BOE, Banco de España y BCE. No se importan imágenes sin licencia. No se amplía el esquema físico.
- **Motivo:** evitar mezclar diseño, año de cuño, tirada y acabado; preservar trazabilidad y no afirmar datos con más precisión que la fuente.

## D-043 — Cierre de F1-04: catálogo semilla español

- **Estado:** Aplicada (2026-12-23).
- **Decisión:** cerrar F1-04 tras completar el catálogo de euro español solicitado y sus comprobaciones. Se conserva el lote de peseta ya importado y se añade EUR como moneda independiente.
- **Cobertura euro:** ocho denominaciones ordinarias; 15 combinaciones visuales de diseño nacional/cara común; 200 emisiones ordinarias por fecha de cuño (2001–2025); 29 emisiones conmemorativas españolas de 2 € (2005–2026), incluidas las 17 de Patrimonio Mundial UNESCO, cinco conjuntas europeas y las dos emisiones de 2026.
- **Integridad:** seed idempotente; 28 fuentes, 68 caras, 60 diseños, 245 emisiones y 2.007 evidencias; cero duplicados diseño/año, evidencias sin fuente o sujetos huérfanos. Los volúmenes FNMT redondeados no se convierten en enteros exactos; las dos emisiones de 2026 registran 1.500.000 según BCE y el máximo BOE.
- **CI:** Frontend CI #115 (51373713387) sobre c7c2320c6dcbda55e01d5962665c1c0a6e6ea0c7, success: instalación, lint, typecheck, tests, build e integración PostgreSQL.
- **Límites:** no se incluyen monedas de colección, metales preciosos ni acabados exclusivos de coleccionistas. No se importan imágenes. No se inventan emisiones ordinarias de 2026 sin evidencia de circulación.
- **Siguiente fase:** F1-05, álbum y gestión manual de posesiones.


## D-044 — Unicidad lógica y primera implementación F1-05

- **Estado:** aplicada parcialmente (2026-12-23); F1-05 continúa abierta.
- **Decisión:** una posesión se identifica lógicamente por owner_id + catalog_design_id + catalog_issue_id. Se implementan dos índices únicos parciales: (1) propietario/diseño cuando catalog_issue_id IS NULL; (2) propietario/diseño/emisión cuando no es NULL. Esto evita depender de la semántica por defecto de NULL en índices únicos y bloquea duplicados concurrentes.
- **Comportamiento:** usuarios distintos pueden registrar el mismo diseño/emisión. Un usuario puede registrar distintas emisiones del mismo diseño, pero no duplicar una misma combinación. Cantidad sigue siendo atributo de la posesión y no altera progreso.
- **Aplicación:** migración 20261223172616_collection_entry_logical_uniqueness desplegada en Supabase y añadida a supabase/migrations/. Auditoría previa confirmó cero filas en user_collection_entry; índices verificados después.
- **Frontend:** capa tipada de acceso a catálogo/posesiones/preferencias, álbum y búsqueda reales, CRUD, filtros, progreso por diseños y preferencias persistentes implementados inicialmente. Tests unitarios y pruebas PostgreSQL de unicidad añadidos.
- **CI:** Frontend CI #150 (51395441485), commit 7f27141281b31242359356e737b9e24c54ed7e30, SUCCESS: lint, typecheck, tests unitarios, build e integración PostgreSQL con unicidad parcial y RLS de dos usuarios simulados.
- **Pendiente:** pruebas funcionales en navegador y aislamiento real de posesiones/preferencias entre dos cuentas. La integración PostgreSQL con roles simulados no sustituye la prueba con cuentas y JWT reales. No se cierra F1-05.
- **Límites:** no se cambia catálogo, seed ni modelo conceptual. No se añaden fotos, adquisición, ubicación, valoración ni otras funciones fuera de V1.
- **Motivo:** la base de datos debe ser la autoridad final de integridad, también ante escrituras simultáneas; la interfaz solo presenta y valida la operación.


## D-045 — La posesión del álbum se identifica por diseño visual

- **Estado:** aprobada por aclaración expresa del usuario (2026-12-24); sustituye el criterio de unicidad de D-044 en lo relativo a la identidad de una posesión.
- **Decisión:** cada usuario registra una única posesión por `catalog_design`, cuya identidad visual base viene dada por la combinación de anverso y reverso (D-002). Las emisiones anuales, fechas de cuño, tiradas, cecas o cambios técnicos que no alteren visualmente la pieza no crean fichas ni posesiones adicionales.
- **Variantes:** cuando cambia el anverso o el reverso de forma visualmente apreciable, se representa mediante otro diseño y, por tanto, otra ficha. No se crean fichas por año.
- **Datos secundarios:** el año concreto de un ejemplar puede anotarse opcionalmente como metadato, pero nunca interviene en la identidad, unicidad ni progreso. Las emisiones siguen en el catálogo para documentar datos históricos y técnicos; no se ofrecen como unidades coleccionables separadas.
- **Posesión y progreso:** una fila por propietario/diseño; cantidad indica ejemplares físicos de ese diseño. El progreso cuenta diseños distintos poseídos, sin multiplicar por años ni cantidad.
- **Implementación:** sustituir los índices únicos parciales de D-044 por un índice único `(owner_id, catalog_design_id)`; la migración conserva el año enlazado como dato opcional cuando sea posible y elimina el vínculo de emisión de la posesión. El catálogo y sus 245 emisiones permanecen intactos.
- **Motivo:** el objetivo del álbum es completar una colección de diseños visuales diferentes, no registrar cada fecha de acuñación.


## D-046 — Representación visual del álbum

- **Estado:** aprobada por solicitud expresa del usuario (2026-12-24).
- **Decisión:** las fichas pendientes de colección deben usar ilustraciones esquemáticas claramente identificadas como tales; nunca deben parecer fotografías auténticas ni reproducir diseños monetarios concretos sin derechos verificados. Las fichas conseguidas deben reservar la representación principal para una fotografía del ejemplar real del usuario.
- **Transición de implementación:** mientras no exista almacenamiento privado de fotografías personales, una ficha conseguida mostrará un espacio explícito de «Fotografía personal pendiente», no una ilustración que pueda confundirse con el ejemplar.
- **Orden:** denominación ascendente y, dentro de cada denominación, primer año documentado del diseño ascendente. Los años siguen siendo metadatos de emisiones, no fichas independientes (D-002, D-003 y D-045).
- **Ámbito:** la presentación debe funcionar de forma uniforme para monedas y billetes y para emisores/monedas internacionales. D-008 sigue gobernando imágenes de catálogo de terceros.
- **Límite:** esta decisión no introduce todavía carga de fotografías, Storage privado ni una migración de base de datos. Se planifican como bloque técnico separado, con RLS y pruebas de aislamiento antes de habilitarlo.
- **Motivo:** dar prioridad a la pieza física, mantener honestidad visual y no comprometer derechos ni privacidad.


## D-047 — Fotografías documentales reales como imagen predeterminada del álbum

- **Estado:** aprobada por aclaración expresa del usuario (2026-12-24); modifica D-046 en lo relativo a la representación de las piezas.
- **Decisión:** queda prohibido usar ilustraciones genéricas, siluetas que simulen el diseño o recreaciones aproximadas. Cada cara del álbum debe mostrar una fotografía o reproducción documental real del diseño exacto, correspondiente al anverso/reverso del diseño catalogado.
- **Pendientes:** la imagen de catálogo se muestra atenuada/desaturada, como un cromo sin conseguir. Si no existe una imagen real verificada, se muestra un espacio neutro indicando que falta la imagen; nunca se inventa una sustitución.
- **Conseguidas:** por defecto muestran la misma imagen documental de catálogo, a color. La fotografía personal del ejemplar, cuando se implemente, tendrá prioridad sobre la imagen de catálogo.
- **Procedencia y derechos:** cada imagen debe tener URL/ubicación, autoría o titular, atribución, licencia/condiciones y fecha de verificación. Solo se mostrarán imágenes cuya licencia/condiciones hayan sido verificadas y cuya ubicación de imagen sea utilizable directamente. La mera disponibilidad pública en Internet no acredita permiso de reutilización. Aplicar las reglas específicas de cada emisor y jurisdicción; por ejemplo, las reproducciones digitales completas de billetes euro están sujetas a las reglas del BCE y deben llevar «SPECIMEN».
- **Modelo existente:** reutilizar `catalog_image` y su vínculo a `design_side`; no crear un sistema paralelo. Las imágenes de catálogo son compartidas. Las fotos personales serán privadas, separadas del catálogo y protegidas por Storage/RLS.
- **Motivo:** el álbum debe funcionar como una colección de cromos: misma pieza exacta en pendiente y conseguida, diferenciada únicamente por su estado y, si existe, por la foto personal.


## D-048 — Clasificación y prioridad de imágenes del álbum (2026-12-24)

- **Estado:** implementado mediante `catalog_evidence`; no requiere migración.
- **Decisión:** priorizar imágenes oficiales y fotografías reales que coincidan exactamente con diseño y cara. Para uso doméstico no se exige una auditoría jurídica/editorial desproporcionada ni que toda imagen tenga licencia abierta perfecta; sí se registra fuente, autor/titular cuando conste, referencia, condiciones conocidas, atribución, restricciones y fecha. No afirmar que un activo es libre si no consta.
- **Tipos que deben distinguirse:** fotografía real; imagen oficial; dibujo/reproducción digital; recreación generada por IA. La IA solo se permite como último recurso, tras no encontrar una referencia adecuada, debe aproximarse fielmente al diseño catalogado y mostrarse identificada inequívocamente como «recreación IA». Nunca etiquetarla como fotografía.
- **Asociación:** una imagen debe vincularse a la cara exacta. Una imagen ligada a `catalog_issue_id` no se muestra como imagen general del diseño si su año/variante no corresponde.
- **Modelo:** no requiere migración. `catalog_evidence` ya admite `subject_type='catalog_image'`; se registra `field_name='image_type'` y un valor controlado en `excerpt`. Solo se muestra una imagen si la evidencia de clasificación está verificada.
- **Motivo:** permitir una colección visual reconocible y trazable, adecuada al uso personal, sin convertir la disponibilidad de imágenes en un bloqueo artificial ni inducir a error sobre su naturaleza.


## D-049 — Modelo de datos del catálogo mundial (2026-12-27)

- **Estado:** implementado en la migración `20261227205720`, aplicado en la base real el 2026-12-27 con aprobación del usuario.
- **Decisión:** ampliar el modelo sin sustituirlo: denominación, serie, variante, fechas tipadas, fabricantes, identificadores externos, estados de validación, staging e historial de cambios; ejemplares personales como detalle opcional bajo la posesión por diseño (D-045 se mantiene).
- **Detalle:** `WORLD_CATALOG_MODEL.md`. Sustituye los nombres de tablas propuestos en el apartado 2 de `GLOBAL_CATALOG_TECHNICAL_DESIGN.md`.
- **Motivo:** el importador necesita identidad propia por nivel, reimportación idempotente y procedencia sin depender de conocimiento manual.

## D-050 — Importador: fuentes abiertas y qué se publica (2026-12-27)

Solo fuentes abiertas (decisión de Cristian): BCE y Wikidata para datos, Commons para imágenes.
Lo oficial se publica; una sola fuente comunitaria queda pendiente de contraste salvo orden expresa; las imágenes
esperan revisión visual. Detalle en `docs/IMPORTER.md`.

## D-051 — Una casilla por anverso distinto (2026-12-27)

- **Estado:** aprobada por el usuario; precisa D-045.
- El álbum es personal: interesan las caras distintas, no la exhaustividad. Emisiones, años y cambios de la cara común no crean casillas. Aplica a todos los países.
- Los céntimos españoles anteriores y posteriores a 2010 son anversos distintos (aclaración del usuario): dos casillas, no una.
- «Anverso» es la cara que distingue la pieza (en el euro, la nacional). Si dos piezas comparten una cara pero difieren en otra no común, son casillas distintas.
- Implementación: `albumFaceKey` y `mergeSameFacePieces` en `src/data/album.ts`. El catálogo y las posesiones no se modifican.

## D-052 — Piezas y fotos propias (2026-12-27)

- **Estado:** propuesta; levanta para V1 la exclusión de fotografías personales de D-033/D-039.
- Una pieza que no está en el catálogo se registra como `user_own_piece`: privada, sin mezclarse con el catálogo ni contar en el progreso.
- Las fotos (`user_photo`) pertenecen a una pieza propia o a una posesión del catálogo, una por cara.
- Los ficheros van al bucket privado `user-photos`, en una carpeta por usuario, y se ven con enlaces firmados de una hora. Antes de subir se recodifican (máx. 1600 px), lo que elimina EXIF y GPS.
- En el álbum, una foto propia solo ocupa la cara para la que el catálogo no tiene imagen; la ficha las muestra todas aparte.
- Límite conocido: borrar la cuenta elimina las filas en cascada, pero no los ficheros del almacenamiento.

## D-053 — La web es un álbum de cromos (2026-12-27)

- **Estado:** aprobada por el usuario sobre bocetos; sustituye la navegación por pestañas y los filtros anteriores.
- Portada con un álbum por emisor y moneda; cada álbum se hojea en hojas de 12 huecos numerados (dos a la vista en pantallas anchas).
- Vistas: Todas, Me faltan y Repetidas; la búsqueda recorre todos los álbumes.
- Desaparecen Inicio, Mapamundi, Buscar y Ajustes. Los filtros ya no se guardan en `user_preferences`.

## D-054 — Escala y móvil (2026-12-28)

- **Contexto:** uso privado de dos personas; una tiene billetes de casi todos los países.
- Al entrar se carga el índice (diseños, emisiones, posesiones y piezas propias); imágenes y evidencias, solo del álbum abierto, los resultados y las portadas.
- Las fotos propias se suben con miniatura de 400 px (`.thumb.jpg`, junto a la original) y solo se firman las visibles.
- Las piezas propias se agrupan en un álbum por país. «Guardar y añadir otra» conserva país y tipo.
- La pantalla abierta vive en el historial: «atrás» cierra la ficha, el formulario o el álbum, y recargar mantiene el álbum.

## D-055 — Identificar una pieza sin pagar (2026-12-28)

- **Contexto:** hay piezas cuyo país no se puede saber por la escritura. Cristian no quiere pagar nada.
- En el formulario de pieza propia, «¿No sabes qué pieza es?»: comparte o copia una pregunta preparada para la IA que la persona ya use, y la respuesta pegada rellena tipo, país, valor y año. Nada se guarda sin confirmarlo.
- Descartado: API de Claude (pago por uso); búsqueda por imagen de Numista (cuota mensual); API gratuita de Gemini, porque sus condiciones exigen la de pago para aplicaciones usadas en el EEE y excluyen el uso de consumo (https://ai.google.dev/gemini-api/terms).
- Al dar de alta, país, tipo y valor (y año, si acota) se cotejan con el catálogo. «Es esta» marca el diseño como tuyo, con las fotos; si no coincide ninguna, «Guardar» crea la pieza propia. Si ya hay una propia igual, se avisa.

## D-056 — La pieza que falta se reconoce (2026-12-28)

- **Estado:** pedida por el usuario; sustituye la atenuación de D-047.
- La que falta se ve casi a todo color (saturación .55, opacidad .82), con borde discontinuo y el botón «La tengo». La conseguida lleva marco blanco, sombra y una marca verde.
- Se quitan los números sobre los huecos; sin imagen se indica «Sin foto».

## D-057 — Estilo «Museo» (2026-12-28)

Cristian lo eligió entre tres propuestas. Fondo oscuro, piezas bajo un foco, oro, Cormorant Garamond e Inter autoalojadas (OFL, paquetes `@fontsource`). Sustituye el tema de cuero de D-053. La entrada enlaza dos imágenes reales (BCE y catálogo propio) sin copiarlas al repositorio. El despliegue debe servir `.woff2`.

## D-058 — La que falta, atenuada; el billete, rectangular (2026-12-28)

Pedido por Cristian, sustituye el tratamiento de D-056: la pieza que falta se ve en gris y oscurecida (grayscale 1, brillo .55); la ficha la muestra a todo color. La portada de un álbum toma la forma (círculo o rectángulo) de la pieza que enseña.

## D-059 — La portada enseña la unidad de la moneda (2026-12-28)

Pedido por Cristian: cada portada usa la pieza de valor 1 (1 €, 1 dólar) o la más cercana con foto; a igualdad, moneda antes que billete, la que se tiene y la más reciente. Un álbum solo de billetes muestra un billete.

## D-060 — Valor de la colección en la cabecera (2026-12-28)

A petición de Cristian, la cabecera muestra el valor facial de todo lo que se tiene, en euros y al cambio del día (Frankfurter, gratuito y sin clave), con desglose al tocarlo. Lo que no suma se enseña aparte con su número de piezas: monedas sustituidas por el euro, monedas sin cambio y piezas añadidas a mano que no dicen ser euros (no guardan la moneda). No es valor de coleccionista.

## D-061 — Moneda de las piezas propias (2026-12-28)

Las piezas añadidas a mano pueden indicar su moneda (ISO 4217, opcional) para sumar al valor de la colección. Sin la migración `20261228200000_own_piece_currency.sql` la app no muestra el campo ni lo guarda. No se deduce del país: un billete antiguo puede ser de una moneda que ya no existe.

## D-062 — Ver la colección por país y en globo (2026-12-28)

- Pestañas «Álbumes», «Países» y «Globo» (petición de Cristian).
- Monedas por país y fechas: Unicode CLDR (licencia Unicode), generado en `src/data/countries.json` con `scripts/build_countries.mjs`. Mapa: Natural Earth (dominio público) vía `world-atlas`.
- En el globo se distingue el país con pieza propia del cubierto por una moneda compartida (euro, francos CFA y CFP, dólar del Caribe Oriental, florín caribeño). El uso de la moneda de otro país (p. ej. dólar de EE. UU. en Ecuador) no cubre.
- Límite: CLDR no recoge muchas monedas antiguas ni algunos estados desaparecidos.

## D-063 — Piezas sin foto y carga con el catálogo mundial (2026-12-28)

- Sin foto, el hueco muestra el nombre del diseño (sin el valor ni «sin confirmar») y, bajo él, el periodo de `catalog_issue_date` si falta el año. La ficha enlaza la ficha de origen.
- Unas 1.200 de las 3.596 de Wikidata no tienen nada que las distinga (mismo país, valor, nombre y fecha): siguen como «Sin foto». No se inventan datos.
- Al entrar se descargan solo las columnas usadas; las portadas piden imágenes solo de piezas con foto.

## D-064 — Cada billete con sus proporciones (2026-12-29)

Pedido por Cristian: los billetes verticales (Suiza) se veían recortados. La miniatura, la portada y la ficha toman las proporciones reales de la imagen; el hueco de un billete vertical es cuadrado para que se vea de pie y entero.

## D-065 — Un álbum se abre por lo que tienes (2026-12-29)

Pedido por Cristian: filtro «Tengo», abierto por defecto en los álbumes con alguna pieza marcada; sin ninguna, se abre «Todas». El filtro se fija al abrir el álbum, para que marcar la primera no esconda las demás.

## D-066 — La portada enseña una pieza tuya (2026-12-29)

Pedido por Cristian; ajusta D-059. Si tienes la pieza de valor 1, sale esa; si no, la de mayor valor de las que tienes (con tu foto si el catálogo no tiene). Sin ninguna, la de valor 1 o la más cercana.

## D-067 — Monedas primero y billetes uniformes (2026-12-29)

Pedido por Cristian. Cada álbum muestra primero las monedas y después los billetes, por valor y en hojas separadas. En álbum y portada todos los billetes tienen el mismo hueco: los apaisados lo llenan y los verticales se ven enteros; sustituye el hueco por proporciones de D-064, que queda solo en la ficha.

## D-068 — Una sola cara cuando la foto trae las dos (2026-12-29)

Pedido por Cristian. `catalog_image.storage_uri` admite el fragmento `#box=x,y,ancho,alto` (fracciones del fichero, desde arriba a la izquierda): la web enseña solo ese recorte. Una fila por cara, apuntando al mismo fichero.

## D-069 — El álbum en una sola página (2026-12-29)

Cristian dudaba de pasar hojas con «Siguiente»; se quita (fácil de revertir): todas las piezas del álbum seguidas con desplazamiento, mismos huecos, primero monedas y después billetes. Sustituye las hojas de D-053.
