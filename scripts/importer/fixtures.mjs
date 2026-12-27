// Small raw records in the shape each source returns, for tests.
const claim = (value, extra = {}) => ({ value: String(value), ...extra })

export const wikidataRecord = (id, { title, kind = 'coin', face, unit, from, to, numista, extra = {} }) => ({
  external_id: id, uri: `https://www.wikidata.org/wiki/${id}`,
  payload: { labels: { en: title }, kinds: [kind], claims: {
    ...(face !== undefined && { P3934: [claim(face, unit ? { unit } : {})] }),
    ...(from && { P580: [claim(`${from}-01-01T00:00:00Z`)] }),
    ...(to && { P582: [claim(`${to}-01-01T00:00:00Z`)] }),
    ...(numista && { P10205: [claim(numista)] }),
    ...extra,
  } },
})

export const ecbPage = `<div class="box"><div class="coins"><picture><img src="comm_2024/France.jpg"></picture></div><div class="content-box"><h3>Francia</h3><div>
  <p><strong>Motivo conmemorativo:</strong>&nbsp;Aniversario &amp; prueba</p><p><strong>Descripción: </strong>Un diseño de prueba.</p>
  <p><strong>Volumen de emisión:</strong> 1,5 millones de monedas</p><p><strong>Fecha de emisión:</strong> 3 de marzo de 2024</p></div></div></div>
<div class="box"><div class="content-box"><h3>Países de la zona del euro</h3><div><p><strong>Motivo conmemorativo:</strong> Emisión conjunta</p></div></div></div>`

export const nationalPage = `<h1>Bélgica </h1><div class="boxes"><div class="box"><div class="coins"><img src="/euro/coins/common/shared/img/be/a.jpg"><img src="/euro/coins/common/shared/img/be/b.jpg"></div>
  <div class="content-box"><h3>10 céntimos</h3></div></div></div>`
