import type { InferEnv } from 'cf/config'
import type config from '../cloudflare.config'
import { siteOrigin, campaigns, endpoint, events, media, sources, type SiteEvent } from '../web/metrics'

declare const __SITE_PAGES__: string[]
const pages = new Set(__SITE_PAGES__)
function valid(value: unknown): value is SiteEvent {
  if (!value || typeof value !== 'object' || Object.keys(value).length !== 5) return false
  const e = value as SiteEvent
  return (
    pages.has(e.page) &&
    events.includes(e.action) &&
    sources.includes(e.source) &&
    media.includes(e.medium) &&
    campaigns.includes(e.campaign)
  )
}

function reply(status: number) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname !== endpoint) return env.ASSETS.fetch(request)
    if (request.method !== 'POST') return reply(405)
    const headers = request.headers
    if (
      url.origin !== siteOrigin ||
      headers.get('Origin') !== siteOrigin ||
      (headers.has('Sec-Fetch-Site') && headers.get('Sec-Fetch-Site') !== 'same-origin')
    )
      return reply(403)
    if (headers.get('DNT') === '1' || headers.get('Sec-GPC') === '1') return reply(204)
    if (headers.get('Content-Type') !== 'application/json' || headers.has('Content-Encoding'))
      return reply(415)
    // A browser or intermediary may omit Content-Length. Bound the actual
    // bytes before decoding even when a length header was supplied.
    if (Number(headers.get('Content-Length')) > 512) return reply(413)
    const reader = request.body?.getReader()
    if (!reader) return reply(400)
    const bytes = new Uint8Array(512)
    let size = 0
    let event: unknown
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (size + value.length > bytes.length) {
          await reader.cancel()
          return reply(413)
        }
        bytes.set(value, size)
        size += value.length
      }
      event = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)))
    } catch {
      return reply(400)
    }
    if (!valid(event)) return reply(400)
    if (
      event.campaign !== 'smoke' &&
      /bot\b|crawler|spider|headlesschrome|lighthouse/i.test(headers.get('User-Agent') ?? '')
    )
      return reply(204)
    const rate = await env.EVENT_LIMIT.limit({ key: headers.get('CF-Connecting-IP') ?? 'unknown' })
    if (!rate.success) return reply(429)
    // Sample identical groups together so a burst of views cannot stand in
    // for rarer actions such as an install copy or a download.
    const labels = [
      event.action,
      event.page,
      event.medium,
      event.campaign,
      request.cf?.country ?? 'XX',
      event.source,
    ]
    env.EVENTS.writeDataPoint({ indexes: [labels.join(':')], blobs: labels })
    return reply(204)
  },
} satisfies ExportedHandler<InferEnv<typeof config.worker>>
