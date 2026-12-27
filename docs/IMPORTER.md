# Importador del catálogo (D-050)

Proceso: descubrir → extraer → normalizar → validar → deduplicar → preparar → publicar.
Código en `scripts/importer/`; sigue el contrato de `docs/WORLD_CATALOG_MODEL.md`.

```
npm run import -- --dry-run                      # descarga y clasifica, sin base de datos
node scripts/importer/local-db.mjs album_pilot   # copia local del catálogo real
npm run import -- --publish                      # solo publica lo oficial
npm run import -- --publish --include-single-source --images 60
npm run test:importer-db
```

La base se toma de las variables `PG*`. Un servidor no local exige `--allow-remote`.

## Añadir un dominio

Una línea en `domains.json`: el elemento de Wikidata del país (`{ "issuer": "Q155" }`).
Nombres, códigos ISO y divisas se leen de la fuente. Las conmemorativas del euro se piden por año.

| Fuente | Cobertura | Publicación |
|---|---|---|
| BCE (oficial) | 2 € conmemorativas de todos los emisores | `publishable`, confianza alta |
| Wikidata (CC0) | monedas y billetes de cualquier país | `pending_review`; solo con `--include-single-source` |

Una fuente nueva es un módulo en `sources/` y una función `from…` en `normalize.mjs`.

## Reglas

- No se rellenan huecos. Sin valor, divisa, tipo o emisor queda en `pending_normalization`.
- Muchas fichas de Wikidata no indican la divisa. Solo se acepta si el título dice «cantidad + nombre de divisa»
  de ese país y encaja una sola (`currencyBasis: título`). Las fracciones (centavos, sen) quedan pendientes.
- Posibles duplicados (entre fichas o con el catálogo) quedan en `in_review`.
- Una ficha publicada cuya fuente cambia no se sobrescribe: queda en `in_review`.
- Las imágenes de Commons solo se preparan como candidatas, con licencia y autoría. Ninguna se publica sin revisión visual.

## Piloto (27-12-2026, copia local; nada publicado en la base real)

| Fuente | Fichas | Publicadas | En revisión | Incompletas |
|---|---|---|---|---|
| BCE 2012 y 2023-2025 | 120 | 113 | 6 (ya en el catálogo) | 1 |
| Wikidata España | 86 | 11 | 11 | 64 |
| Wikidata Brasil (monedas y billetes) | 1767 | 563 | 33 | 1171 |
| Wikidata Japón | 1836 | 602 | 140 | 1094 |

## Límites conocidos

- Sin imágenes publicadas: las piezas importadas aparecerían sin foto, y la interfaz no se ha probado con miles de piezas.
- Wikidata da el periodo del tipo, no cada año ni ceca; faltan muchas divisas y fechas.
- Países emisores sin fichas en Wikidata o anteriores a ISO no se han probado.
