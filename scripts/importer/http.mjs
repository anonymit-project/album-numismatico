// One request at a time, with a disk cache and the waiting the server asks for.
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const USER_AGENT = 'album-numismatico-importer/0.1 (low volume, sequential)'
const sleep = ms => new Promise(done => setTimeout(done, ms))

export function createFetcher({ cacheDir, refresh = false, pauseMs = 1000, attempts = 5, fetchImpl = fetch } = {}) {
  let queue = Promise.resolve()
  async function request(url, { form, accept }) {
    const key = createHash('sha256').update(`${url}\n${form ?? ''}`).digest('hex')
    const file = cacheDir && join(cacheDir, key)
    if (file && !refresh) {
      const cached = await readFile(file, 'utf8').catch(() => null)
      if (cached !== null) return cached
    }
    for (let attempt = 1; ; attempt++) {
      const response = await fetchImpl(url, {
        method: form ? 'POST' : 'GET',
        headers: { 'user-agent': USER_AGENT, accept, ...(form && { 'content-type': 'application/x-www-form-urlencoded' }) },
        body: form,
        signal: AbortSignal.timeout(90_000),
      }).catch(error => ({ ok: false, status: 0, error, headers: new Headers() }))
      const body = response.ok ? await response.text() : null
      if (body !== null) {
        if (file) { await mkdir(cacheDir, { recursive: true }); await writeFile(file, body) }
        await sleep(pauseMs)
        return body
      }
      const retriable = response.status === 0 || response.status === 429 || response.status >= 500
      if (!retriable || attempt >= attempts) throw new Error(`${response.status} ${url}${response.error ? `: ${response.error.message}` : ''}`)
      const wait = Number(response.headers.get('retry-after')) * 1000 || pauseMs * 2 ** attempt
      await sleep(Math.min(wait, 120_000))
    }
  }
  return (url, { form, accept = '*/*' } = {}) => {
    const result = queue.then(() => request(url, { form, accept }))
    queue = result.catch(() => {})
    return result
  }
}
