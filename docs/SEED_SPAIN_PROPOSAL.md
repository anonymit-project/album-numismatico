# Propuesta de catálogo semilla — España

**Estado:** propuesta para F1-04; no son todavía registros importados.  
**Fecha de revisión de fuentes:** 2026-12-23.  
**Alcance:** monedas, sin billetes en este primer lote.  
**Modelo vinculante:** `docs/DATA_MODEL.md`, `docs/VALIDATION_RULES.md` y migraciones F1-02. No se modifica el esquema.

## Lote propuesto

### 1. Peseta española (ESP) — 9 tipos denominacionales candidatos

- Monedas de circulación: **1, 5, 10, 25, 50, 100, 200 y 500 pesetas**.
- Pieza especial/conmemorativa: **2.000 pesetas**, separada de las denominaciones ordinarias y con su intención de circulación pendiente de verificar.
- La FNMT confirma las denominaciones de la última emisión circulante de 1 a 500 pesetas. El folleto del Banco de España identifica las ocho denominaciones y la pieza de 2.000 pesetas en el conjunto de monedas que podían canjearse.
- **No se crearán todavía nueve diseños genéricos.** El Banco de España advierte que los motivos de anverso y reverso variaban. Cada ficha de diseño/emisión exige identificar una pareja concreta de caras y un año/periodo defendible. Si no se puede determinar, el registro queda fuera del seed inicial hasta completar la investigación.

### 2. Euro español — 8 denominaciones estándar

- **1, 2, 5, 10, 20 y 50 céntimos; 1 y 2 euros.**
- Representar las tres familias de anverso descritas por la FNMT: Catedral de Santiago (1/2/5 céntimos), Miguel de Cervantes (10/20/50 céntimos) y efigie del monarca (1/2 euros).
- Para 1 y 2 euros, separar la generación con Juan Carlos I de la generación con Felipe VI, introducida en 2015. No crear variantes anuales para los otros seis valores si no hay cambio visual acreditado.
- El reverso común debe modelarse de forma coherente con `design_side`; la denominación y el diseño concreto no se deben confundir.

### 3. Conmemorativas de 2 euros — dos ejemplos

- **2015 — Cueva de Altamira:** emisión española conmemorativa; diseño nacional con el bisonte de las pinturas rupestres.
- **2026 — Monasterio de Poblet:** emisión conmemorativa española; diseño nacional dedicado al monasterio.
- Son emisiones distintas de la moneda estándar de 2 euros. Se registrará cada una como `catalog_design` + `catalog_issue`, con valor facial 2/1 EUR, año y serie descriptiva. Tirada y otros atributos quedan NULL hasta verificarlos para la emisión concreta.

**Tamaño orientativo:** 9 tipos de peseta pendientes de identificación de diseño + 8 denominaciones estándar euro (con las dos generaciones históricas donde corresponda) + 2 emisiones conmemorativas. No equivale a un total cerrado de filas: el número final de diseños/emisiones dependerá de la evidencia por pieza.

## Fuentes y trazabilidad

1. FNMT-RCM, [Historia de la peseta](https://www.fnmt.es/es/historia-de-la-peseta): origen, evolución y denominaciones de la última emisión.
2. Banco de España, [folleto de canje de monedas en pesetas](https://www.bde.es/f/webbde/INF/MenuVertical/BilletesYMonedas/ficheros/Canje_billetes_monedas_pesetas.pdf): denominaciones de monedas en circulación al inicio del euro y características físicas; indica que los motivos podían variar.
3. Banco de España, [Historia de la peseta](https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/historia-peseta/): origen normativo y primeras acuñaciones.
4. FNMT-RCM, [Sistema monetario euro 2015](https://www.fnmt.es/coleccionista/anos-anteriores/emisiones-2015/sistema-monetario-euro-2015-no-circulado): denominaciones, medidas y transición de efigie.
5. FNMT-RCM, [Emisiones de 2 euros](https://www.fnmt.es/productos-y-servicios/moneda-y-billetes/moneda-circulante/emisiones-de-2-euros): descripciones de conmemorativas españolas.
6. BCE, [Monedas conmemorativas de 2 euros](https://www.ecb.europa.eu/euro/coins/comm/html/index.en.html): marco de emisión y jerarquía de fuentes.

Las fuentes deben añadirse a `catalog_source`; cada dato concreto se vinculará en `catalog_evidence` con `subject_type`, `subject_id`, `field_name`, `locator`, fecha y estado de verificación. No basta con asociar una fuente general a toda la ficha.

## Datos que no se inventarán

- Años de acuñación, variantes, tiradas, metales, diámetros o autoridad operativa sin evidencia atribuible a la emisión.
- Fechas exactas de vigencia si la fuente solo ofrece año o periodo.
- Coordenadas o atributos de emisor no necesarios para este lote.
- Valor facial normalizado para unidades no decimales sin equivalencia documentada.

Las fechas monetarias generales se documentarán por separado de las fechas de emisión: la peseta fue establecida como unidad en 1868; el euro entró en circulación en 2002; la pérdida de poder liberatorio de las monedas en pesetas se produjo el 1 de marzo de 2002. No se inferirá que todas las piezas peseta dejaron de ser canjeables en esa fecha: el canje tuvo un calendario posterior y distinto.

## Derechos e imágenes

No copiar imágenes ni textos de FNMT/Banco de España. Una página oficial es fuente factual, no licencia de reproducción. No se importarán fotografías de Commons hasta verificar la licencia del archivo concreto y que esta cubre el uso previsto, incluida la reproducción del diseño monetario. En caso de duda: sin imagen y placeholder neutro (D-008).

## Orden de trabajo

1. Crear las fuentes documentales y verificar los atributos comunes de emisor/monedas/eventos.
2. Resolver individualmente los diseños de las monedas peseta candidatas, empezando por el conjunto de circulación de 2001.
3. Cargar el conjunto estándar de euro con la transición de diseño de 2015.
4. Incorporar las dos conmemorativas elegidas.
5. Validar el seed en PostgreSQL y revisar duplicidades diseño/emisión antes de ampliar a Andorra, Cuba, Ecuador, XOF y XAF.

**No ejecutar importación ni crear filas genéricas hasta que cada registro tenga diseño y evidencia suficientes.**
