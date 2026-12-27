# Modelo del catálogo mundial (D-049)

Migración: `supabase/migrations/20261227210000_world_catalog_model.sql`. Solo añade.

## Jerarquía

`issuer` → `currency` → `denomination` → `catalog_series` → `catalog_issue` → `catalog_variant`

`catalog_design` sigue siendo la pieza visual del álbum (D-045): anverso + reverso. Una emisión es un diseño en un año o tirada; una variante es una diferencia dentro de un diseño o de una emisión (ceca, cuño, canto, firma, error).

| Necesidad | Dónde |
|---|---|
| Estados históricos, territorios, uniones | `issuer`, `issuer_relation` |
| Valor facial reutilizable | `denomination` (con `item_type`) |
| Físico de moneda y billete | `catalog_issue`: metal, peso, diámetro, grosor, forma, canto, ancho, alto |
| Ceca e imprenta | `producer`, `catalog_issue_producer` |
| Grabador y leyenda | `design_side` |
| Qué significa cada fecha | `catalog_issue_date` (`year` es solo el año de catálogo) |

## Calidad y trazabilidad

- `validation_status` y `confidence` en diseños, emisiones, variantes e imágenes. Lo ya existente es `validated` si toda su evidencia está verificada; la confianza queda vacía.
- `catalog_evidence` (por campo) admite las entidades nuevas.
- `external_identifier`: Numista, Wikidata, KM... Único por sistema, identificador y tipo; incluir el ámbito en `system` si la numeración se repite (`km:ES`).
- `catalog_change_log`: cambios y borrados, con la ejecución de importación si la sesión fija `app.ingestion_run_id`.
- `catalog_anomaly`: vista de duplicados posibles, datos incoherentes y caras sin imagen (solo backend).

## Contrato para el importador

1. `catalog_connector` (con su política de uso y retención) y una `catalog_ingestion_run` por ejecución.
2. Registro original en `catalog_source_record`; el mismo contenido no entra dos veces. Si los términos limitan la conservación, fijar `payload_expires_at` y vaciar `payload` al vencer (la purga la hace el importador).
3. Propuesta normalizada en `catalog_candidate`, con `dedup_key` y estado.
4. Solo lo validado se publica en el catálogo, con su evidencia y su identificador externo. La interfaz actual aún clasifica las imágenes leyendo `catalog_evidence` (`image_type`, `image_scope`, `design_side_id`).

Numista: sus términos de API solo permiten conservar el número de ficha; los metadatos, hasta 7 días.

## Colección personal

`user_collection_entry` (tengo este diseño) no cambia. `user_specimen` añade cada ejemplar: emisión, variante, año, conservación, adquisición, precio, procedencia, valoración y ubicación. RLS por propietario. Desmarcar la posesión borra sus ejemplares. Las fotos propias quedan pendientes.
