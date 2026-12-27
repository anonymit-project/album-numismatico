// Source records become one common shape. Nothing is filled in that the source does not state.
import { itemType } from './sources/wikidata.mjs'

export const fold = value => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

// Wikidata unit items for physical magnitudes, as factors to mm and g.
const LENGTH = { Q174789: 1, Q174728: 10 }
const MASS = { Q41803: 1, Q11570: 1000, Q3241121: 0.001 }

function quantity(claims, property, units) {
  const values = [...new Set((claims[property] ?? []).map(claim => Number(claim.value) * (units[claim.unit] ?? NaN)))]
  if (!values.length) return {}
  if (values.length > 1 || !Number.isFinite(values[0])) return { conflict: property }
  return { value: Number(values[0].toFixed(4)) }
}

const year = claim => {
  const match = claim?.value.match(/^(\d{4})-/)
  return match ? Number(match[1]) : null
}
const yearRange = claims => {
  const starts = [...(claims.P580 ?? []), ...(claims.P585 ?? [])].map(year).filter(Boolean)
  const ends = [...(claims.P582 ?? []), ...(claims.P585 ?? [])].map(year).filter(Boolean)
  return { yearFrom: starts.length ? Math.min(...starts) : null, yearTo: ends.length ? Math.max(...ends) : null }
}

/** Exact value in units of the currency: 0.5 is 1/2. */
export function rational(amount) {
  const [whole, decimals = ''] = String(amount).split('.')
  if (!/^\d+$/.test(whole) || !/^\d*$/.test(decimals)) return null
  const trimmed = decimals.replace(/0+$/, '')
  let numerator = Number(whole + trimmed), denominator = 10 ** trimmed.length
  if (!numerator || !Number.isSafeInteger(numerator)) return null
  let a = numerator, b = denominator
  while (b) [a, b] = [b, a % b]
  return { numerator: numerator / a, denominator: denominator / a }
}

export const cleanTitle = title => title.replace(/\s*\[(Num|ID)\d+\]\s*$/i, '').trim()

/**
 * Many records give the amount without a unit. The currency is then accepted only when the title
 * itself reads "<amount> <name of a currency of this issuer>" and exactly one currency fits (dates included,
 * when the record has them).
 * Subunits (centavos, sen) do not match and stay unresolved.
 */
export function currencyFromTitle(title, amount, { yearFrom, yearTo }, names) {
  const match = fold(title).match(/^(\d+(?: \d{3})*) (\p{L}+)/u)
  if (!match || Number(match[1].replaceAll(' ', '')) !== amount) return null
  const found = Object.entries(names).filter(([, currency]) => (yearFrom === null || ((currency.from === null || yearFrom >= currency.from - 1)
    && (currency.to === null || (yearTo ?? yearFrom) <= currency.to + 1)))
    && currency.names.some(name => fold(name) === match[2] || fold(name).endsWith(` ${match[2]}`)))
  return found.length === 1 ? found[0][0] : null
}

