# Diseño técnico — catálogo mundial e ingesta automatizada

**Fecha:** 2026-12-25  
**Estado:** diseño previo a implementación. No aplicar DDL a partir de este documento sin migración revisada y pruebas.

## 1. Diagnóstico del esquema existente

Auditoría directa de `public` en Supabase (68 diseños, 245 emisiones, 71 caras, 60 imágenes, 2.404 evidencias):

| Área | Ya existe | Límite para escalar |
|---|---|---|
| Emisores | `issuer`, alias, ISO 3166, vigencia | Puede representar Estados históricos, pero falta un registro formal de relaciones/sucesiones y jurisdicciones complejas |
| Monedas | `currency`, ISO 4217, vigencia | Faltan unidades históricas/locales sin código y relaciones más completas de subdivisión |
| Autoridades | `monetary_authority`, relaciones con moneda/emisión | No hay un registro completo de casas de moneda, impresores y grabadores |
| Diseños | `catalog_design` con tipo coin/banknote | Solo dos FK de cara; no admite con naturalidad múltiples caras, cantos ni variantes |
| Emisiones | `catalog_issue` con año, serie, tirada, valor y metal | `year` no expresa qué fecha representa; atributos de billetes insuficientes |
| Fuentes | `catalog_source`, `catalog_evidence` polimórfica | No conserva ejecuciones de conectores, registros originales, hashes, versiones ni conflictos de ingesta |
| Imágenes | `catalog_image` con URI, autor y licencia | Faltan metadatos técnicos completos, derechos detallados y estado de revisión/publicación |
| Colección personal | tablas separadas con RLS | Debe permanecer aislada de la ingesta pública y no verse afectada por cambios de catálogo |

Las tablas públicas inspeccionadas tienen RLS habilitado. No se ha ejecutado DDL ni se han escrito filas.

## 2. Modelo objetivo aditivo

No sustituir las tablas actuales. Añadir entidades y relaciones compatibles, migrando la interfaz gradualmente.

### 2.1 Ingesta y trazabilidad

- `catalog_connector`: identificador, nombre, ámbito, tipo de acceso, configuración no secreta, frecuencia, estado y política de uso. Los secretos van en variables seguras, nunca en tablas ni en el frontend.
- `catalog_ingestion_run`: conector, inicio/fin, versión del parser, estado, registros leídos/creados/actualizados/ignorados, errores y log resumido.
- `catalog_source_record`: fuente, ID externo, URI canónica, hash del contenido, fecha de captura, idioma, tipo MIME y referencia a objeto bruto cuando se pueda almacenar legalmente.
- `catalog_candidate`: entidad propuesta, datos normalizados, referencia al registro bruto, nivel de confianza cualitativo, estado (new/validated/disputed/rejected/published) y razón de revisión.
- `catalog_external_identifier`: entidad canónica, sistema externo, ID externo, URI y vigencia. Índice único por sistema + ID externo cuando el ámbito sea inequívoco.

Objetivo: una reejecución del mismo lote debe ser idempotente. El hash/ID externo permite detectar novedades y cambios sin duplicar registros.

### 2.2 Numismática

- `catalog_variant`: diseño padre, código/nombre, tipo de diferencia, descripción y estado de verificación. Puede asociarse a una emisión concreta cuando la variante solo aplica a un año/lote.
- `catalog_variant_side`: variante, cara, descripción del cambio y evidencia; no forzar anverso/reverso como columnas fijas.
- `catalog_design_side_link`: diseño, cara, función (obverse/reverse/edge/other), orden y aplicabilidad. Sustituye gradualmente la dependencia de dos columnas FK, conservándolas durante transición.
- `catalog_issue_date`: emisión, tipo (design_approved, dated_on_piece, minted, issued, circulated, legal_tender_start/end, withdrawn, demonetized, printed), inicio/fin, precisión, texto original y evidencia.
- `catalog_issue_authority`/relación extendida: autoridad legal, operativa y fabricante por función/periodo, sin asumir que emisor, banco central y casa de moneda sean lo mismo.
- `catalog_banknote_spec`: emisión, serie, firmas, impresor, impresor de seguridad, dimensiones, formato, fecha de impresión, numeración y particularidades.
- `catalog_coin_spec`: emisión/variante, peso, diámetro, grosor, composición estructurada, canto, orientación, ceca, marcas y tolerancias.

