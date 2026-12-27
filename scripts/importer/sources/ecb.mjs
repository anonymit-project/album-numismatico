// Official euro commemorative coins (all issuing countries), one page per year.
import { createHash } from 'node:crypto'

export const connector = {
  code: 'ecb-commemorative', access_type: 'web_page', source_type: 'official_institutional',
  title: 'ECB — €2 commemorative coins', publisher: 'European Central Bank',
  reference_uri: 'https://www.ecb.europa.eu/euro/coins/comm/html/index.en.html',
  usage_policy: 'ECB disclaimer: reuse with acknowledgement of the source. Coin images follow separate reproduction rules.',
  license_notes: 'Source acknowledgement required. Images are not imported.', official: true,
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', euro: '€' }
const text = html => html.replace(/<[^>]+>/g, ' ')
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code) => code[0] === '#'
    ? String.fromCodePoint(Number(code[1].toLowerCase() === 'x' ? `0${code.slice(1)}` : code.slice(1)))
    : ENTITIES[code] ?? whole)
  .replace(/\s+/g, ' ').trim()

const FIELDS = { feature: 'Motivo conmemorativo', description: 'Descripción', volume: 'Volumen de emisión', date: 'Fecha de emisión' }
const SITE = 'https://www.ecb.europa.eu'
const COINS = `${SITE}/euro/coins`
const images = (html, base) => [...html.matchAll(/<img[^>]+src="([^"]+\.(?:jpe?g|png|gif))"/gi)].map(match => new URL(match[1], base).href)

/** The Spanish edition: official wording, so nothing has to be translated. */
export function parsePage(html, year) {
  const uri = `${COINS}/comm/html/comm_${year}.es.html`
  return html.split(/<div class="box">/).slice(1).flatMap(block => {
    const country = text(block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? '')
    const plain = text(block.split(/<h3[\s\S]*?<\/h3>/)[1] ?? '')
    // Fields are read by their printed labels, whatever markup surrounds them.
    const marks = Object.entries(FIELDS)
      .map(([key, name]) => ({ key, at: plain.search(new RegExp(`${name} ?:`, 'i')) }))
      .filter(mark => mark.at >= 0).sort((a, b) => a.at - b.at)
    const payload = { year, country }
    marks.forEach((mark, index) => {
      payload[mark.key] = plain.slice(mark.at, marks[index + 1]?.at).replace(/^[^:]*:/, '').trim()
    })
    if (!country || !payload.feature) return []
    const image = images(block.split(/<h3/)[0], uri)[0]
    if (image && !image.includes('placeholder')) payload.image = image
    // The page sometimes repeats a picture, so the motif is what identifies the record.
    const key = createHash('sha256').update(payload.feature.toLowerCase()).digest('hex').slice(0, 12)
    return [{ external_id: `${year}:${country}:${key}`, uri, payload }]
  })
}

export async function fetchRecords(fetcher, years) {
  const records = []
  for (const year of years) records.push(...parsePage(await fetcher(`${COINS}/comm/html/comm_${year}.es.html`), year))
  return records
}

export const nationalConnector = {
  ...connector, code: 'ecb-national', title: 'ECB — euro national sides', reference_uri: `${COINS}/html/index.es.html`,
}

/** One record per national face: the page lists, for each value, one picture per series. */
export function parseNationalPage(html, code) {
  const uri = `${COINS}/html/${code}.es.html`
  const country = text(html.match(/<h1>([\s\S]*?)<\/h1>/)?.[1] ?? '')
  const seen = new Set()
  return html.split(/<div class="box">/).slice(1).flatMap(block => {
    const value = text(block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? '').match(/^(\d+) ?(€|c)/)
    if (!value) return []
    const faces = images(block.split(/<h3/)[0], uri).filter(url => url.includes('/common/shared/img/') && !seen.has(url) && seen.add(url))
    return faces.map((image, index) => ({
      external_id: image.split('/img/')[1], uri,
      payload: { code, country, value: Number(value[1]), unit: value[2] === '€' ? 'euro' : 'cent', order: index + 1, of: faces.length, image },
    }))
  })
}

export async function fetchNationalRecords(fetcher, codes) {
  const records = []
  for (const code of codes) records.push(...parseNationalPage(await fetcher(`${COINS}/html/${code}.es.html`), code))
  return records
}
