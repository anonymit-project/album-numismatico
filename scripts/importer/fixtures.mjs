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

export const ecbPage = `<div class="box"><div class="content-box"><h3>France</h3><div>
  <p><strong>Feature:</strong>&nbsp;Fixture &amp; anniversary</p><p><strong>Description: </strong>A fixture design.</p>
  <p><strong>Issuing volume:</strong> 1.5 million coins</p><p><strong>Issuing date:</strong> 3 March 2024</p></div></div></div>
<div class="box"><div class="content-box"><h3>Euro area countries</h3><div><p><strong>Feature:</strong> Joint issue</p></div></div></div>`
