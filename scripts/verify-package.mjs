import { execFileSync } from 'node:child_process'
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
  existsSync,
  mkdirSync,
  readdirSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { build } from 'vite'
import { unzipSync } from 'fflate'
import { supportsCut, materialPreviews, previewSource } from '../web/material.ts'
import assert from 'node:assert/strict'

const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const manifest = read('package.json')
const { version } = manifest
const archive = resolve('web/public/downloads/f1glass-ui-' + version + '.tgz')
const folder = mkdtempSync(join(tmpdir(), 'glass-app-'))
const run = (cmd, args) => execFileSync(cmd, args, { cwd: folder, stdio: 'inherit' })
const write = (name, text) => writeFileSync(join(folder, name), text)
const packages = read('package-lock.json').packages
const pinned = (name) => packages['node_modules/' + name].version
const react18 = process.argv.includes('--react18')
const deps = Object.fromEntries(
  ['react', 'react-dom', '@types/react', '@types/react-dom'].map((p) => [p, pinned(p)]),
)
if (react18)
  Object.assign(deps, {
    react: '18.3.1',
    'react-dom': '18.3.1',
    '@types/react': '^18.3.0',
    '@types/react-dom': '^18.3.0',
  })
deps['f1glass-ui'] = 'file:' + archive
try {
  write('package.json', JSON.stringify({ private: true, type: 'module', dependencies: deps }))
  run('npm', [
    'install',
    '--no-fund',
    '--no-audit',
    '--prefer-online',
    '--fetch-retries=1',
    '--fetch-timeout=60000',
  ])
  const installed = read(join(folder, 'node_modules/f1glass-ui/package.json'))
  const license = readFileSync('LICENSE', 'utf8')
  assert.equal(readFileSync(join(folder, 'node_modules/f1glass-ui/LICENSE'), 'utf8'), license)
  for (const field of [
    'name',
    'version',
    'license',
    'exports',
    'bin',
    'peerDependencies',
    'dependencies',
    'publishConfig',
  ])
    assert.deepEqual(installed[field], manifest[field], 'Package mismatch: ' + field)
  // The Next.js webpack loader cannot resolve export * at a client boundary.
  const distribution = join(folder, 'node_modules/f1glass-ui/dist')
  for (const file of readdirSync(distribution, { recursive: true })) {
    if (!file.endsWith('.js')) continue
    const source = readFileSync(join(distribution, file), 'utf8')
    const client = /^['"]use client['"]/.test(source)
    if (file.startsWith('ui/')) assert(client, 'Missing client boundary: ' + file)
    if (client) assert(!/^export \* from /m.test(source), 'Wildcard client boundary: ' + file)
  }
  write('session.css.d.ts', 'export {}')
  write('session.css', readFileSync('web/public/downloads/session.css', 'utf8'))
  write('palette.css.d.ts', 'export {}')
  write('palette.css', readFileSync('web/public/downloads/palette.css', 'utf8'))
  write('tokens.ts', "import 'f1glass-ui/tokens.css'\nimport 'f1glass-ui/fonts.css'")
  const entries = read('web/public/registry/index.json').components
  const cli = join(folder, 'node_modules/.bin/f1glass-ui')
  const ui = (...args) => execFileSync(cli, args, { cwd: folder, encoding: 'utf8', stdio: 'pipe' })
  assert.deepEqual(
    ui('list').trim().split(/\r?\n/),
    entries.map((e) => e.source.split('/').pop().slice(0, -5)).sort(),
  )
  assert.equal(ui('--version').trim(), version)
  assert.match(ui('add', 'dialog', '--dry-run'), /Would add components\/ui\/button\.tsx/)
  assert.throws(() => ui('add', 'button', '../bad-name'))
  assert.throws(() => ui('add', 'constructor'))
  assert(!existsSync(join(folder, 'components')), 'Validation and dry-run must precede writes')
  mkdirSync(join(folder, 'src'))
  ui('add', 'dialog', 'button')
  assert.deepEqual(readdirSync(join(folder, 'src/components/ui')).sort(), [
    'button.tsx',
    'dialog.tsx',
    'icon-button.tsx',
  ])
  const local = 'src/components/ui/button.tsx'
  const saved = readFileSync(join(folder, local), 'utf8') + '\n// retained customization\n'
  write(local, saved)
  ui('add', 'dialog')
  assert.equal(readFileSync(join(folder, local), 'utf8'), saved)
  ui('add', '--all', '--dir', 'ui')
  assert(readFileSync(join(folder, 'ui/button.tsx'), 'utf8').includes(license.trim()))
  const publicExports = {}
  let examples = 0,
    variants = 0,
    shapeVariants = 0,
    instant = 0
  for (const entry of entries) {
    const data = read('web/public' + entry.example)
    const item = read('web/public' + entry.source)
    publicExports[item.name] = [data.key, ...data.parts.map((p) => p.name)]
    for (const file of item.files)
      assert.equal(readFileSync(join(folder, file.path), 'utf8'), file.content, file.path)
    for (const [lang, code] of Object.entries(data.code)) {
      write(data.key + '-' + lang + '.tsx', code)
      examples++
      if (data.props.some((prop) => prop.name === 'shape')) {
        assert(code.includes('shape="rect"'), data.key + ' is missing rectangular end caps')
        for (const shape of supportsCut(data.key) ? ['skew', 'cut'] : ['skew']) {
          const source = previewSource(data, lang, 'liquid', undefined, true, shape)
          assert(source.includes(`shape="${shape}"`), data.key + ' lost the ' + shape + ' shape')
          write(data.key + '-' + lang + '-' + shape + '.tsx', source)
          shapeVariants++
        }
      }
      if (data.props.some((prop) => prop.name === 'animated')) {
        assert(code.includes('animated={true}'), data.key + ' is missing its animation control')
        const source = previewSource(data, lang, 'liquid', undefined, false)
        assert(source.includes('animated={false}'), data.key + ' does not reflect the disabled state')
        write(data.key + '-' + lang + '-instant.tsx', source)
        instant++
      }
      if (materialPreviews.has(data.key)) {
        write(
          data.key + '-' + lang + '-surface.tsx',
          previewSource(data, lang, lang === 'en' ? 'frosted' : 'solid', 'dark'),
        )
        variants++
      }
    }
    for (const asset of data.assets) assert(existsSync('web/public' + asset), asset)
  }
  write(
    'subpaths.ts',
    Object.entries(publicExports)
      .map(([slug, names]) => 'export { ' + names.join(', ') + " } from 'f1glass-ui/" + slug + "'")
      .join('\n'),
  )
  write(
    'portable.tsx',
    [
      "import { Button } from './src/components/ui/button'",
      "import { Dialog, DialogTitle, DialogTrigger, DialogContent } from './src/components/ui/dialog'",
      "import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs'",
      'export function Portable() { return <Dialog><DialogTrigger asChild><Button>Open</Button></DialogTrigger>',
      "<DialogContent><DialogTitle>Workspace</DialogTitle><Tabs defaultValue='a'>",
      "<TabsList aria-label='Settings'><TabsTrigger value='a'>General</TabsTrigger></TabsList>",
      "<TabsContent value='a'>Section</TabsContent></Tabs></DialogContent></Dialog> }",
    ].join('\n'),
  )
  write(
    'headless.tsx',
    [
      "import { Button, Switch, Input, useAgentChat } from 'f1glass-ui/headless'",
      'export function Bare() { const { send } = useAgentChat((text) => text)',
      "return <><Input aria-label='Title'/><Switch aria-label='Auto'/><Button onClick={() => send('hello')}>Send</Button></> }",
    ].join('\n'),
  )
  for (const lang of ['en', 'zh']) {
    const starter = 'f1glass-starter-' + lang
    const files = unzipSync(readFileSync('web/public/downloads/' + starter + '.zip'))
    for (const file of [
      'src/App.tsx',
      'examples/Palette.tsx',
      'examples/Headless.tsx',
      'examples/AgentChat.tsx',
      'examples/Review.tsx',
    ]) {
      write(starter + '-' + file.split('/')[1], Buffer.from(files[starter + '/' + file]))
    }
  }
  for (const name of ['f1glass-ui', 'f1glass-agent']) {
    for (const path of ['SKILL.md', 'references/zh-CN.md']) {
      const doc = readFileSync('skills/' + name + '/' + path, 'utf8')
      const code = doc.split('```tsx')[1].split('```')[0]
      write(name + '-' + (path === 'SKILL.md' ? 'en' : 'zh') + '-skill.tsx', code)
    }
  }
  for (const name of ['README.md', 'README.zh-CN.md']) {
    const doc = readFileSync(name, 'utf8')
    const snippets = doc.split('```tsx').slice(1)
    snippets.forEach((s, i) => write(name + '-' + i + '.tsx', s.split('```')[0]))
  }
  write(
    'tsconfig.json',
    JSON.stringify({
      compilerOptions: {
        strict: true,
        moduleResolution: 'Bundler',
        module: 'esnext',
        target: 'es2022',
        jsx: 'react-jsx',
        skipLibCheck: false,
        noUncheckedSideEffectImports: true,
        noUnusedLocals: true,
        noEmit: true,
      },
    }),
  )
  const tsc = resolve('node_modules/typescript/bin/tsc')
  run(process.execPath, [tsc, '-p', 'tsconfig.json'])
  write(
    'tsconfig.node.json',
    JSON.stringify({
      extends: './tsconfig.json',
      compilerOptions: { module: 'NodeNext', moduleResolution: 'NodeNext' },
      include: ['subpaths.ts', 'headless.tsx', 'tokens.ts'],
    }),
  )
  run(process.execPath, [tsc, '-p', 'tsconfig.node.json'])
  // Some App Router projects compile copied TSX without strictNullChecks.
  // Their union narrowing differs from the strict library build.
  write(
    'tsconfig.copied.json',
    JSON.stringify({
      extends: './tsconfig.json',
      compilerOptions: {
        strict: false,
        isolatedModules: true,
        target: 'ES2017',
        lib: ['dom', 'dom.iterable', 'esnext'],
      },
      include: ['ui', 'portable.tsx'],
    }),
  )
  run(process.execPath, [tsc, '-p', 'tsconfig.copied.json'])
  write('index.html', '<div id="root"></div><script type="module" src="./main.tsx"></script>')
  write(
    'main.tsx',
    `import 'f1glass-ui/fonts.css'
import {createRoot} from 'react-dom/client'
import {F1Provider} from 'f1glass-ui'
import Button from './Button-en'
import AgentChat from './AgentChat-zh'
import Palette from './f1glass-starter-zh-App'
import {Portable} from './portable'
createRoot(document.getElementById('root')!).render(<F1Provider><Button/><AgentChat/><Palette/><Portable/></F1Provider>)`,
  )
  await build({ configFile: false, root: folder, logLevel: 'error', build: { outDir: 'site' } })
  const bare = await build({
    configFile: false,
    root: folder,
    logLevel: 'error',
    build: { write: false, lib: { entry: join(folder, 'headless.tsx'), formats: ['es'] } },
  })
  for (const chunk of [bare].flat().flatMap((bundle) => bundle.output)) {
    assert.equal(chunk.type, 'chunk', 'Unexpected asset in the headless bundle')
    for (const id of Object.keys(chunk.modules))
      assert(!/f1glass-ui\/dist\/(?:ui\/|optics\/|liquid\.|icons\.|.*\.css)/.test(id), id)
  }
  run(process.execPath, [
    '--input-type=module',
    '-e',
    `import * as UI from 'f1glass-ui'
import {AgentChat} from 'f1glass-ui/agent'
import assert from 'node:assert/strict'
assert.equal(AgentChat, UI.AgentChat)
for (const [slug, names] of Object.entries(` +
      JSON.stringify(publicExports) +
      `)) {
  const family = await import('f1glass-ui/' + slug)
  for (const name of names) {
    assert(family[name], name)
    assert.equal(family[name], UI[name], name)
  }
}`,
  ])
  const bin = join(folder, 'node_modules/.bin/f1glass-skills')
  run(bin, ['add', 'all'])
  for (const skill of ['f1glass-ui', 'f1glass-agent']) {
    assert.equal(readFileSync(join(folder, '.agents/skills', skill, 'LICENSE'), 'utf8'), license)
    for (const file of ['SKILL.md', 'agents/openai.yaml', 'references/zh-CN.md']) {
      const source = join('skills', skill, file)
      assert.deepEqual(readFileSync(join(folder, '.agents', source)), readFileSync(source), source)
    }
  }
  write('.agents/skills/f1glass-ui/SKILL.md', 'local edits')
  run(bin, ['add', 'all'])
  assert.equal(readFileSync(join(folder, '.agents/skills/f1glass-ui/SKILL.md'), 'utf8'), 'local edits')
  console.log(
    'React',
    deps.react,
    examples,
    'examples,',
    variants,
    'material variants,',
    shapeVariants,
    'additional shape variants,',
    instant,
    'examples without motion, both starters and four localized skill snippets compile.',
    entries.length,
    'component subpaths and editable sources, headless bundle and both CLIs verified.',
  )
} finally {
  rmSync(folder, { recursive: true, force: true })
}
