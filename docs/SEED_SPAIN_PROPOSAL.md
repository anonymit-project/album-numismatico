# Propuesta de catálogo semilla — España

**Estado:** semilla de peseta ampliada importada y validada; euro y conmemorativas pendientes.  
**Fecha de revisión de fuentes:** 2026-12-23.  
**Alcance:** monedas, sin billetes en este primer lote.  
**Modelo vinculante:** `docs/DATA_MODEL.md`, `docs/VALIDATION_RULES.md` y migraciones F1-02. No se modifica el esquema.

## Estado de importación — 2026-12-23

El seed reproducible `supabase/seed.sql` se ejecutó y se repitió para comprobar idempotencia. Resultado actual: 1 emisor, 1 moneda, 1 autoridad monetaria, 12 fuentes, 32 caras, 16 diseños, 16 emisiones y 247 evidencias. No hay evidencias sin fuente ni referencias a entidades inexistentes. No se han importado imágenes ni modificado el esquema. Las seis emisiones de 2.000 pesetas de 1994–1999 se han incorporado junto a las de 2000 y 2001; tiradas desconocidas siguen NULL. La CI #99 pasó todas las comprobaciones, incluida la integración PostgreSQL 17.12.

## Lote propuesto

### 1. Peseta española (ESP) — primer conjunto documentado

**Ocho denominaciones ordinarias en circulación al inicio del euro:** 1, 5, 10, 25, 50, 100, 200 y 500 pesetas. El Banco de España confirma que estaban en circulación el 1-1-2002, pero advierte que los motivos de las caras cambiaban con frecuencia. Para evitar fichas genéricas, el primer seed toma como referencia las emisiones legalmente descritas para 2000.

La Orden de 26-5-2000 (BOE-A-2000-10671) acuerda la emisión, acuñación y puesta en circulación de las ocho denominaciones para ese año y describe sus caras. Se pueden identificar así ocho diseños concretos:

| Valor | Anverso de la emisión 2000 | Reverso de la emisión 2000 |
|---:|---|---|
| 1 PTA | Juan Carlos I y valor facial | Escudo Nacional esquematizado y año |
| 5 PTA | Iniciales entrelazadas del rey, ESPAÑA y 2000 | Velero de tres velas junto al valor |
| 10 PTA | Efigie de Juan Carlos I | Escudo de España y valor |
| 25 PTA | Juan Carlos I en tres cuartos | Corona, collar del Toisón y vellocino |
| 50 PTA | Juan Carlos I, ESPAÑA y 2000 | Escudo Real y valor |
| 100 PTA | Efigie de Juan Carlos I | Escudo de España y valor |
| 200 PTA | Juan Carlos I y el príncipe Felipe | Valor y eslabones del Toisón |
| 500 PTA | Juan Carlos I y la reina Sofía | Escudo Nacional, imagen latente y valor |

Estos ocho diseños se modelarán individualmente como `catalog_design` y la acuñación de 2000 como `catalog_issue`. El BOE dice que la emisión se produciría a lo largo de 2000 y atribuye la fabricación a la FNMT-RCM y la puesta en circulación al Banco de España. No se trasladarán automáticamente a estos registros las medidas genéricas del folleto del Banco de España cuando no estén atribuidas a la emisión de 2000.

**Monedas de 2.000 pesetas:** no son una única ficha genérica. La serie circulante anual comenzó en 1994 y terminó en 2001. El primer seed incluyó las dos últimas emisiones de la serie:
- **2000 — V Centenario de Carlos V:** anverso con Juan Carlos I; reverso con Carlos V y escudo imperial. Plata de ley mínima 925 milésimas, 18 g y 33 mm. La Orden BOE-A-1999-23605 acuerda su emisión y puesta en circulación; la Orden BOE-A-2001-5931 confirma una tirada de 1.565.400 piezas.
- **2001 — Última emisión de la peseta:** anverso con Juan Carlos I y Sofía; reverso con Matrona Hispania y la leyenda «ÚLTIMA EMISIÓN DE LA PESETA». Plata de ley mínima 925 milésimas, 18 g y 33 mm. La Orden BOE-A-2001-5931 la identifica expresamente como última emisión circulante de 2.000 pesetas y señala que la serie se inició en 1994. También ordena la retirada parcial de emisiones anteriores depositadas en el Banco de España, sin afectar a las piezas que seguían en poder del público, que conservaban su poder liberatorio.

