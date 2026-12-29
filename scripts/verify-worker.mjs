import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import worker from '../.cloudflare/output/v1/workers/default/bundle/index.js'

const origin = new URL(JSON.parse(readFileSync('package.json')).homepage).origin
const endpoint = origin + '/api/site-events'
const points = []
let limited = false
const env = {
  ASSETS: { fetch: () => new Response('static') },
  EVENT_LIMIT: { limit: async () => ({ success: !limited }) },
  EVENTS: { writeDataPoint: (point) => points.push(point) },
}
const sample = {
  action: 'install_copy',
  page: '/zh/docs/installation/',
  source: 'github',
  medium: 'referral',
  campaign: 'none',
}
async function post(status, changes = {}, headers = {}) {
  const body = JSON.stringify({ ...sample, ...changes })
  const request = new Request(endpoint, {
    method: 'POST',
    body,
    headers: {
      Origin: origin,
      'Content-Type': 'application/json',
      'Content-Length': String(Buffer.byteLength(body)),
      ...headers,
    },
  })
  if (headers['Content-Length'] === '') request.headers.delete('Content-Length')
  request.cf = { country: 'JP' }
  assert.equal((await worker.fetch(request, env)).status, status)
}
assert.equal(await (await worker.fetch(new Request(origin), env)).text(), 'static')
assert.equal((await worker.fetch(new Request(endpoint), env)).status, 405)
await post(403, {}, { Origin: 'https://untrusted.example' })
await post(403, {}, { 'Sec-Fetch-Site': 'cross-site' })
await post(415, {}, { 'Content-Type': 'text/plain' })
await post(413, { page: 'a'.repeat(600) })
await post(413, { page: 'a'.repeat(600) }, { 'Content-Length': '100' })
await post(400, { page: '/?q=private' })
await post(400, { source: 'raw.domain' })
await post(400, { campaign: 'user@example.org' })
await post(400, { action: 'clipboard_contents' })
await post(400, { email: 'user@example.org' })
await post(204, {}, { DNT: '1' })
await post(204, {}, { 'Sec-GPC': '1' })
await post(204, {}, { 'User-Agent': 'HeadlessChrome/100' })
limited = true
await post(429)
limited = false
assert.equal(points.length, 0)
await post(204, {}, { 'Content-Length': '' })
assert.deepEqual(points, [
  {
    indexes: ['install_copy:/zh/docs/installation/:referral:none:JP:github'],
    blobs: ['install_copy', '/zh/docs/installation/', 'referral', 'none', 'JP', 'github'],
  },
])
await post(
  204,
  { page: '/components/button/', campaign: 'smoke' },
  { 'User-Agent': 'HeadlessChrome/100' },
)
await post(204, { action: 'entry' })
await post(204, {
  page: '/zh/components/date-range-picker/',
  action: 'example_download',
  source: 'xiaohongshu',
  campaign: 'showcase',
})
assert.equal(new Set(points.map((p) => p.indexes[0])).size, 4)
assert(points.every((p) => Buffer.byteLength(p.indexes[0]) <= 96))
console.log('Verified the deployed module contract, privacy filters, rate limit and static fallback.')
