// Banknotes read from the "Banknotes" tables of each currency's English Wikipedia article
// (banknotes-wikipedia.json: value, series and pictures with the licence each file page states).
// Community source, not contrasted: every box says so. Pictures are linked, not copied.
import { readFileSync } from 'node:fs'

const rows = JSON.parse(readFileSync(new URL('../banknotes-wikipedia.json', import.meta.url), 'utf8'))

// article: [issuer, alpha2, currency, ISO, singular, plural]
const CURRENCIES = {
  Spanish_peseta: ['España', 'ES', 'Peseta española', 'ESP', 'peseta', 'pesetas'],
  Romanian_leu: ['Rumania', 'RO', 'leu rumano', 'RON', 'leu', 'lei'],
  Turkish_lira: ['Turquía', 'TR', 'lira turca', 'TRY', 'lira', 'liras'],
  Philippine_peso: ['Filipinas', 'PH', 'peso filipino', 'PHP', 'peso', 'pesos'],
  Japanese_yen: ['Japón', 'JP', 'Yen', 'JPY', 'yen', 'yenes'],
  Ukrainian_hryvnia: ['Ucrania', 'UA', 'grivna', 'UAH', 'grivna', 'grivnas'],
  Belarusian_ruble: ['Bielorrusia', 'BY', 'rublo bierlorruso', 'BYN', 'rublo', 'rublos'],
  Kyrgyz_som: ['Kirguistán', 'KG', 'som kirguís', 'KGS', 'som', 'soms'],
  Kazakhstani_tenge: ['Kazajistán', 'KZ', 'tenge kazajo', 'KZT', 'tenge', 'tenges'],
  Swiss_franc: ['Suiza', 'CH', 'Franco suizo', 'CHF', 'franco', 'francos'],
  Albanian_lek: ['Albania', 'AL', 'lek albanés', 'ALL', 'lek', 'leks'],
  Hungarian_forint: ['Hungría', 'HU', 'forinto húngaro', 'HUF', 'forinto', 'forintos'],
  Iranian_rial: ['Irán', 'IR', 'rial iraní', 'IRR', 'rial', 'riales'],
  Armenian_dram: ['Armenia', 'AM', 'dram armenio', 'AMD', 'dram', 'drams'],
  Thai_baht: ['Tailandia', 'TH', 'baht tailandés', 'THB', 'baht', 'bahts'],
  Jordanian_dinar: ['Jordania', 'JO', 'dinar jordano', 'JOD', 'dinar', 'dinares'],
  Myanmar_kyat: ['Birmania', 'MM', 'kyat birmano', 'MMK', 'kyat', 'kyats'],
  Australian_dollar: ['Australia', 'AU', 'Dólar australiano', 'AUD', 'dólar', 'dólares'],
  Yemeni_rial: ['Yemen', 'YE', 'rial yemení', 'YER', 'rial', 'riales'],
  Russian_ruble: ['Rusia', 'RU', 'rublo ruso', 'RUB', 'rublo', 'rublos'],
  New_Zealand_dollar: ['Nueva Zelanda', 'NZ', 'dólar neozelandés', 'NZD', 'dólar', 'dólares'],
  Lao_kip: ['Laos', 'LA', 'kip laosiano', 'LAK', 'kip', 'kips'],
  South_Korean_won: ['Corea del Sur', 'KR', 'won surcoreano', 'KRW', 'won', 'wones'],
  Transnistrian_ruble: ['Transnistria', null, 'rublo transnistrio', null, 'rublo', 'rublos'],
  Turkmen_manat: ['Turkmenistán', 'TM', 'manat turcomano', 'TMT', 'manat', 'manats'],
  Mexican_peso: ['México', 'MX', 'peso', 'MXN', 'peso', 'pesos'],
  Azerbaijani_manat: ['Azerbaiyán', 'AZ', 'manat azerbaiyano', 'AZN', 'manat', 'manats'],
  Indian_rupee: ['India', 'IN', 'rupia india', 'INR', 'rupia', 'rupias'],
  Moldovan_leu: ['Moldavia', 'MD', 'leu moldavo', 'MDL', 'leu', 'lei'],
  Tajikistani_somoni: ['Tayikistán', 'TJ', 'somoni tayiko', 'TJS', 'somoni', 'somonis'],
  Egyptian_pound: ['Egipto', 'EG', 'libra egipcia', 'EGP', 'libra', 'libras'],
  Malawian_kwacha: ['Malaui', 'MW', 'kuacha malauí', 'MWK', 'kuacha', 'kuachas'],
  Somaliland_shilling: ['Somalilandia', null, 'chelín somalilandés', null, 'chelín', 'chelines'],
  Algerian_dinar: ['Argelia', 'DZ', 'dinar argelino', 'DZD', 'dinar', 'dinares'],
  Bhutanese_ngultrum: ['Bután', 'BT', 'ngultrum butanés', 'BTN', 'ngultrum', 'ngultrums'],
  Djiboutian_franc: ['Yibuti', 'DJ', 'franco yibutiano', 'DJF', 'franco', 'francos'],
  Dominican_peso: ['República Dominicana', 'DO', 'peso dominicano', 'DOP', 'peso', 'pesos'],
  Iraqi_dinar: ['Irak', 'IQ', 'dinar iraquí', 'IQD', 'dinar', 'dinares'],
  Kenyan_shilling: ['Kenia', 'KE', 'Chelín keniano', 'KES', 'chelín', 'chelines'],
  Afghan_afghani: ['Afganistán', 'AF', 'afgani afgano', 'AFN', 'afgani', 'afganis'],
  Aruban_florin: ['Aruba', 'AW', 'florín arubeño', 'AWG', 'florín', 'florines'],
  Danish_krone: ['Dinamarca', 'DK', 'corona danesa', 'DKK', 'corona', 'coronas'],
  Gambian_dalasi: ['Gambia', 'GM', 'dalasi', 'GMD', 'dalasi', 'dalasis'],
  Norwegian_krone: ['Noruega', 'NO', 'corona noruega', 'NOK', 'corona', 'coronas'],
  Tunisian_dinar: ['Túnez', 'TN', 'dinar tunecino', 'TND', 'dinar', 'dinares'],
  Bahraini_dinar: ['Baréin', 'BH', 'dinar bareiní', 'BHD', 'dinar', 'dinares'],
  Brunei_dollar: ['Brunéi', 'BN', 'dólar de Brunéi', 'BND', 'dólar', 'dólares'],
  Cambodian_riel: ['Camboya', 'KH', 'riel camboyano', 'KHR', 'riel', 'rieles'],
  Cook_Islands_dollar: ['Islas Cook', 'CK', 'dólar de las Islas Cook', null, 'dólar', 'dólares'],
  Ethiopian_birr: ['Etiopía', 'ET', 'bir etíope', 'ETB', 'bir', 'birs'],
  CFP_franc: ['Territorios franceses del Pacífico', null, 'franco CFP', 'XPF', 'franco', 'francos'],
  Lebanese_pound: ['Líbano', 'LB', 'libra libanesa', 'LBP', 'libra', 'libras'],
  Moroccan_dirham: ['Marruecos', 'MA', 'dírham marroquí', 'MAD', 'dírham', 'dírhams'],
  Singapore_dollar: ['Singapur', 'SG', 'dólar de Singapur', 'SGD', 'dólar', 'dólares'],
  Burundian_franc: ['Burundi', 'BI', 'franco burundés', 'BIF', 'franco', 'francos'],
  Eritrean_nakfa: ['Eritrea', 'ER', 'nakfa', 'ERN', 'nakfa', 'nakfas'],
  Fijian_dollar: ['Fiyi', 'FJ', 'dólar fiyiano', 'FJD', 'dólar', 'dólares'],
  Brazilian_real: ['Brasil', 'BR', 'real brasileño', 'BRL', 'real', 'reales'],
  Solomon_Islands_dollar: ['Islas Salomón', 'SB', 'dólar de las Islas Salomón', 'SBD', 'dólar', 'dólares'],
}

