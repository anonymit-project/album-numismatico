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

const FIELDS = { feature: 'Feature', description: 'Description', volume: 'Issuing volume', date: 'Issuing date' }

export function parsePage(html, year) {
  const uri = `https://www.ecb.europa.eu/euro/coins/comm/html/comm_${year}.en.html`
  return html.split(/<div class="content-box">/).slice(1).flatMap(block => {
    const country = text(block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? '')
    const plain = text(block.split(/<div class="box">/)[0].replace(/<h3[\s\S]*?<\/h3>/, ''))
    // Fields are read by their printed labels, whatever markup surrounds them.
    const marks = Object.entries(FIELDS)
      .map(([key, name]) => ({ key, name, at: plain.search(new RegExp(`${name} ?:`, 'i')) }))
      .filter(mark => mark.at >= 0).sort((a, b) => a.at - b.at)
    const payload = { year, country }
    marks.forEach((mark, index) => {
      payload[mark.key] = plain.slice(mark.at, marks[index + 1]?.at).replace(/^[^:]*:/, '').trim()
    })
    if (!country || !payload.feature) return []
    const slug = createHash('sha256').update(payload.feature.toLowerCase()).digest('hex').slice(0, 12)
    return [{ external_id: `${year}:${country}:${slug}`, uri, payload }]
  })
}

export async function fetchRecords(fetcher, years) {
  const records = []
  for (const year of years) records.push(...parsePage(await fetcher(`https://www.ecb.europa.eu/euro/coins/comm/html/comm_${year}.en.html`), year))
  return records
}
