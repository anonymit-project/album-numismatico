// Current banknotes from each issuer's own website (banknotes-official.json), one box per face (D-051).
// Images are linked from the official site, not copied. A year is only set where the issuer's page states it.
import { readFileSync } from 'node:fs'

const rows = JSON.parse(readFileSync(new URL('../banknotes-official.json', import.meta.url), 'utf8'))
const COUNTRIES = {
  US: { issuer: 'Estados Unidos', currency: ['Dólar estadounidense', 'USD'], unit: ['dólar', 'dólares'], publisher: 'U.S. Currency Education Program', license: 'Obra del Gobierno de EE. UU.' },
  JP: { issuer: 'Japón', currency: ['Yen', 'JPY'], unit: ['yen', 'yenes'], publisher: 'Bank of Japan' },
  CH: { issuer: 'Suiza', currency: ['Franco suizo', 'CHF'], unit: ['franco', 'francos'], publisher: 'Swiss National Bank' },
  AU: { issuer: 'Australia', currency: ['Dólar australiano', 'AUD'], unit: ['dólar', 'dólares'], publisher: 'Reserve Bank of Australia' },
}

export function officialBanknotes() {
  return Object.entries(COUNTRIES).map(([code, country]) => {
    const mine = rows.filter(row => row.c === code)
    const connector = {
      code: `banknotes-${code.toLowerCase()}`, official: true, title: `${country.publisher}: banknotes`, publisher: country.publisher,
      reference_uri: mine[0].page, source_type: 'official_institutional', license_notes: 'Official images, linked for private use.',
      access_type: 'web_page', usage_policy: 'Link to the issuer images; do not redistribute.',
    }
    const notes = mine.map(row => {
      const label = `${row.v} ${country.unit[row.v === 1 ? 0 : 1]}`
      const title = `Billete de ${label}, ${row.s}`
      const external_id = `${code}:${row.s}:${row.v}`
      return {
        record: { external_id, uri: row.page, payload: row },
        item: {
          source: connector.code, externalId: external_id, uri: row.page, itemType: 'banknote', issueType: 'circulation', title,
          issuer: { name: country.issuer, alpha2: code }, currency: { name: country.currency[0], iso4217: country.currency[1] },
          face: { amount: row.v, label, numerator: row.v, denominator: 1 }, yearFrom: row.year, yearTo: row.year, issueDate: null,
          mintage: null, material: null, weightG: null, diameterMm: null, thicknessMm: null, widthMm: null, heightMm: null, shape: null,
          producers: [], conflicts: [], images: [], commonReverse: false,
          imageTerms: { author: country.publisher, attribution: country.publisher, license: country.license ?? `Copyright ${country.publisher}`,
            restrictions: 'Enlazada desde la web del emisor; uso privado.' },
          obverseDescription: `Anverso del ${title.toLowerCase()}.`, reverseDescription: `Reverso del ${title.toLowerCase()}.`,
          identifiers: [{ system: connector.code, id: external_id }],
          officialImages: [{ url: row.front, side: 'obverse' }, { url: row.back, side: 'reverse' }],
        },
      }
    })
    return { connector, records: notes.map(n => n.record), items: notes.map(n => n.item) }
  })
}
