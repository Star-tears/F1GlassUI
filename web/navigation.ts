import { flushSync } from 'react-dom'
import type { Root } from 'react-dom/client'
import { createApp } from './App'
import { catalog, href, parseURL, routes } from './catalog'
import type { ExampleRecord } from './registry'
import { pageMeta } from './meta'

type Direction = 'forward' | 'back' | 'language'
type Entry = { id: number; y: number; rail: number }
const known = new Set(routes)
const records = new Map<string, Promise<ExampleRecord>>()
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export function routeForLink(link: HTMLAnchorElement) {
  if (
    link.hasAttribute('download') ||
    !link.hasAttribute('href') ||
    (link.target && link.target !== '_self') ||
    link.relList.contains('external') ||
    link.hasAttribute('data-native')
  )
    return null
  const url = new URL(link.href, location.href)
  if (url.origin !== location.origin || url.protocol !== location.protocol) return null
  const { path } = parseURL(url.pathname)
  if (!known.has(path)) return null
  return url
}

export async function preparePage(url: URL, embedded?: ExampleRecord, isError = false) {
  const route = parseURL(isError ? '/404/' : url.pathname)
  const item = catalog.find((i) => i.path === route.path)
  if (!item) return createApp(route)
  if (embedded && embedded.key === item.key) records.set(item.slug, Promise.resolve(embedded))
  let request = records.get(item.slug)
  if (!request) {
    request = fetch('/registry/' + item.slug + '.json', { credentials: 'same-origin' })
      .then(async (r) => {
        if (!r.ok) throw new Error('No registry entry: ' + item.slug)
        const record = (await r.json()) as ExampleRecord
        if (record.key !== item.key) throw new Error('Stale registry entry: ' + item.slug)
        return record
      })
      .catch((error) => {
        records.delete(item.slug)
        throw error
      })
    records.set(item.slug, request)
  }
  const [example] = await Promise.all([request, import('./detail')])
  return createApp({ ...route, example })
}

let request: ((url: URL) => void) | undefined
/** Used by the command palette and by the header's language switch. */
export function requestPage(target: string | URL) {
  if (!request) return false
  request(new URL(target, location.href))
  return true
}
export function navigate(target: string) {
  if (!requestPage(target)) location.assign(target)
}

export function revealAnchor(hash: string, smooth: boolean) {
  if (!hash) return false
  let id = hash.slice(1)
  try {
    id = decodeURIComponent(id)
  } catch {
    return false
  }
  const target = document.getElementById(id)
  if (!target) return false
  if (id === 'main') {
    target.tabIndex = -1
    target.focus({ preventScroll: true })
  }
  target.scrollIntoView({ block: 'start', behavior: smooth && !reduced() ? 'smooth' : 'instant' })
  return true
}
export function updateMetadata(
  url: URL,
  path = parseURL(url.pathname).path,
  locale = parseURL(url.pathname).locale,
) {
  const { title, description } = pageMeta(path, locale)
  if (path !== '/404/') document.querySelector('meta[name=robots][content=noindex]')?.remove()
  document.title = title
  document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en'
  const meta = (name: string, content: string) =>
    document.querySelector('meta[' + name + ']')?.setAttribute('content', content)
  meta('name="description"', description)
  meta('property="og:title"', title)
  meta('property="og:description"', description)
  meta('property="og:locale"', locale === 'zh' ? 'zh_CN' : 'en_US')
  for (const link of document.querySelectorAll<HTMLLinkElement>('link[hreflang]')) {
    const pathName = href(path, link.hreflang === 'zh-CN' ? 'zh' : 'en')
    link.href = link.getAttribute('href')?.startsWith('/') ? pathName : new URL(pathName, link.href).href
  }
  const canonical = document.querySelector<HTMLLinkElement>('link[rel=canonical]')
  if (canonical) {
    canonical.href = new URL(href(path, locale), canonical.href).href
    meta('property="og:url"', canonical.href)
  }
}