No todos los campos son obligatorios. Los atributos desconocidos permanecen NULL; nunca inferirlos por defecto.

### 2.3 Evidencia y derechos

Extender la trazabilidad para permitir evidencia por campo y varias fuentes en conflicto. La publicación de un dato no elimina evidencias anteriores: se conserva historial y se marca cuál respalda el valor vigente.

Separar:
- verificación numismática (¿es la cara/tipo correcto?);
- verificación factual (¿fecha/metal/emisor acreditados?);
- verificación de imagen (¿el recurso muestra esa pieza/cara?);
- autorización de uso (¿podemos mostrar, transformar, almacenar o redistribuir?).

No convertir `verification_status=verified` en sinónimo de licencia ni de validación visual completa.

## 3. Contrato de importación

Todo conector produce un objeto normalizado versionado, nunca inserta directamente en tablas de catálogo desde el parser.

Campos mínimos:
- `source_system`, `external_id`, `source_uri`, `captured_at`, `parser_version`;
- `entity_type`, `external_parent_id`, `original_payload_hash`;
- `issuer`, `currency`, `item_type`, `face_value_original`;
- `design_description`, `side_descriptions[]`, `issue_dates[]`, `variant_candidates[]`;
- `attributes` tipados por coin/banknote;
- `evidence[]` con campo, localizador, extracto y nivel de fuente;
- `image_candidates[]` con correspondencia y derechos independientes.

Reglas:
1. Preservar el valor original y normalizar en campos separados.
2. No convertir una fecha sin semántica en `minted` o `issued`.
3. No crear un diseño confirmado solo por una mención o una imagen.
4. No fusionar por similitud visual solamente.
5. Cada campo crítico requiere evidencia localizable.
6. Registros con conflictos o confianza insuficiente quedan en staging.
7. Upsert idempotente mediante ID externo y reconciliación; nunca borrar por ausencia temporal de una fuente.
8. Registrar versión del parser y hash para reproducir cada importación.

## 4. Reconciliación y confianza

La coincidencia automática puede combinar:
- IDs oficiales persistentes;
- emisor + moneda + valor + fechas + tipo;
- atributos físicos y leyendas;
- caras y referencias cruzadas.

La similitud textual/visual solo genera candidatos. Para auto-fusión exigir ID compartido o varias señales independientes y ausencia de contradicciones. No se define una puntuación numérica universal: usar categorías cualitativas y reglas por atributo, según CATALOG_OPERATIONS.md y VALIDATION_RULES.md. La decisión debe ser explicable y quedar registrada.

Umbral de publicación propuesto:
- Datos oficiales ordinarios con identificador externo y campos coherentes: publicación automática tras validaciones.
- Fuente secundaria sólida sin ID común: candidato, no auto-fusión.
- Variantes, pruebas, errores, falsificaciones y estatus legal dudoso: revisión.
- Imágenes: publicación solo si correspondencia y permiso están evaluados de forma independiente.

## 5. Seguridad y operación

- Conectores se ejecutan en backend/funciones programadas; nunca en el navegador del usuario con credenciales privilegiadas.
- RLS para tablas operativas; solo rol de servicio del backend puede crear ejecuciones y candidatos.
- Nunca exponer service_role, claves privadas o tokens de fuentes.
- Límites de frecuencia, reintentos con backoff, timeout, caché y respeto de robots/condiciones de acceso.
- Los datos de colección personal no participan en el pipeline público.
- Registrar errores sin incluir secretos ni datos personales.

## 6. Migración por fases

1. Crear pruebas de contrato y muestras JSON de al menos tres conectores heterogéneos.
2. Añadir primero tablas de ingesta/staging; no tocar aún el frontend ni las filas existentes.
3. Probar importación en staging con claves externas y deduplicación.
4. Añadir relaciones de caras/variantes y fechas tipadas; backfill no destructivo con evidencia.
5. Modelar billetes y especificaciones de monedas.
6. Migrar consultas de lectura del frontend manteniendo compatibilidad.
7. Ejecutar validación de integridad, RLS, rendimiento, build y tests; revisar diferencias antes de publicar.
8. Activar conectores en modo lectura y luego publicar un primer lote controlado.

