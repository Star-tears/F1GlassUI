import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import ts from 'typescript'
import { catalog, github, version } from '../web/catalog'

type Source = { content: string; dependencies: string[] }
type Sources = { version: string; components: Record<string, string[]>; sources: Record<string, Source> }
const manifest = 'dist/registry.json'
const license = readFileSync('LICENSE', 'utf8').trim()

// Parse module specifiers only. Leave comments, string literals and application code intact.
function toSource(file: string): Source {
  const text = readFileSync(join('src/ui', file), 'utf8')
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
  const dependencies = new Set<string>()
  let content = text
  for (const statement of [...source.statements].reverse()) {
    if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue
    const spec = statement.moduleSpecifier
    if (!spec || !ts.isStringLiteral(spec) || spec.text === 'react') continue
    const local = /^\.\/(_?[a-z0-9-]+)\.js$/.exec(spec.text)
    const shared = /^\.\.\/(runtime|icons|headless)\.js$/.exec(spec.text)
    assert(local || shared, 'Unsupported component import in ' + file + ': ' + spec.text)
    if (local) dependencies.add(local[1])
    const path = local ? './' + local[1] : 'f1glass-ui/' + shared![1]
    content = content.slice(0, spec.getStart(source)) + "'" + path + "'" + content.slice(spec.getEnd())
  }
  // Keep the client directive first. Both the CLI and shadcn copy this text.
  return {
    content: content.trimEnd() + '\n\n/*\n' + license + '\n*/\n',
    dependencies: [...dependencies].sort(),
  }
}

export function buildSources() {
  const sources: Record<string, Source> = {}
  for (const file of readdirSync('src/ui').sort()) {
    if (!file.endsWith('.tsx')) continue
    sources[file.slice(0, -4)] = toSource(file)
  }
  const components: Record<string, string[]> = {}
  for (const { slug } of catalog) {
    const needed = new Set<string>()
    function collect(name: string) {
      if (needed.has(name)) return
      assert(Object.hasOwn(sources, name), 'Missing component source for ' + name)
      needed.add(name)
      sources[name].dependencies.forEach(collect)
    }
    collect(slug)
    components[slug] = [...needed]
  }
  assert.deepEqual(
    Object.keys(components).sort(),
    Object.keys(sources)
      .filter((name) => !name.startsWith('_'))
      .sort(),
    'Every public UI module needs a catalog entry',
  )
  assert.deepEqual(
    [...new Set(Object.values(components).flat())].sort(),
    Object.keys(sources).sort(),
    'Unregistered UI source',
  )
  writeFileSync(manifest, JSON.stringify({ version, components, sources } satisfies Sources) + '\n')
}

// One self-contained registry item per family. Relative imports resolve alongside
// the installed file, including on previews without a public registry hostname.
export function writeRegistry(root: string) {
  const registry: Sources = JSON.parse(readFileSync(manifest, 'utf8'))
  assert.equal(registry.version, version, 'Rebuild the library before generating the site')
  const directory = join(root, 'r')
  rmSync(directory, { recursive: true, force: true })
  mkdirSync(directory, { recursive: true })
  const items = catalog.map(({ slug, key, description }) => {
    const item = {
      name: slug,
      type: 'registry:ui',
      title: key,
      description: description.en,
      dependencies: ['f1glass-ui@' + version],
      files: registry.components[slug].map((name) => ({
        path: 'ui/' + name + '.tsx',
        type: 'registry:ui',
        content: registry.sources[name].content,
      })),
    }
    writeFileSync(
      join(directory, slug + '.json'),
      JSON.stringify(
        {
          $schema: 'https://ui.shadcn.com/schema/registry-item.json',
          ...item,
        },
        null,
        2,
      ) + '\n',
    )
    return { ...item, files: item.files.map(({ path, type }) => ({ path, type })) }
  })
  writeFileSync(
    join(directory, 'registry.json'),
    JSON.stringify(
      {
        $schema: 'https://ui.shadcn.com/schema/registry.json',
        name: 'f1glass-ui',
        homepage: github,
        items,
      },
      null,
      2,
    ) + '\n',
  )
}