// Animate only the outgoing and incoming article, never a screenshot of the
// viewport. No cloned DOM, duplicate IDs, captured inputs or frozen WebGL frames.
function animate(content: () => void, direction: Direction, insideDocs: boolean) {
  const html = document.documentElement
  const find = () => document.querySelector<HTMLElement>(insideDocs ? 'main .doc-page' : 'main')
  const outgoing = find()
  if (reduced() || !outgoing?.animate) {
    content()
    return
  }
  html.dataset.travel = direction
  let stopped = false
  const vertical = direction === 'language' ? 0 : direction === 'back' ? -1 : 1
  const distance = insideDocs ? 13 : 17
  let running: Animation | undefined
  const clean = () => {
    delete html.dataset.travel
  }
  const phase = async (node: HTMLElement, frames: Keyframe[], duration: number, easing: string) => {
    const animation = node.animate(frames, { duration, easing, fill: 'both' })
    running = animation
    // Hidden tabs and an occluded compositing surface can suspend the animation
    // timeline. A page change cannot depend on one last animation frame.
    let timer: number | undefined
    const deadline = new Promise<void>((resolve) => {
      timer = window.setTimeout(resolve, duration + 80)
    })
    if (document.visibilityState === 'hidden') animation.finish()
    try {
      await Promise.race([animation.finished, deadline])
    } catch {
      // Another navigation already cancelled this animation.
    } finally {
      window.clearTimeout(timer)
      animation.cancel()
    }
  }
  const done = (async () => {
    outgoing.dataset.f1Leaving = ''
    await phase(
      outgoing,
      [
        { opacity: 1, transform: 'translate3d(0,0,0)' },
        { opacity: 0.055, transform: 'translate3d(0,' + -7 * vertical + 'px,0)' },
      ],
      direction === 'language' ? 70 : 112,
      'cubic-bezier(.42,0,.76,.44)',
    )
    if (stopped) return
    delete outgoing.dataset.f1Leaving
    content()
    const incoming = find() ?? document.querySelector<HTMLElement>('main')
    if (!incoming || stopped) return
    await phase(
      incoming,
      [
        { opacity: 0.08, transform: 'translate3d(0,' + distance * vertical + 'px,0)' },
        { opacity: 1, transform: 'translate3d(0,0,0)' },
      ],
      direction === 'language' ? 200 : 345,
      'cubic-bezier(.19,.78,.25,1)',
    )
  })()
  return {
    stop: () => {
      stopped = true
      delete outgoing.dataset.f1Leaving
      running?.cancel()
    },
    done,
    clean,
  }
}

const documentPage = (path: string) =>
  path.startsWith('/docs/') ||
  /^\/(components|agents)\/[^/]+\/$/.test(path) ||
  path === '/themes/' ||
  path === '/skills/'