## 7. Piloto de aceptación

Un piloto se considera válido si:
- importa un catálogo oficial de monedas circulantes de un emisor;
- importa una fuente histórica o de billetes con estructura distinta;
- conserva IDs externos y payload original;
- una segunda ejecución no crea duplicados;
- un cambio de fuente actualiza solo los campos acreditados;
- conflictos pasan a revisión sin sobreescribir datos buenos;
- ninguna imagen se publica sin derechos evaluados;
- se puede reconstruir por qué y cuándo se publicó cada dato;
- el usuario no tiene que aportar conocimiento numismático.

**No iniciar expansión masiva hasta pasar este piloto.** El objetivo es que añadir emisores sea configurar y validar conectores, no repetir investigación manual por moneda.


## 8. Compatibilidad con decisiones y documentación vigente

Este diseño complementa, no sustituye, `CATALOG_OPERATIONS.md`, `CATALOG_SOURCES.md`, `VALIDATION_RULES.md` y `DECISIONS.md`. Antes de implementar debe reconciliarse cualquier diferencia.

- D-008 y la política de fuentes prevalecen: Numista no se integra; no se contacta con proveedores; no se importan materiales con derechos ambiguos.
- No se establece una puntuación numérica universal de confianza. Se aplican categorías y reglas específicas del atributo, conforme a `CATALOG_OPERATIONS.md`.
- El catálogo mundial es progresivo y no promete exhaustividad (D-001).
- La ingesta automatizada sigue aplazada en el backlog y requiere una micro-tarea/alcance técnico explícito; este documento no autoriza por sí solo desplegar conectores ni modificar producción.
- Ya existe una prueba documental/manual de CELLAR/Formex para avisos del Diario Oficial de la UE en `CELLAR_POC.md`; debe aprovecharse como primer conector candidato y no repetirse desde cero.


## Estado del primer extractor (2026-12-25)

Se añadió en la rama de trabajo scripts/catalog_ingestion/formex_extract.py. Acepta XML Formex directo o ZIP con un único XML principal .000101.fmx.xml; rechaza DTD/entities y emite un JSON de candidato que conserva la identidad externa y los literales extraídos. No infiere semántica a partir de párrafos traducidos ni importa TIFF.

Las pruebas usan XML sintético basado en los elementos descritos en CELLAR_POC.md. Son pruebas del mecanismo, no validación del parser contra paquetes originales. El pipeline todavía no cumple el piloto de aceptación del apartado 7: no hay importación automática de campos numismáticos ni deduplicación entre proveedores ni staging persistente. El porcentaje de autoimportación se mantiene como no medido.

\n\n## Implementación experimental del importador — 2026-12-25\n\nLa rama incorpora ahora un descargador CELLAR de Item URI y un mapper semántico inicial. El descargador conserva URI solicitada/final, tamaño, MIME y SHA-256, limita la descarga a 40 MiB, reintenta errores transitorios y no extrae imágenes. El mapper propone campos solo ante etiquetas explícitas multilingües; las repeticiones quedan ambiguas y todo resultado requiere revisión.\n\n**Límite importante:** el Formex observado en las pruebas manuales usa etiquetas tipográficas `HT TYPE="BOLD"` embebidas en párrafos `P`; el mapper actual trabaja con párrafos independientes y no se considera validado contra esos XML. La siguiente mejora debe reconstruir pares etiqueta/valor dentro del árbol real sin depender del orden accidental de párrafos.\n\nEl manifiesto `CATALOG_INGESTION_PILOT_CANDIDATES.json` registra 14 candidatos de España, Mónaco, Lituania y Alemania DEM, más un candidato de descubrimiento para billetes españoles. No se ha importado ningún candidato ni se ha creado staging. Los fixtures continúan siendo sintéticos; faltan Item URIs exactos y descargas originales de España y Mónaco.\n\nEl estado del piloto de aceptación sigue **NO SUPERADO**: no hay todavía regresión sobre Formex original, deduplicación persistente entre fuentes, staging ni medición cuantitativa de automatización.\n