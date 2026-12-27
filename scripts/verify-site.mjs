import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { JSDOM } from 'jsdom'
import { unzipSync } from 'fflate'

const root = resolve('site')
const read = (file) => readFileSync(join(root, file), 'utf8')
const license = readFileSync('LICENSE', 'utf8')
assert.match(license, /^MIT License\s+Copyright \(c\) 2026 Star-tears/)
assert.equal(read('licenses/MIT.txt'), license)
for (const file of ['brand.txt', 'brand.zh-CN.txt'])
  assert.equal(read('licenses/' + file), readFileSync('licenses/' + file, 'utf8'))
// These faces determine the first layout. Check the actual built stylesheet
// so a bundler change can't quietly move the fonts back to late requests.
const home = new JSDOM(read('index.html')).window.document
const styles = [...home.querySelectorAll('link[rel=stylesheet]')]
  .map((link) => read(link.href))
  .join('\n')
for (const font of [
  'web/public/fonts/f1glass-display.woff2',
  'dist/fonts/geist-latin-wght-normal.woff2',
  'dist/fonts/chakra-petch-latin-700-italic.woff2',
]) {
  assert(styles.includes(readFileSync(font).toString('base64')), 'Missing embedded font: ' + font)
}
const index = JSON.parse(read('registry/index.json'))
const sourceIndex = JSON.parse(read('r/registry.json'))
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
assert.equal(index.version, version)
assert.equal(sourceIndex.name, 'f1glass-ui')
assert.equal(sourceIndex.items.length, index.components.length)
const pages = new Map()
const starterCode = new Map()
const links = []
const anchor = 'https://preview.invalid'
const urls = new Set()
const records = new Map()
for (const entry of index.components) {
  assert(!urls.has(entry.path), 'duplicate route ' + entry.path)
  urls.add(entry.path)
  const data = JSON.parse(read(entry.example))
  const item = JSON.parse(read(entry.source))
  assert.equal(item.name, data.slug)
  assert.equal(item.type, 'registry:ui')
  assert.deepEqual(item.dependencies, ['f1glass-ui@' + version])
  assert.equal(item.files[0].path, 'ui/' + data.slug + '.tsx')
  const listing = sourceIndex.items.find((i) => i.name === data.slug)
  assert.deepEqual(
    listing.files,
    item.files.map(({ path, type }) => ({ path, type })),
  )
  const paths = new Set(item.files.map((file) => file.path))
  assert.equal(paths.size, item.files.length)
  for (const { path, content, type } of item.files) {
    assert.equal(type, 'registry:ui')
    assert.match(path, /^ui\/_?[a-z0-9-]+\.tsx$/)
    assert(content.startsWith("'use client'"), path)
    assert(content.includes(license.trim()), 'Missing MIT notice in ' + path)
    for (const [, module] of content.matchAll(/from ['"]([^'"]+)['"]/g)) {
      if (module.startsWith('./'))
        assert(paths.has('ui/' + module.slice(2) + '.tsx'), path + ' → ' + module)
      else
        assert(
          ['react', 'f1glass-ui/icons', 'f1glass-ui/runtime', 'f1glass-ui/headless'].includes(module),
          module,
        )
    }
  }
  records.set(entry.path, data)
  assert.equal(data.key, entry.key)
  assert(data.props.length, 'No prop metadata for ' + entry.key)
  for (const name of data.assets) assert(existsSync(join(root, name)), name)
  for (const code of Object.values(data.code)) {
    assert(code.includes('export default function'), entry.key)
    assert(!code.includes('useText('), 'Internal dependencies in ' + entry.key)
  }
}
for (const file of readdirSync(root, { recursive: true }).filter((f) => f.endsWith('index.html'))) {
  const path = '/' + file.slice(0, -'index.html'.length)
  const locale = path.startsWith('/zh/') ? 'zh' : 'en'
  const route = locale === 'zh' ? path.slice(3) : path
  const html = read(file)
  const dom = new JSDOM(html, { url: anchor + path })
  const doc = dom.window.document
  assert.equal(doc.documentElement.lang, locale === 'en' ? 'en' : 'zh-CN', file)
  assert.equal(doc.querySelectorAll('main').length, 1, file)
  assert.equal(doc.querySelectorAll('h1').length, 1, file)
  assert(doc.querySelector('footer a[href="/licenses/MIT.txt"]'), file)
  assert(
    doc.querySelector('footer a[href="/licenses/brand' + (locale === 'zh' ? '.zh-CN' : '') + '.txt"]'),
    file,
  )
  assert(doc.title.includes('F1GlassUI'), file)
  assert(doc.querySelector('meta[name=description]')?.content, file)
  for (const lang of ['en', 'zh-CN', 'x-default']) {
    const alternate = doc.querySelector('link[hreflang="' + lang + '"]')
    assert(alternate, file + ' missing ' + lang)
    assert.equal(
      new URL(alternate.href).pathname,
      lang === 'zh-CN' ? '/zh' + route : route,
      file + ' ' + lang,
    )
  }
  const languageLink = doc.querySelector('.header-tools .language')
  assert.equal(languageLink?.pathname, locale === 'zh' ? route : '/zh' + route, file)
  assert.equal(doc.querySelector('.brand')?.pathname, locale === 'zh' ? '/zh/' : '/', file)
  assert.equal(
    doc.querySelector('meta[property="og:locale"]')?.content,
    locale === 'zh' ? 'zh_CN' : 'en_US',
    file,
  )
  const canonical = doc.querySelector('link[rel=canonical]')
  if (canonical) assert.equal(new URL(canonical.href).pathname, path, file)
  assert(!doc.querySelector('link[rel=preload][as=font]'), 'Redundant font request in ' + file)
  const ids = Array.from(doc.querySelectorAll('[id]'), (n) => n.id)
  assert.equal(ids.length, new Set(ids).size, 'duplicate id on ' + path)
  pages.set(path, new Set(ids))
  if (route === '/') {
    const preload = doc.querySelector('link[rel=modulepreload]')
    const css = doc.querySelector('link[rel=stylesheet]')
    assert(
      css &&
        preload &&
        css.compareDocumentPosition(preload) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING,
      'The homepage stylesheet must precede route preloads: ' + file,
    )
    for (const link of doc.querySelectorAll('link[rel=modulepreload]')) {
      assert(
        !/\/(basic|demos)-[^/]+\.js$/.test(link.href),
        'Unexpected homepage demo preload: ' + link.href,
      )
    }
    assert(doc.querySelector('.agent-live .f1-button'), 'Missing initial assistant preview: ' + file)
  }
  if (route === '/docs/') {
    assert(doc.querySelector('.quick-preview .f1-preference [role="switch"]'))
    for (const file of ['App.tsx', 'Palette.tsx'])
      starterCode.set(
        locale + file,
        doc.querySelector('pre[aria-label="' + file + '"]')?.textContent.trim(),
      )
  }
  if (route === '/docs/installation/') {
    assert(doc.querySelector('.session-preview [role="tablist"]'))
    assert(!doc.querySelector('.session-preview [class*="f1-"]'))
    assert(doc.body.textContent.includes('npm install f1glass-ui'))
    starterCode.set(
      locale + 'Headless.tsx',
      doc.querySelector('pre[aria-label="Headless.tsx"]')?.textContent.trim(),
    )
  }
  const example = records.get(route)
  if (example) {
    const data = JSON.parse(doc.getElementById('example-data')?.textContent ?? 'null')
    assert.equal(data.code[locale], example.code[locale], file)
    assert(doc.querySelector('[data-demo="' + example.key + '"]'), file)
    assert.equal(doc.querySelectorAll('.api-table tbody tr').length, example.props.length, file)
    assert.equal(doc.querySelectorAll('.parts-list summary').length, example.parts.length, file)
    assert(doc.body.textContent.includes('npx f1glass-ui add ' + example.slug), file)
    assert(doc.querySelector('a[href="/r/' + example.slug + '.json"]'), file)
  }
  for (const a of doc.querySelectorAll('a[href],img[src],script[src],link[href]')) {
    const url = new URL(a.getAttribute('href') ?? a.getAttribute('src'), anchor + path)
    if (url.origin === anchor) links.push({ from: path, path: url.pathname, hash: url.hash.slice(1) })
  }
  dom.window.close()
}
for (const { path, hash, from } of links) {
  if (path.endsWith('/')) {
    assert(pages.has(path), from + ' → ' + path)
    if (hash) assert(pages.get(path).has(hash), from + ' → ' + path + '#' + hash)
  } else assert(existsSync(join(root, path)), from + ' → ' + path)
}
for (const path of pages.keys()) {
  const peer = path.startsWith('/zh/') ? path.slice(3) : '/zh' + path
  assert(pages.has(peer), 'Missing translation for ' + path)
}
for (const path of urls) assert(pages.has(path), 'No page for ' + path)
assert(existsSync(join(root, '404.html')))
// The source checkout and the bundle must agree on documentation, symbols and
// both localized skill references. Resolve Markdown links where the reader is.
for (const dir of ['.', 'docs']) {
  const names = readdirSync(dir).filter((file) => file.endsWith('.md') && !file.endsWith('.zh-CN.md'))
  for (const filename of names) {
    const zh = filename.replace(/\.md$/, '.zh-CN.md')
    for (const name of [filename, zh]) {
      const file = join(dir, name)
      const source = readFileSync(file, 'utf8')
      assert(
        source.includes('](' + (name === filename ? zh : filename) + ')'),
        'Missing language switch in ' + file,
      )
      for (const [, link] of source.matchAll(/\]\(([^)]+)\)/g)) {
        if (!link.startsWith('http') && !link.startsWith('#'))
          assert(existsSync(resolve(dirname(file), link.split('#')[0])), file + ' → ' + link)
      }
    }
  }
}
const icons = unzipSync(readFileSync(join(root, 'downloads/f1glass-icons.zip')))
const sprite = await import('../dist/icons.js')
assert.equal(Buffer.from(icons.LICENSE).toString(), license)
assert.equal(
  Object.keys(sprite).length,
  Object.keys(icons).filter((name) => name.endsWith('.svg')).length,
)
const scenes = unzipSync(readFileSync(join(root, 'downloads/scenes.zip')))
assert.equal(Buffer.from(scenes.LICENSE).toString(), license)
assert.deepEqual(Object.keys(scenes).sort(), [
  'LICENSE',
  'images/ember.svg',
  'images/mist.svg',
  'images/ocean.svg',
])
const xml = new JSDOM('')
const parser = new xml.window.DOMParser()
for (const name of Object.keys(sprite)) {
  const source = Buffer.from(icons[name + '.svg']).toString()
  const svg = parser.parseFromString(source, 'image/svg+xml')
  assert(!svg.querySelector('parsererror,script,foreignObject'), name)
  assert.equal(svg.documentElement.getAttribute('viewBox'), '0 0 24 24')
}
const notices = read('notices.txt')
assert(notices.startsWith('\uFEFF'), 'Missing UTF-8 marker in third-party notices')
assert(!notices.includes('\uFFFD'), 'Invalid text in third-party notices')
assert(notices.includes(readFileSync('licenses/liquid-glass.txt', 'utf8').trim()))
const skills = unzipSync(readFileSync(join(root, 'downloads/skills.zip')))
for (const name of ['f1glass-ui', 'f1glass-agent']) {
  const individual = unzipSync(readFileSync(join(root, 'downloads/' + name + '-skill.zip')))
  assert.equal(Buffer.from(individual[name + '/LICENSE']).toString(), license)
  assert.deepEqual(individual[name + '/LICENSE'], skills[name + '/LICENSE'])
  for (const path of ['SKILL.md', 'agents/openai.yaml', 'references/zh-CN.md']) {
    const file = name + '/' + path
    assert.equal(Buffer.from(skills[file]).toString(), readFileSync('skills/' + file, 'utf8'))
    assert.deepEqual(individual[file], skills[file])
  }
}
const packageFile = 'f1glass-ui-' + version + '.tgz'
const archive = readFileSync(join(root, 'downloads', packageFile))
for (const lang of ['zh', 'en']) {
  const name = 'f1glass-starter-' + lang
  const files = unzipSync(readFileSync(join(root, 'downloads', name + '.zip')))
  assert(archive.equals(Buffer.from(files[name + '/' + packageFile])))
  assert.equal(
    Buffer.from(files[name + '/examples/palette.css']).toString(),
    read('downloads/palette.css'),
    'Palette stylesheet differs in the ' + lang + ' starter',
  )
  assert.equal(
    Buffer.from(files[name + '/examples/session.css']).toString(),
    read('downloads/session.css'),
  )
  for (const path of ['src/App.tsx', 'examples/Palette.tsx', 'examples/Headless.tsx'])
    assert.equal(
      Buffer.from(files[name + '/' + path])
        .toString()
        .trim(),
      starterCode.get(lang + path.split('/')[1]),
      'Quick start and downloaded starter must show the same source in ' + lang,
    )
  assert.equal(Buffer.from(files[name + '/LICENSE']).toString(), license)
  assert(!Object.keys(files).some((path) => /\.(webp|avif|woff2)$|\/mark\.svg$/.test(path)))
  assert(
    Buffer.from(files[name + '/src/style.css'])
      .toString()
      .includes('/images/ocean.svg'),
  )
  assert.deepEqual(files[name + '/public/images/ocean.svg'], scenes['images/ocean.svg'])
}
console.log(
  pages.size +
    ' HTML routes, ' +
    urls.size +
    ' example records and shadcn items, ' +
    links.length +
    ' local links and assets, skills and starter archives checked.',
)
