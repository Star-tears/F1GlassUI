import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
const { name, version } = pkg
const registry = 'https://registry.npmjs.org/'
assert.equal(name, 'f1glass-ui')
assert.match(version, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/)
assert(!pkg.private, 'A private package cannot be published to npm')
assert.equal(pkg.publishConfig.registry, registry)
assert.equal(pkg.publishConfig.access, 'public')
assert.equal(pkg.repository.url, 'git+https://github.com/Star-tears/F1GlassUI.git')
assert.equal(lock.packages[''].version, version)
assert.equal(pkg.license, 'MIT')
assert.equal(lock.packages[''].license, pkg.license)
const release = process.env.GITHUB_REF_TYPE === 'tag'
if (release)
  assert.equal(process.env.GITHUB_REF_NAME, 'v' + version, 'Git tag must equal v + package.json version')

const tag = version.includes('-') ? 'next' : 'latest'
const filename = name + '-' + version + '.tgz'
const archive = resolve('web/public/downloads', filename)
const bytes = readFileSync(archive)
const sha256 = createHash('sha256').update(bytes).digest('hex')
// npm checks published versions even in a dry run. A PR can legitimately use
// the last released version. Only a release tag needs to check the live registry.
function rehearse() {
  const cache = release ? undefined : mkdtempSync(resolve(tmpdir(), 'f1glass-dry-run-'))
  try {
    const args = [
      'publish',
      archive,
      '--dry-run',
      '--ignore-scripts',
      '--json',
      '--access=public',
      '--registry=' + registry,
    ]
    if (cache) args.push('--offline', '--cache=' + cache)
    if (tag === 'next') args.push('--tag=next')
    return JSON.parse(execFileSync('npm', args, { encoding: 'utf8' }))
  } finally {
    if (cache) rmSync(cache, { recursive: true, force: true })
  }
}
const report = rehearse()
// npm 11.3 reports a single entry, newer npm versions key entries by package.
const result = report[name] ?? report
assert.equal(result.name, name)
assert.equal(result.version, version)
assert.equal(result.integrity, 'sha512-' + createHash('sha512').update(bytes).digest('base64'))
const paths = new Set(result.files.map((file) => file.path))
for (const file of paths) {
  assert(
    /^(?:dist\/|skills\/|licenses\/|docs\/[^/]+\.md$|scripts\/(?:ui|skills)\.mjs$|README(?:\.zh-CN)?\.md$|package\.json$|LICENSE$)/.test(
      file,
    ),
    'Unexpected file: ' + file,
  )
  assert(!/\.(?:webp|avif)$|f1glass-display\.woff2$|\/mark\.svg$/.test(file), 'Reserved asset: ' + file)
  if (file.endsWith('.woff2')) assert(paths.has(file.replace(/\.woff2$/, '.LICENSE.txt')), file)
  assert(
    !/(^|\/)(?:\.|node_modules\/)|\.(?:tgz|zip|pem|key)$/.test(file),
    'Unsafe archive entry: ' + file,
  )
}
for (const path of Object.values(pkg.bin)) {
  const file = result.files.find((file) => file.path === path)
  assert(file && file.mode & 0o111, 'Missing executable: ' + path)
}
const sources = JSON.parse(readFileSync('dist/registry.json', 'utf8'))
assert.equal(sources.version, version)
for (const target of Object.values(pkg.exports)) {
  if (!target) continue
  for (const path of typeof target === 'string' ? [target] : Object.values(target)) {
    for (const slug of path.includes('*') ? Object.keys(sources.components) : ['']) {
      const file = path.slice(2).replace('*', slug)
      assert(paths.has(file), 'Missing export: ' + file)
    }
  }
}
for (const file of [
  'LICENSE',
  'dist/registry.json',
  'licenses/liquid-glass.txt',
  'licenses/brand.txt',
  'licenses/brand.zh-CN.txt',
  'README.md',
])
  assert(paths.has(file), file)
if (process.env.GITHUB_OUTPUT)
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    'filename=' + filename + '\ntag=' + tag + '\nsha256=' + sha256 + '\n',
  )
console.log(
  'Dry run verified',
  result.id,
  '(' + tag + '),',
  result.entryCount,
  'files,',
  result.size,
  'bytes.',
)
console.log('SHA-256', sha256)
