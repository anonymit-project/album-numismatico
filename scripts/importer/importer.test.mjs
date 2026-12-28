import { describe, expect, it } from 'vitest'
import { classify } from './classify.mjs'
import { ecbPage, nationalPage, wikidataRecord } from './fixtures.mjs'
import { createFetcher } from './http.mjs'
import { cleanTitle, fromEcb, fromEcbNational, fromWikidata, parseIssueDate, parseMintage, rational, regionCode } from './normalize.mjs'
import { connectors } from './pipeline.mjs'
import { guessSide } from './sources/commons.mjs'
import { parseNationalPage, parsePage } from './sources/ecb.mjs'

const context = {
  issuer: { qid: 'Q17', name: 'Japón', nameEn: 'Japan', alpha2: 'JP' },
  currencies: { Q8146: { qid: 'Q8146', name: 'yen', iso4217: 'JPY' } },
  names: { Q8146: { names: ['Japanese yen', 'yen', 'JPY'], from: 1871, to: null } },
}
const empty = { identifiers: new Set(), issues: [] }
const yen = (id, options = {}) => fromWikidata(wikidataRecord(id, { title: '100 Yen - Heisei [Num1]', face: 100, unit: 'Q8146', from: 1989, to: 2019, ...options }), context)
const statuses = (items, catalogue = empty) => classify(items, catalogue, connectors).map(d => d.status)

describe('normalisation', () => {
  it('keeps exact values and converts units', () => {
    expect(rational(0.5)).toEqual({ numerator: 1, denominator: 2 })
    expect(cleanTitle('5 Reais [ID92]')).toBe('5 Reais')
    const item = yen('Q1', { extra: { P2386: [{ value: '2.26', unit: 'Q174728' }], P2067: [{ value: '4.8', unit: 'Q41803' }] } })
    expect([item.diameterMm, item.weightG, item.currencyBasis]).toEqual([22.6, 4.8, 'fuente'])
  })
  it('reads the currency from the title only when the unit word matches', () => {
    expect(yen('Q1', { unit: 'Q199' }).currencyBasis).toBe('título')
    expect(yen('Q2', { unit: 'Q199', title: '50 Sen', face: 50 }).currency).toBeNull()
    expect(yen('Q3', { unit: 'Q199', from: 1800 }).currency).toBeNull()
    expect(yen('Q4', { unit: 'Q199', title: 'Yen 100' }).currency).toBeNull()
  })
  it('parses the official list without inventing countries or dates', () => {
    const [france, joint] = parsePage(ecbPage, 2024).map(fromEcb)
    expect(france).toMatchObject({ title: 'Aniversario & prueba', mintage: 1500000, issueDate: { precision: 'day', date: '2024-03-03' } })
    expect(france.officialImages[0].url).toBe('https://www.ecb.europa.eu/euro/coins/comm/html/comm_2024/France.jpg')
    expect(france.issuer).toMatchObject({ name: 'Francia', alpha2: 'FR' })
    expect(joint.issuer).toBeNull()
    expect(parseIssueDate('segundo trimestre', 2024)).toMatchObject({ precision: 'unknown', date: null })
    expect(parseMintage('500 000 monedas')).toBe(500000)
    expect(parseMintage('unas 500 000')).toBeNull()
    expect(regionCode('Ciudad del Vaticano')).toBe('VA')
    expect(guessSide('Moeda_de_1_real_(reverso).jpg')).toBe('reverse')
    expect(guessSide('coins.jpg')).toBeNull()
  })
})

describe('euro national sides', () => {
  const faces = parseNationalPage(nationalPage, 'be').map(fromEcbNational)
  it('makes one piece per distinct face', () => {
    expect(faces.map(f => f.title)).toEqual(['Bélgica, 10 céntimos, diseño 1 de 2', 'Bélgica, 10 céntimos, diseño 2 de 2'])
    expect(faces[0].face).toMatchObject({ numerator: 1, denominator: 10 })
    expect(statuses(faces)).toEqual(['publishable', 'publishable'])
  })
  it('leaves alone a value the catalogue already has for that country', () => {
    const row = { alpha2: 'BE', itemType: 'coin', iso4217: 'EUR', numerator: 1, denominator: 10, year: 2002, issueType: null }
    expect(statuses(faces, { ...empty, issues: [row] })).toEqual(['in_review', 'in_review'])
  })
})

describe('validation and deduplication', () => {
  it('holds back a single community source and publishes the official one', () => {
    expect(statuses([yen('Q1')])).toEqual(['pending_review'])
    expect(statuses([fromEcb(parsePage(ecbPage, 2024)[0])])).toEqual(['publishable'])
  })
  it('flags incomplete, implausible and repeated records', () => {
    expect(statuses([yen('Q1', { face: undefined })])).toEqual(['pending_normalization'])
    expect(statuses([yen('Q1', { extra: { P2386: [{ value: '900', unit: 'Q174789' }] } })])).toEqual(['in_review'])
    expect(statuses([yen('Q1'), yen('Q2')])).toEqual(['pending_review', 'in_review'])
    expect(statuses([yen('Q1', { numista: '7' }), yen('Q2', { numista: '7', from: 1990 })])).toEqual(['pending_review', 'in_review'])
  })
  it('recognises what the catalogue already has', () => {
    expect(statuses([yen('Q1')], { ...empty, identifiers: new Set(['wikidata:Q1']) })).toEqual(['published'])
    const row = { alpha2: 'JP', itemType: 'coin', iso4217: 'JPY', numerator: 100, denominator: 1, year: 1995, issueType: null }
    expect(statuses([yen('Q1')], { ...empty, issues: [row] })).toEqual(['in_review'])
  })
})

describe('fetcher', () => {
  it('waits and retries when the server asks to', async () => {
    const answers = [new Response('', { status: 429, headers: { 'retry-after': '0.001' } }), new Response('ok')]
    const fetcher = createFetcher({ pauseMs: 1, fetchImpl: async () => answers.shift() })
    expect(await fetcher('https://example.test/')).toBe('ok')
  })
  it('does not retry a refusal', async () => {
    let calls = 0
    const fetcher = createFetcher({ pauseMs: 1, fetchImpl: async () => { calls++; return new Response('', { status: 403 }) } })
    await expect(fetcher('https://example.test/')).rejects.toThrow('403')
    expect(calls).toBe(1)
  })
})

it('billetes del euro: trece diseños, con anverso y reverso revisados', async () => {
  const { banknotes } = await import('./sources/ecb-banknotes.mjs')
  const reviewed = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('reviewed-images.json', import.meta.url), 'utf8'))
  const notes = banknotes()
  expect(notes).toHaveLength(13)
  for (const { item } of notes) {
    expect(item.officialImages.map(image => image.side)).toEqual(['obverse', 'reverse'])
    for (const image of item.officialImages) expect(reviewed[image.url]).toBeDefined()
  }
})

it('billetes oficiales: cada uno con las dos caras revisadas', async () => {
  const { officialBanknotes } = await import('./sources/official-banknotes.mjs')
  const reviewed = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('reviewed-images.json', import.meta.url), 'utf8'))
  const items = officialBanknotes().flatMap(batch => batch.items)
  expect(new Set(items.map(item => item.externalId)).size).toBe(30)
  for (const item of items) for (const image of item.officialImages) expect(reviewed[image.url]).toBeDefined()
})