Ambas emisiones se registrarán con valor facial original «2.000 pesetas», normalizado como 2000/1 ESP, y `circulation_intent = intended_for_circulation`. La denominación y el año no bastan para identificar otras monedas de 2.000 pesetas: se investigarán sus diseños anuales antes de ampliar el catálogo.

**Separación necesaria:** en 2001 también hubo monedas conmemorativas de 2.000 pesetas de plata de 40 mm y calidad proof, como las dedicadas a Clarín y a la Casa de la Moneda de Segovia. No son el mismo diseño ni la misma emisión que la moneda circulante de 2.000 pesetas de 2001; deben modelarse por separado y con `circulation_intent = not_intended_for_circulation` cuando se incorporen.

### 2. Euro español — 8 denominaciones estándar

- **1, 2, 5, 10, 20 y 50 céntimos; 1 y 2 euros.**
- Representar las tres familias de anverso descritas por la FNMT: Catedral de Santiago (1/2/5 céntimos), Miguel de Cervantes (10/20/50 céntimos) y efigie del monarca (1/2 euros).
- Para 1 y 2 euros, separar la generación con Juan Carlos I de la generación con Felipe VI, introducida en 2015. No crear variantes anuales para los otros seis valores si no hay cambio visual acreditado.
- El reverso común debe modelarse de forma coherente con `design_side`; la denominación y el diseño concreto no se deben confundir.

### 3. Conmemorativas de 2 euros — dos ejemplos

- **2015 — Cueva de Altamira:** emisión española conmemorativa; diseño nacional con el bisonte de las pinturas rupestres.
- **2026 — Monasterio de Poblet:** emisión conmemorativa española; diseño nacional dedicado al monasterio.
- Son emisiones distintas de la moneda estándar de 2 euros. Se registrará cada una como `catalog_design` + `catalog_issue`, con valor facial 2/1 EUR, año y serie descriptiva. Tirada y otros atributos quedan NULL hasta verificarlos para la emisión concreta.

**Tamaño orientativo:** 8 diseños ordinarios de peseta para 2000 + 2 emisiones circulantes de 2.000 pesetas (2000 y 2001), con más años pendientes de investigación + 8 denominaciones estándar euro (con las dos generaciones históricas donde corresponda) + 2 emisiones conmemorativas de 2 euros. No equivale a un total cerrado de filas: el número final de diseños/emisiones dependerá de la evidencia por pieza.


### 1.1. Ampliación documentada — emisiones circulantes de 2.000 pesetas de 1994–1999 (2026-12-23)

Se incorporan seis diseños/emisiones anuales diferenciados, con IDs estables y evidencias por campo en `supabase/seed.sql`. Las seis órdenes del BOE acuerdan la emisión y puesta en circulación; el Banco de España los recoge en su sección III de monedas de 2.000 pesetas y advierte que los motivos variaban por año.

