import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { renderToString } from 'react-dom/server'
import { createApp } from '../web/App'
import { catalog, href, routes } from '../web/catalog'
import { pageMeta } from '../web/meta'
import type { Locale } from 'f1glass-ui'
import type { ExampleRecord } from '../web/registry'
const base = 'site'
const template = readFileSync(join(base, 'index.html'), 'utf8')
const manifest = JSON.parse(readFileSync(join(base, '.vite/manifest.json'), 'utf8')) as Record<
  string,
  { file: string; imports?: string[] }
>
const entry = manifest['index.html']?.file
const titleMarker = '<title>F1GlassUI</title>'
if (!template.includes('<!-- app -->') || !template.includes(titleMarker))
  throw new Error('Unexpected Vite output')
const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : ''
if (origin && !/^https?:\/\//.test(origin)) throw new Error('SITE_URL must be an HTTP(S) origin')
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const rendered: string[] = []
function preload(moduleName: string) {
  const assets = new Set<string>()
  function add(key: string) {
    const record = manifest[key]
    if (!record || record.file === entry || assets.has(record.file)) return
    assets.add(record.file)
    record.imports?.forEach(add)
  }
  add(moduleName + '.tsx')
  return [...assets]
    .map((file) => '<link rel="modulepreload" href="/' + file + '" crossorigin>')
    .join('\n')
}
function pageModule(path: string, detail: boolean) {
  if (path === '/') return 'Home'
  if (path === '/icons/') return 'IconLibrary'
  if (detail) return 'detail'
  if (path === '/components/' || path === '/agents/') return 'library'
  return 'guides'
}
async function render(path: string, locale: Locale) {
  const item = catalog.find((i) => i.path === path)
  const example: ExampleRecord | undefined = item
    ? JSON.parse(readFileSync(join(base, 'registry', item.slug + '.json'), 'utf8'))
    : undefined
  const element = await createApp({ locale, path, example })
  const content = renderToString(element)
  const meta = pageMeta(path, locale)
  const route = href(path, locale)
  const pageURL = origin + route
  const head = [
    '<meta name="description" content="' + escape(meta.description) + '">',
    '<meta property="og:title" content="' + escape(meta.title) + '">',
    '<meta property="og:description" content="' + escape(meta.description) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="' + (locale === 'en' ? 'en_US' : 'zh_CN') + '">',
    '<link rel="alternate" type="text/plain" href="/llms.txt" title="F1GlassUI for agents">',
  ]
  if (path === '/404/') {
    head.push('<meta name="robots" content="noindex">')
  } else {
    rendered.push(pageURL)
    head.push(
      ...(['en', 'zh'] as const).map(
        (lang) =>
          '<link rel="alternate" hreflang="' +
          (lang === 'zh' ? 'zh-CN' : 'en') +
          '" href="' +
          escape(origin + href(path, lang)) +
          '">',
      ),
      '<link rel="alternate" hreflang="x-default" href="' + escape(origin + href(path, 'en')) + '">',
    )
    if (origin)
      head.push(
        '<link rel="canonical" href="' + escape(pageURL) + '">',
        '<meta property="og:url" content="' + escape(pageURL) + '">',
        '<meta property="og:image" content="' + escape(origin) + '/images/glass-dark.webp">',
      )
  }
  const data = example
    ? '<script id="example-data" type="application/json">' +
      JSON.stringify(example).replaceAll('<', '\\u003c') +
      '</script>'
    : ''
  const html = template
    .replace('lang="en"', 'lang="' + (locale === 'zh' ? 'zh-CN' : 'en') + '"')
    .replace(titleMarker, () => '<title>' + escape(meta.title) + '</title>')
    .replace('<!-- page-head -->', () => head.join('\n'))
    // Let the browser discover Vite's stylesheet before the optional route chunks.
    .replace('</head>', () => preload(pageModule(path, !!item)) + '\n</head>')
    .replace('<!-- page-data -->', () => data)
    .replace('<!-- app -->', () => content)
  if (path === '/404/') {
    writeFileSync(join(base, '404.html'), html)
    return
  }
  const out = join(base, route)
  mkdirSync(out, { recursive: true })
  writeFileSync(join(out, 'index.html'), html)
}
for (const path of routes) for (const locale of ['en', 'zh'] as const) await render(path, locale)
await render('/404/', 'en')
if (new Set(rendered).size !== routes.length * 2) throw new Error('Duplicate route')
if (origin) {
  writeFileSync(
    join(base, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      rendered.map((url) => '<url><loc>' + escape(url) + '</loc></url>').join('\n') +
      '\n</urlset>\n',
  )
}
writeFileSync(
  join(base, 'robots.txt'),
  'User-agent: *\nAllow: /\n' + (origin ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''),
)
if (existsSync(join(base, '.vite'))) rmSync(join(base, '.vite'), { recursive: true })
console.log(
  'Rendered ' + rendered.length + ' localized HTML pages + 404, ' + (origin || 'portable URLs'),
)
