// Licence and authorship of the files another source points to. Candidates only: no image
// reaches the album without someone looking at it.
import { fold } from '../normalize.mjs'

const SIDES = { obverse: ['anverso', 'obverse', 'vorderseite', 'avers', 'recto', 'front', 'cara'], reverse: ['reverso', 'reverse', 'ruckseite', 'revers', 'verso', 'back', 'coroa', 'cruz'] }
export function guessSide(filename) {
  const words = new Set(fold(filename).split(' '))
  const found = Object.keys(SIDES).filter(side => SIDES[side].some(word => words.has(word)))
  return found.length === 1 ? found[0] : null
}

const strip = html => html?.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() || null

export async function describeFiles(fetcher, files) {
  const out = {}
  for (let start = 0; start < files.length; start += 50) {
    const chunk = files.slice(start, start + 50)
    const query = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo', iiprop: 'url|size|sha1|extmetadata', titles: chunk.map(file => `File:${file}`).join('|') })
    const { query: result } = JSON.parse(await fetcher(`https://commons.wikimedia.org/w/api.php?${query}`, { accept: 'application/json' }))
    const renamed = new Map((result.normalized ?? []).map(pair => [pair.to, pair.from]))
    for (const page of result.pages) {
      const info = page.imageinfo?.[0]
      if (!info) continue
      const meta = key => strip(info.extmetadata?.[key]?.value)
      const file = (renamed.get(page.title) ?? page.title).replace(/^File:/, '')
      out[file] = { file, url: info.url, page: info.descriptionurl, width: info.width, height: info.height, sha1: info.sha1,
        license: meta('LicenseShortName'), author: meta('Artist'), attribution: meta('Attribution') ?? meta('Credit'), side: guessSide(file) }
    }
  }
  return out
}
