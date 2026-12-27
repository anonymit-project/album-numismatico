// Euro banknotes, from the specimen ZIPs the ECB publishes for reproduction (72 dpi, "specimen").
// Thirteen designs: signatures do not make a different face (D-051).
export const connector = {
  code: 'ecb-banknotes', official: true, title: 'ECB euro banknote specimens', publisher: 'European Central Bank',
  reference_uri: 'https://www.ecb.europa.eu/euro/banknotes/images/html/index.es.html', source_type: 'official_institutional',
  license_notes: 'Reproduction of euro banknotes under Decision ECB/2013/10 (specimen, 72 dpi).',
  access_type: 'bulk_download', usage_policy: 'Official specimen images; keep the specimen mark and resolution.',
}
export const IMAGE_BASE = 'https://cjwbupbdwnekngbgdfok.supabase.co/storage/v1/object/public/catalog-images/euro-banknotes/'
const PAGES = { 1: 'https://www.ecb.europa.eu/euro/banknotes/current/html/index.es.html', 2: 'https://www.ecb.europa.eu/euro/banknotes/europa/html/index.es.html' }
// Years as stated on those pages.
const SERIES = {
  1: { name: 'primera serie', values: { 5: 2002, 10: 2002, 20: 2002, 50: 2002, 100: 2002, 200: 2002, 500: 2002 } },
  2: { name: 'serie Europa', values: { 5: 2013, 10: 2014, 20: 2015, 50: 2017, 100: 2019, 200: 2019 } },
}
const IMAGE_TERMS = {
  author: 'Banco Central Europeo', attribution: 'Banco Central Europeo', license: 'Copyright BCE; reproducción según la Decisión BCE/2013/10',
  restrictions: 'Muestra (specimen) a 72 ppp; no quitar la marca ni ampliar la resolución.',
}

export const imageName = (series, value, side) => `es${series}-${value}-${side}.jpg`

export function banknotes() {
  return Object.entries(SERIES).flatMap(([series, { name, values }]) => Object.entries(values).map(([text, year]) => {
    const value = Number(text)
    const title = `Billete de ${value} euros, ${name}`
    const external_id = `es${series}:${value}`
    return {
      record: { external_id, uri: PAGES[series], payload: { series: Number(series), value, year } },
      item: {
        source: connector.code, externalId: external_id, uri: PAGES[series], itemType: 'banknote', issueType: 'circulation', title,
        issuer: { name: 'Zona euro', type: 'monetary_union' }, currency: { name: 'Euro', iso4217: 'EUR' },
        face: { amount: value, label: `${value} euros`, numerator: value, denominator: 1 }, yearFrom: year, yearTo: year, issueDate: null,
        mintage: null, material: null, weightG: null, diameterMm: null, thicknessMm: null, widthMm: null, heightMm: null, shape: null,
        producers: [], conflicts: [], images: [], commonReverse: false, imageTerms: IMAGE_TERMS,
        obverseDescription: `Anverso del billete de ${value} euros, ${name}.`, reverseDescription: `Reverso del billete de ${value} euros, ${name}.`,
        identifiers: [{ system: connector.code, id: external_id }],
        officialImages: ['front', 'reverse'].map((face, i) => ({ url: IMAGE_BASE + imageName(series, value, face), side: i ? 'reverse' : 'obverse' })),
      },
    }
  }))
}
