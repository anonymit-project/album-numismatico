// Deduplication and the publication decision.
import { fold } from './normalize.mjs'
import { validate } from './validate.mjs'

export const denominationKey = item => [item.issuer?.alpha2 ?? fold(item.issuer?.nameEn ?? item.issuer?.name ?? '?'), item.itemType,
  item.currency?.iso4217 ?? item.currency?.qid ?? '?', item.face ? `${item.face.numerator}/${item.face.denominator}` : '?'].join('|')

export const dedupKey = item => [denominationKey(item), item.yearFrom ?? '?', item.yearTo ?? '?', fold(item.title)].join('|')

// A national circulation face has no year of its own: any circulation coin of that value may be it.
const overlaps = (item, row) => (item.source === 'ecb-national') || row.year !== null && item.yearFrom !== null && row.year >= item.yearFrom && row.year <= (item.yearTo ?? item.yearFrom)

/**
 * catalogue: { identifiers: Set('system:id'), issues: [{ alpha2, itemType, iso4217, numerator, denominator, year, issueType }] }
 */
export function classify(items, catalogue, connectorsByCode, options) {
  const seen = new Map()
  return items.map(item => {
    const key = dedupKey(item)
    const result = { item, key, status: 'pending_review', confidence: 'medium', reason: null }
    const set = (status, confidence, reason) => Object.assign(result, { status, confidence, reason })

    if (item.identifiers.some(({ system, id }) => catalogue.identifiers.has(`${system}:${id}`))) return set('published', null, 'ya está en el catálogo')
    const { missing, doubts } = validate(item, options)
    if (missing.length) return set('pending_normalization', 'low', [...missing, ...doubts].join('; '))

    // The same external number on two items, or the same description twice, needs a person or a second source.
    const shared = [key, ...item.identifiers.map(({ system, id }) => `${system}:${id}`)].find(value => seen.has(value))
    for (const value of [key, ...item.identifiers.map(({ system, id }) => `${system}:${id}`)]) if (!seen.has(value)) seen.set(value, item.externalId)
    if (shared) return set('in_review', 'low', `posible duplicado de ${seen.get(shared)}`)

    const twin = catalogue.issues.find(row => row.alpha2 === item.issuer.alpha2 && row.itemType === item.itemType && row.iso4217 === item.currency.iso4217
      && row.numerator * item.face.denominator === item.face.numerator * row.denominator
      && (row.issueType === 'commemorative') === (item.issueType === 'commemorative') && overlaps(item, row))
    if (twin) return set('in_review', 'low', 'puede coincidir con una pieza ya catalogada (mismo emisor, valor y año)')

    if (doubts.length) return set('in_review', 'low', doubts.join('; '))
    if (connectorsByCode[item.source].official) return set('publishable', 'high', null)
    return set('pending_review', 'medium', 'una sola fuente no oficial: pendiente de contraste')
  })
}
