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
| BCE (oficial, en español) | 2 € conmemorativas y caras nacionales del euro | `publishable`, confianza alta |
| Wikidata (CC0) | monedas y billetes de cualquier país | `pending_review`; solo con `--include-single-source` |

Una fuente nueva es un módulo en `sources/` y una función `from…` en `normalize.mjs`.

## Reglas

- No se rellenan huecos. Sin valor, divisa, tipo o emisor queda en `pending_normalization`.
- Muchas fichas de Wikidata no indican la divisa. Solo se acepta si el título dice «cantidad + nombre de divisa»
  de ese país y encaja una sola (`currencyBasis: título`). Las fracciones (centavos, sen) quedan pendientes.
- Posibles duplicados (entre fichas o con el catálogo) quedan en `in_review`.
- Una ficha publicada cuya fuente cambia no se sobrescribe: queda en `in_review`.
- Ninguna imagen entra sin revisión visual: las del BCE deben estar en `reviewed-images.json`; las de Commons quedan como candidatas.
- `--require-image` publica solo lo que tiene foto revisada.

## Etapa 1: euro (27-12-2026, copia local)

`supabase/data/20261227_euro_official.sql` añadió 731 monedas (244 caras nacionales y 487 conmemorativas
2004-2026) con foto oficial revisada. **Aplicado en la base real el 27-12-2026** con la aprobación de Cristian (aún no está en `supabase/snapshot`). Se regenera con
`npm run import -- --publish --require-image` (solo BCE) y `scripts/importer/export-sql.mjs`.

Fuera: 8 piezas sin foto válida (BCE sin imagen o repetida, fondo negro o baja resolución), las de España
que el catálogo ya tenía y las emisiones conjuntas, que el BCE no desglosa por país.

## Prueba multidominio (copia local, nada publicado)

Wikidata: España 86 fichas, Brasil 1767 (monedas y billetes) y Japón 1836. Unas 1176 pasan los controles,
pero son de una sola fuente y esperan contraste; el resto carece de divisa, valor o tipo.

## Límites conocidos

- Faltan billetes del euro: el BCE solo da las imágenes en un ZIP, así que hay que alojarlas.
- El álbum pinta todas las fichas a la vez; con unas 800 va bien, con miles habrá que paginar.
- Wikidata da el periodo del tipo, no cada año ni ceca.

## Comparación de anversos (antes de publicar)

Una casilla por anverso distinto (D-051). Antes de publicar un país:

```
psql -At -f scripts/compare_faces.sql > faces.json
python3 scripts/compare_faces.py faces.json     # necesita Pillow y numpy
```

Compara las fotos dentro de cada emisor y valor y deja láminas y `pairs.json` en
`.importer-cache/face-report`. No cambia datos: cada pareja se mira a mano y las dudosas
se le enseñan a Cristian lado a lado.

Primera pasada (2026-12-27, monedas del euro, 778 anversos): 27 parejas sobre 0,28, sin
repetidos ni nada que unir. Los seis céntimos españoles de antes y después de 2010 salen
(sirven de control); Bélgica 1999 y 2008 (20 y 50 céntimos, 2 euros) es un cambio del mismo
tipo y queda en casillas separadas; el resto son motivos distintos.

Límite: solo compara fotos que existen. Un retoque que la fuente muestre con una sola foto
no se detecta.

## Billetes del euro

`sources/ecb-banknotes.mjs`: 13 diseños (primera serie y Europa; la firma no cambia la cara).
Imágenes: muestras «specimen» a 72 ppp de los ZIP del BCE (serie Europa, firma Lagarde),
renombradas `es<serie>-<valor>-<front|reverse>.jpg` y alojadas en el bucket `catalog-images`
de Supabase (no en el repositorio, que es público). Sus hashes están en `reviewed-images.json`.

```
node scripts/importer/banknotes.mjs <base local album_*>
node scripts/importer/export-sql.mjs <base> <salida.sql> <base de partida>
```

SQL generado sobre el catálogo con las monedas del euro: `supabase/data/20261227_euro_banknotes.sql`.
Aplicado en la base real el 2026-12-27. Para repetirlo: crear el bucket público, subir las 26 imágenes (con una política de subida temporal
que se borra al terminar) y aplicar el SQL.

## Billetes de otros países

`banknotes-official.json` + `sources/official-banknotes.mjs`: un diseño por cara, con las dos
imágenes enlazadas desde la web del emisor (no se copian). Años solo donde la web los indica.
Primer lote (2026-12-28): EE. UU. 7, Japón 7, Suiza 6, Australia 10.
`node scripts/importer/banknotes.mjs <base local> official` y `export-sql.mjs`
(`supabase/data/20261228_banknotes_us_jp_ch_au.sql`, aplicado el 2026-12-28 con permiso de Cristian).

Sin lectura automática el 2026-12-28: México, Canadá y Chile (bloqueo), Venezuela (certificado),
Brasil (la página se genera en el navegador). Reino Unido: solo anverso.

## Carga mundial sin foto (Wikidata)

Cristian (2026-12-28): quiere más piezas aunque no tengan imagen. `world-bulk.mjs <base local>`
carga lo que Wikidata da con valor y divisa, marcado «(sin confirmar)» y sin foto; deja fuera
euros, pesetas, patrones, fantasías y monedas de colección. Resultado:
`supabase/data/20261228_world_wikidata.sql` (3.560 monedas y 36 billetes).
Límite: los datos vienen casi siempre sin años y varios tipos comparten valor y moneda.

## Limpieza tras Wikidata (`scripts/importer/tidy.sql`)

`world-bulk.mjs` la ejecuta al final; también se puede lanzar sola contra la base. Junta subunidades
(céntimo, øre, paisa…) y alias con su moneda, renombra monedas distintas que se llamaban igual y marca
`rejected` las casillas repetidas, los euros sueltos y las fantasías. No borra nada y nunca oculta una
casilla marcada. La migración `20261228210000_hide_rejected_designs.sql` hace que la app no las lea.
Aplicada a la base real el 2026-12-28 (copia previa en el esquema `backup_20261228`).

## Billetes desde Wikipedia (2026-12-28)

`node scripts/importer/banknotes.mjs <base album_> wikipedia` carga `banknotes-wikipedia.json` (846 billetes:
valor, serie, anverso y reverso, con la licencia de cada ficha) y ejecuta `tidy.sql`. Fuente comunitaria sin
contraste: casillas «(sin confirmar)», imágenes enlazadas y en `pending_review`, sin revisión visual (Wikimedia
limita la descarga). Aplicado a la base real con `supabase/data/20261228_banknotes_wikipedia.sql`
(exportado sobre la base ya limpiada; los ids de cinco monedas creadas por `tidy.sql` son los de la base real).

Revisión 2026-12-29: `tidy.sql` junta además etapas históricas en su país (Tokugawa→Japón, imperios→país),
florín/dracma repetidos, monedas que solo cambian en año o metal, fichas genéricas de una denominación y
billetes que ya están desde el emisor (Japón, Australia). No toca pesetas. Copia previa en `backup_20261229`.

Billetes de peseta: `supabase/data/20261229_banknotes_peseta.sql` (13, de 1935 a 1992). Desde el 2026-12-29
(decisión de Cristian) las monedas sin foto van a una casilla por país, moneda y valor, salvo euros y pesetas;
lo hace el final de `tidy.sql`. Copia previa en `backup_20261229b`.