| Año | Tema y rasgo principal del reverso | Orden BOE | Tirada documentada |
|---:|---|---|---:|
| 1994 | Asamblea FMI-BM en Madrid; fachada del Banco de España | [BOE-A-1994-16227](https://www.boe.es/eli/es/o/1994/07/08/(2)) | NULL |
| 1995 | Presidencia española del Consejo de la UE; Palacio Real | [BOE-A-1995-8216](https://www.boe.es/eli/es/o/1995/03/24/(2)) | 6.151.000 (confirmada por la Orden de 1996) |
| 1996 | Francisco de Goya; fragmento de «La Maja Vestida» | [BOE-A-1996-5092](https://www.boe.es/eli/es/o/1996/02/23/(5)) | NULL |
| 1997 | Miguel de Cervantes; Don Quijote y Sancho Panza, Cervantes y libro | [BOE-A-1997-9215](https://www.boe.es/eli/es/o/1997/04/17/(5)) | NULL |
| 1998 | Felipe II; busto y Monasterio de El Escorial | [BOE-A-1998-2981](https://www.boe.es/eli/es/o/1998/02/03/(4)) | 2.324.000 (confirmada por la Orden de 1999) |
| 1999 | Año Xacobeo; peregrino, botafumeiro y cruz de Santiago | [BOE-A-1999-8865](https://www.boe.es/eli/es/o/1999/04/12/(1)) | NULL |

**Características legales comunes verificadas en las seis órdenes:** plata de ley mínima 925 milésimas; 18 g ±1 %; diámetro 33 mm ±0,1 mm; forma circular y canto liso. En el seed se almacena el metal y diámetro, mientras que el peso y tolerancias quedan documentados en `notes` para no ampliar el esquema. Las tiradas no acreditadas permanecen `NULL`.

**Cautela 1994:** la Orden describe una finalidad numismática y dice que la pieza no tendría trascendencia significativa como medio de pago y que el volumen sería relativamente reducido; no obstante, acuerda expresamente su puesta en circulación y poder liberatorio. Se clasifica como `intended_for_circulation`, coherente con la clasificación del folleto del Banco de España. No confundirla con otras emisiones proof/conmemorativas de 2.000 pesetas de 1994 (p. ej., series de 40 mm y canto estriado), que quedan fuera de este lote.

**Derechos:** las órdenes y el folleto se usan como fuentes factuales. No se copian imágenes ni textos extensos; no se incorporan imágenes.

## Fuentes y trazabilidad

1. FNMT-RCM, [Historia de la peseta](https://www.fnmt.es/es/historia-de-la-peseta): origen, evolución y denominaciones de la última emisión.
2. Banco de España, [folleto de canje de monedas en pesetas](https://www.bde.es/f/webbde/INF/MenuVertical/BilletesYMonedas/ficheros/Canje_billetes_monedas_pesetas.pdf): monedas en circulación el 1-1-2002, serie de 2.000 pesetas de 1994 a 2001, características y advertencia de variación anual de motivos.\n3. BOE, [Orden de 26-5-2000, BOE-A-2000-10671](https://www.boe.es/eli/es/o/2000/05/26/%282%29): diseños completos de las ocho denominaciones ordinarias y emisión/puesta en circulación durante 2000.\n4. BOE, [Orden de 30-11-1999, BOE-A-1999-23605](https://www.boe.es/diario_boe/txt.php?id=BOE-A-1999-23605): emisión de 2.000 pesetas de 2000, motivos de Carlos V, plata y dimensiones.\n5. BOE, [Orden de 22-3-2001, BOE-A-2001-5931](https://www.boe.es/eli/es/o/2001/03/22/(3)): última emisión circulante de 2.000 pesetas, Matrona Hispania y características físicas; confirma la tirada de la emisión de 2000 y la retirada parcial de emisiones anteriores.\n6. ISO 4217 Maintenance Agency, [Amendment 114](https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/amendments/dl_currency_iso_amendment_114.pdf): código histórico ESP para la peseta española.\n7. Naciones Unidas, [Standard Country or Area Codes for Statistical Use](https://digitallibrary.un.org/nanna/record/286187/files/ST_ESA_STAT_SER.M_49_Rev.4-ES.pdf): códigos de España ES / ESP / 724.
8. Banco de España, [Historia de la peseta](https://www.bde.es/wbe/es/areas-actuacion/billetes-monedas/historia-peseta/): origen normativo y primeras acuñaciones.
9. FNMT-RCM, [Sistema monetario euro 2015](https://www.fnmt.es/coleccionista/anos-anteriores/emisiones-2015/sistema-monetario-euro-2015-no-circulado): denominaciones, medidas y transición de efigie.
10. FNMT-RCM, [Emisiones de 2 euros](https://www.fnmt.es/productos-y-servicios/moneda-y-billetes/moneda-circulante/emisiones-de-2-euros): descripciones de conmemorativas españolas.
11. BCE, [Monedas conmemorativas de 2 euros](https://www.ecb.europa.eu/euro/coins/comm/html/index.en.html): marco de emisión y jerarquía de fuentes.
12. BOE, órdenes anuales de 2.000 pesetas de 1994–1999 (referencias enlazadas en la tabla anterior): fuentes primarias para motivos, características legales y puesta en circulación.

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
2. Cargar los ocho diseños ordinarios descritos en el BOE para 2000 y las emisiones circulantes de 2.000 pesetas de 2000 y 2001; investigar después 1994–1999.
3. Cargar el conjunto estándar de euro con la transición de diseño de 2015.
4. Incorporar las dos conmemorativas elegidas.
5. Validar el seed en PostgreSQL y revisar duplicidades diseño/emisión antes de ampliar a Andorra, Cuba, Ecuador, XOF y XAF.

**No crear filas genéricas.** Cada nuevo registro debe tener diseño y evidencia suficientes. El seed actual es un primer subconjunto, no un catálogo español completo.