export const connector = {
  code: 'banknotes-wikipedia', official: false, title: 'Wikipedia: banknote tables', publisher: 'Wikipedia contributors',
  reference_uri: 'https://en.wikipedia.org/wiki/List_of_circulating_currencies', source_type: 'community_reference',
  license_notes: 'CC BY-SA text; each picture carries the licence of its own file page.', access_type: 'web_page', usage_policy: 'Link to the pictures; private use.',
}

/** { records, items, pictures }: pictures passed automatic checks only, nobody has looked at them. */
export function wikipediaBanknotes(today) {
  const pictures = {}
  const notes = rows.map(row => {
    const entry = CURRENCIES[row.cur]
    if (!entry) throw new Error(`Currency without a mapping: ${row.cur}`)
    const [issuer, alpha2, currency, iso4217, one, many] = entry
    const label = `${row.value} ${row.value === 1 ? one : many}`
    const title = `Billete de ${label}${row.series ? `, ${row.series}` : ''} (sin confirmar)`
    const external_id = `${row.cur}:${row.value}:${row.series}`
    const officialImages = [['obverse', row.front], ['reverse', row.back]].filter(([, file]) => file).map(([side, file]) => {
      pictures[file.url] = { sha256: null, width: file.w, height: file.h, reviewedOn: today, status: 'pending_review', confidence: 'medium' }
      const author = file.author || 'Autor no indicado en la ficha'
      return { url: file.url, side, referenceUri: file.page, terms: { author, attribution: author, license: file.license,
        restrictions: `${file.nonfree ? 'Imagen no libre. ' : ''}Enlazada desde Wikimedia; uso privado. Sin revisión visual.` } }
    })
    return {
      record: { external_id, uri: row.page, payload: row },
      item: {
        source: connector.code, externalId: external_id, uri: row.page, itemType: 'banknote', issueType: 'circulation', title,
        issuer: { name: issuer, alpha2 }, currency: { name: currency, iso4217 },
        face: { amount: row.value, label, numerator: row.value, denominator: 1 }, yearFrom: null, yearTo: null, issueDate: null,
        mintage: null, material: null, weightG: null, diameterMm: null, thicknessMm: null, widthMm: null, heightMm: null, shape: null,
        producers: [], conflicts: [], images: [], commonReverse: false, officialImages,
        obverseDescription: `Anverso: ${label}${row.series ? `, ${row.series}` : ''}.`, reverseDescription: `Reverso: ${label}${row.series ? `, ${row.series}` : ''}.`,
        identifiers: [{ system: connector.code, id: external_id }],
      },
    }
  })
  return { records: notes.map(n => n.record), items: notes.map(n => n.item), pictures }
}