export function installNavigation(root: Root) {
  const html = document.documentElement
  const previousRestoration = history.scrollRestoration
  history.scrollRestoration = 'manual'
  let ticket = 0,
    serial = history.state?.f1Page ?? 0
  let active: Entry = { id: serial, y: scrollY, rail: 0 }
  const positions = new Map<number, Entry>()
  let current = new URL(location.href)
  let playing: ReturnType<typeof animate>
  const rail = () => document.querySelector<HTMLElement>('.docs-rail .docs-tree')
  const remember = () => {
    active.y = window.scrollY
    active.rail = rail()?.scrollTop ?? 0
    positions.set(active.id, active)
  }
  history.replaceState({ ...history.state, f1Page: serial }, '', location.href)
  function push(url: URL) {
    history.pushState({ f1Page: ++serial }, '', url)
    active = { id: serial, y: 0, rail: 0 }
  }
  function applyPosition(
    saved: Entry | undefined,
    url: URL,
    sameLanguagePage: boolean,
    sidebar: number,
  ) {
    const menu = rail()
    if (menu) {
      menu.scrollTop = saved?.rail ?? sidebar
      const link = menu.querySelector<HTMLElement>('[aria-current=page]')
      if (
        link &&
        (link.offsetTop < menu.scrollTop ||
          link.offsetTop + link.offsetHeight > menu.scrollTop + menu.clientHeight)
      )
        menu.scrollTop = Math.max(0, link.offsetTop - menu.clientHeight * 0.36)
    }
    if (saved) {
      window.scrollTo({ top: saved.y, behavior: 'instant' })
      return
    }
    if (sameLanguagePage) return
    if (!revealAnchor(url.hash, false)) window.scrollTo({ top: 0, behavior: 'instant' })
    const main = document.getElementById('main')
    if (main) {
      main.tabIndex = -1
      main.focus({ preventScroll: true })
    }
  }
  async function visit(url: URL, pop = false) {
    const key = ++ticket
    playing?.stop()
    playing = undefined
    delete html.dataset.travel
    delete html.dataset.pending
    const before = parseURL(current.pathname),
      after = parseURL(url.pathname)
    const translating = before.path === after.path && before.locale !== after.locale
    const from = active.id
    remember()
    const saved = pop ? positions.get(history.state?.f1Page) : undefined
    // A fragment jump remains in the current React tree.
    if (
      before.path === after.path &&
      !translating &&
      url.search === location.search &&
      !pop &&
      url.pathname === location.pathname
    ) {
      if (url.hash !== location.hash) push(url)
      current = url
      if (!revealAnchor(url.hash, true))
        window.scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' })
      return
    }
    const direction = translating ? 'language' : pop && saved && saved.id < from ? 'back' : 'forward'
    html.dataset.pending = 'true'
    try {
      const next = await preparePage(url)
      if (key !== ticket) return
      html.dataset.navigated = 'true'
      delete html.dataset.pending
      const sidebar = rail()?.scrollTop ?? 0
      const commit = () => {
        if (key !== ticket) return
        if (!pop) push(url)
        else active = saved ?? { id: history.state?.f1Page ?? ++serial, y: 0, rail: 0 }
        current = url
        flushSync(() => root.render(next))
        document.getElementById('example-data')?.remove()
        applyPosition(saved, url, translating, sidebar)
        html.dataset.page = after.path
      }
      const transition = animate(
        commit,
        direction,
        documentPage(before.path) && documentPage(after.path),
      )
      playing = transition
      if (transition) await transition.done
      if (ticket === key) {
        transition?.clean()
        playing = undefined
      }
    } catch {
      // A stale chunk or registry file still has a complete statically generated page.
      if (key === ticket) {
        delete html.dataset.pending
        delete html.dataset.travel
        if (pop) location.reload()
        else location.assign(url)
      }
    }
  }
  request = (url) => void visit(url)
  const controller = new AbortController()
  const opts = { signal: controller.signal }
  const linkFor = (event: Event) => {
    const node = event.target instanceof Element ? event.target.closest('a') : null
    if (!(node instanceof HTMLAnchorElement)) return null
    return routeForLink(node)
  }
  document.addEventListener(
    'click',
    (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey ||
        event.shiftKey
      )
        return
      const url = linkFor(event)
      if (!url) return
      event.preventDefault()
      void visit(url)
    },
    opts,
  )
  const warmed = new Set<string>()
  function warm(event: Event) {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (net?.saveData) return
    const url = linkFor(event)
    if (!url || url.pathname === current.pathname || warmed.has(url.pathname)) return
    warmed.add(url.pathname)
    preparePage(url).catch(() => warmed.delete(url.pathname))
  }
  document.addEventListener('pointerover', warm, { ...opts, passive: true })
  document.addEventListener('focusin', warm, opts)
  window.addEventListener('popstate', () => void visit(new URL(location.href), true), opts)
  window.addEventListener('pagehide', remember, opts)
  html.dataset.page = parseURL(current.pathname).path
  return () => {
    request = undefined
    ticket++
    controller.abort()
    playing?.stop()
    history.scrollRestoration = previousRestoration
    delete html.dataset.page
  }
}