export function fromWikidata(record, { issuer, currencies, names = {} }) {
  const { claims, labels } = record.payload
  const title = cleanTitle(labels.es ?? labels.en ?? '')
  const conflicts = []
  const measure = (property, units) => {
    const result = quantity(claims, property, units)
    if (result.conflict) conflicts.push(result.conflict)
    return result.value ?? null
  }
  const faces = [...new Map((claims.P3934 ?? []).map(claim => [`${Number(claim.value)}|${claim.unit}`, claim])).values()]
  if (faces.length > 1) conflicts.push('P3934')
  const face = faces.length === 1 ? faces[0] : null
  const years = yearRange(claims)
  const fromTitle = face && !currencies[face.unit] ? currencyFromTitle(title, Number(face.value), years, names) : null
  const currency = face ? currencies[face.unit] ?? currencies[fromTitle] ?? null : null
  const labelsOf = property => [...new Set((claims[property] ?? []).map(claim => claim.label).filter(Boolean))]
  return {
    source: 'wikidata', externalId: record.external_id, uri: record.uri, itemType: itemType(record) ?? null,
    issueType: null, issuer, currency, currencyBasis: currency ? (fromTitle ? 'título' : 'fuente') : null, title,
    face: face ? { amount: Number(face.value), ...rational(Number(face.value)) } : null,
    ...years, issueDate: null,
    weightG: measure('P2067', MASS), diameterMm: measure('P2386', LENGTH), thicknessMm: measure('P2610', LENGTH),
    widthMm: measure('P2049', LENGTH), heightMm: measure('P2048', LENGTH),
    shape: labelsOf('P1419')[0] ?? null, material: labelsOf('P186').join(', ') || null,
    designers: labelsOf('P287'), producers: labelsOf('P176'), mintage: null,
    obverseDescription: null, reverseDescription: null,
    identifiers: [{ system: 'wikidata', id: record.external_id }, ...(claims.P10205 ?? []).map(claim => ({ system: 'numista', id: claim.value }))],
    images: (claims.P18 ?? []).map(claim => decodeURIComponent(claim.value.split('Special:FilePath/')[1] ?? '')).filter(Boolean),
    conflicts,
  }
}

const regionNames = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' })
const spanishNames = new Intl.DisplayNames(['es'], { type: 'region' })
const REGIONS = new Map()
for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
  const code = String.fromCharCode(a, b), name = regionNames.of(code)
  if (name && !REGIONS.has(fold(name))) REGIONS.set(fold(name), code)
}
// Names the source writes differently from the standard English region names.
const REGION_ALIASES = { 'vatican city state': 'VA', 'vatican': 'VA' }
export const regionCode = name => REGIONS.get(fold(name)) ?? REGION_ALIASES[fold(name)] ?? null

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
/** Only what the text says: a day, a month, a year, or the original wording alone. */
export function parseIssueDate(original, fallbackYear) {
  if (!original) return null
  const lower = original.toLowerCase()
  const month = MONTHS.findIndex(name => lower.includes(name))
  const yearMatch = Number(lower.match(/\b(19|20)\d{2}\b/)?.[0] ?? fallbackYear)
  const day = lower.match(/\b([0-3]?\d)(?:st|nd|rd|th)?\s+(?:of\s+)?[a-z]+/)?.[1]
  if (month >= 0 && day && MONTHS.filter(name => lower.includes(name)).length === 1) {
    return { precision: 'day', date: `${yearMatch}-${String(month + 1).padStart(2, '0')}-${day.padStart(2, '0')}`, original }
  }
  return { precision: month >= 0 ? 'approximate' : 'unknown', date: null, original }
}

export function fromEcb(record) {
  const { year: issueYear, country, feature, description, volume, date } = record.payload
  const code = regionCode(country)
  const mintage = volume?.match(/^([\d.,\s]+?)\s*(million)?\s*(coins)?\.?$/i)
  const amount = mintage && (mintage[2] ? Number(mintage[1].replace(/\s/g, '').replace(',', '.')) * 1e6 : Number(mintage[1].replace(/[.,\s]/g, '')))
  return {
    source: 'ecb-commemorative', externalId: record.external_id, uri: record.uri, itemType: 'coin', issueType: 'commemorative',
    issuer: code ? { name: spanishNames.of(code), nameEn: country, alpha2: code } : null,
    currency: { qid: 'Q4916', name: 'Euro', iso4217: 'EUR' }, title: feature,
    face: { amount: 2, numerator: 2, denominator: 1 }, yearFrom: issueYear, yearTo: issueYear,
    issueDate: parseIssueDate(date, issueYear),
    weightG: null, diameterMm: null, thicknessMm: null, widthMm: null, heightMm: null, shape: null, material: null,
    designers: [], producers: [], mintage: Number.isSafeInteger(amount) && amount > 0 ? amount : null,
    // The ECB text describes the commemorative national side; the common side is not described there.
    obverseDescription: description ?? null, reverseDescription: null,
    identifiers: [{ system: 'ecb-commemorative', id: record.external_id }], images: [], conflicts: [],
  }
}
