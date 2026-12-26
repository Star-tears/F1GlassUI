import 'f1glass-ui/fonts.css'
import 'f1glass-ui/styles.css'
import './site.css'
import { flushSync } from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { installNavigation, preparePage, revealAnchor } from './navigation'
import { parseURL } from './catalog'
import { pageMeta } from './meta'

const node = document.getElementById('root')!
async function start() {
  const url = new URL(location.href)
  const initial = parseURL(url.pathname)
  const missing = !!document.querySelector('meta[name=robots][content=noindex]')
  const data = document.getElementById('example-data')?.textContent
  document.title = pageMeta(missing ? '/404/' : initial.path, initial.locale).title
  const app = await preparePage(url, data ? JSON.parse(data) : undefined, missing)
  const ssr = !!node.firstElementChild
  const root = ssr ? hydrateRoot(node, app) : createRoot(node)
  if (!ssr) {
    flushSync(() => root.render(app))
    revealAnchor(url.hash, false)
  }
  const dispose = installNavigation(root)
  if (import.meta.hot) import.meta.hot.dispose(dispose)
}
void start()
