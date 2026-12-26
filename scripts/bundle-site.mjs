import { existsSync, readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { zipSync, unzipSync } from 'fflate'
import assert from 'node:assert/strict'
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const directory = join('release', pkg.version)
mkdirSync(directory, { recursive: true })
assert(existsSync('site/404.html'), 'Run npm run build before bundling the static site.')
const files = {}
const fixedTime = new Date(2020, 0, 1)
function collect(dir = '') {
  for (const item of readdirSync(join('site', dir), { withFileTypes: true })) {
    if (item.name.startsWith('.')) continue
    const path = join(dir, item.name)
    if (item.isDirectory()) {
      collect(path)
      continue
    }
    if (item.isFile())
      files[path.replaceAll('\\', '/')] = [
        readFileSync(join('site', path)),
        { mtime: fixedTime, level: /\.(woff2|zip|webp|tgz)$/.test(path) ? 0 : 7 },
      ]
  }
}
collect()
const archive = zipSync(files)
const entries = unzipSync(archive)
assert.equal(Object.keys(entries).length, Object.keys(files).length)
for (const [path, [content]] of Object.entries(files))
  assert(content.equals(Buffer.from(entries[path])), path + ' differs')
const name = 'f1glass-ui-site-' + pkg.version + '.zip'
writeFileSync(join(directory, name), archive)
const downloads = readdirSync('site/downloads').filter((n) => /\.(zip|tgz)$/.test(n))
for (const filename of downloads)
  copyFileSync(join('site/downloads', filename), join(directory, filename))
const manifest = [name, ...downloads].map(
  (file) =>
    createHash('sha256')
      .update(readFileSync(join(directory, file)))
      .digest('hex') +
    '  ' +
    file,
)
writeFileSync(join(directory, 'SHA256SUMS'), manifest.join('\n') + '\n')
console.log('Verified ' + Object.keys(files).length + ' archive entries in ' + join(directory, name))
