import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as Icons from '../src/icons'
import { iconNames } from '../web/icon-list'
import { notices } from './notices'
import { starters } from './starter'
import { writeRegistry } from './component-sources'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { zipSync, type Zippable } from 'fflate'
import { format } from 'prettier'
import ts from 'typescript'
import { catalog, version, archive } from '../web/catalog'
import type { ExampleRecord, PropInfo } from '../web/registry'

const pub = 'web/public'
const registry = join(pub, 'registry'),
  downloads = join(pub, 'downloads')
for (const dir of [registry, downloads]) {
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
}
if (!existsSync('dist/index.js')) throw new Error('Run npm run build:lib first')
execFileSync('npm', ['pack', '--ignore-scripts', '--silent', '--pack-destination', downloads], {
  stdio: 'inherit',
})
starters(downloads)
writeRegistry(pub)
const license = readFileSync('LICENSE')
const legal = join(pub, 'licenses')
mkdirSync(legal, { recursive: true })
writeFileSync(join(legal, 'MIT.txt'), license)
for (const file of ['brand.txt', 'brand.zh-CN.txt'])
  writeFileSync(join(legal, file), readFileSync(join('licenses', file)))
for (const file of ['palette.css', 'session.css'])
  writeFileSync(join(downloads, file), readFileSync('web/' + file))
// Plain-text viewers may guess a legacy encoding when static hosts omit the charset.
writeFileSync(join(pub, 'notices.txt'), '\uFEFF' + notices(), 'utf8')
const symbols: Zippable = { LICENSE: license }
for (const name of iconNames) {
  const svg = renderToStaticMarkup(createElement(Icons[name], { size: 24 })).replace(
    / data-f1-icon="[^"]*"/,
    '',
  )
  symbols[name + '.svg'] = Buffer.from(svg)
}
writeFileSync(join(downloads, 'f1glass-icons.zip'), zipSync(symbols))
const zip: Zippable = {}
for (const name of ['f1glass-ui', 'f1glass-agent']) {
  const files: Zippable = { [name + '/LICENSE']: license }
  zip[name + '/LICENSE'] = license
  for (const path of ['SKILL.md', 'agents/openai.yaml', 'references/zh-CN.md']) {
    files[name + '/' + path] = readFileSync('skills/' + name + '/' + path)
    zip[name + '/' + path] = files[name + '/' + path]
  }
  writeFileSync(join(downloads, name + '-skill.zip'), zipSync(files))
}
writeFileSync(join(downloads, 'skills.zip'), zipSync(zip))
writeFileSync(
  join(downloads, 'scenes.zip'),
  zipSync({
    LICENSE: license,
    ...Object.fromEntries(
      ['mist', 'ember', 'ocean'].map((scene) => {
        const file = 'images/' + scene + '.svg'
        return [file, readFileSync(join(pub, file))]
      }),
    ),
  }),
)

const program = ts.createProgram(['src/index.ts', 'web/demos/basic.tsx', 'web/demos/agent.tsx'], {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  skipLibCheck: true,
})
const checker = program.getTypeChecker()
const main = program.getSourceFile('src/index.ts')!
const exported = checker.getExportsOfModule(checker.getSymbolAtLocation(main)!)

// Make named prop types inspectable without requiring the source checkout.
// Resolve only the library's own public declarations and include nested types.
const publicTypes = new Map<string, string>()
for (const symbol of exported) {
  const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
  const declaration = target.declarations?.find(
    (d) => ts.isTypeAliasDeclaration(d) || ts.isInterfaceDeclaration(d),
  )
  if (declaration && !declaration.getSourceFile().isDeclarationFile) {
    publicTypes.set(symbol.name, declaration.getText(declaration.getSourceFile()))
  }
}
function typeDefinitions(props: PropInfo[]) {
  const definitions: Record<string, string> = {}
  function visit(text: string) {
    for (const name of text.match(/\b[A-Z][a-zA-Z0-9_]*/g) ?? []) {
      const definition = publicTypes.get(name)
      if (!definition || Object.hasOwn(definitions, name)) continue
      definitions[name] = definition
      visit(definition)
    }
  }
  props.forEach((p) => visit(p.type))
  return definitions
}

function getProps(key: string, part = false): PropInfo[] {
  const exp = exported.find((s) => s.getName() === key)
  if (!exp) throw new Error('Missing export ' + key)
  const type = checker.getTypeOfSymbolAtLocation(exp, main)
  const signature = type.getCallSignatures()[0]
  const param = signature?.getParameters()[0]
  if (!param) throw new Error('Missing props ' + key)
  const props = checker.getTypeOfSymbolAtLocation(param, main)
  const include = ['className', 'asChild']
  if (part) {
    if (key.startsWith('DropdownMenu') && key.endsWith('Item')) include.push('onSelect')
    if (key === 'DropdownMenuRadioGroup') include.push('defaultValue')
    if (key.endsWith('Trigger') || key.endsWith('Close')) include.push('onClick')
    if (key.endsWith('Link') || key === 'PaginationNext' || key === 'PaginationPrevious')
      include.push('href', 'target')
    include.push(
      'children',
      'value',
      'checked',
      'disabled',
      'aria-label',
      'placeholder',
      'onCheckedChange',
      'onValueChange',
      'align',
      'side',
      'sideOffset',
      'forceMount',
      'container',
      'onEscapeKeyDown',
      'onOpenAutoFocus',
      'onCloseAutoFocus',
      'onInteractOutside',
      'loop',
      'textValue',
      'altText',
      'delayDuration',
      'htmlFor',
      'alt',
      'src',
      'delayMs',
      'onLoadingStatusChange',
    )
  }
  if (['Tabs', 'Accordion', 'RadioGroup', 'Select'].includes(key))
    include.push('value', 'defaultValue', 'onValueChange', 'children', 'orientation', 'disabled', 'dir')
  if (key === 'Tabs') include.push('activationMode')
  if (key === 'Accordion') include.push('type', 'collapsible')
  if (key === 'Select')
    include.push('name', 'required', 'open', 'defaultOpen', 'onOpenChange', 'autoComplete')
  if (key === 'Toast') include.push('children', 'duration', 'open', 'defaultOpen', 'onOpenChange')
  const fields = [
    'Input',
    'SearchInput',
    'PasswordInput',
    'NumberInput',
    'TimePicker',
    'DatePicker',
    'ColorPicker',
    'Textarea',
  ]
  if (fields.includes(key))
    include.push(
      'name',
      'value',
      'defaultValue',
      'onChange',
      'required',
      'disabled',
      'placeholder',
      'autoComplete',
      'maxLength',
    )
  if (['DatePicker', 'TimePicker', 'NumberInput'].includes(key)) include.push('min', 'max', 'step')
  if (['Button', 'IconButton', 'Toggle', 'CopyButton'].includes(key))
    include.push('type', 'disabled', 'onClick')
  if (['Input', 'Textarea'].includes(key)) include.push('type', 'rows')
  if (key === 'Link') include.push('href', 'target')
  if (
    [
      'Button',
      'IconButton',
      'Link',
      'Kbd',
      'ButtonGroup',
      'Panel',
      'Card',
      'Divider',
      'Badge',
      'Spinner',
      'Conversation',
      'Message',
      'StreamingText',
      'Toggle',
      'Preference',
      'Avatar',
      'Breadcrumbs',
      'Timeline',
      'Table',
      'Pagination',
      'Progress',
      'EmptyState',
      'CheckboxGroup',
      'AgentChat',
      'Alert',
    ].includes(key)
  )
    include.push('children')
  if (['Switch', 'Checkbox'].includes(key))
    include.push('name', 'value', 'checked', 'defaultChecked', 'required', 'disabled', 'aria-label')
  if (key === 'FileUpload') include.push('name', 'accept', 'multiple', 'disabled')
  if (key === 'OTPInput') include.push('name', 'disabled', 'required')
  if (key === 'Slider') include.push('name', 'step', 'disabled')
  if (key === 'Image') include.push('alt', 'width', 'height', 'loading', 'src')
  if (key === 'Form' || key === 'ScrollShadow') include.push('children')
  if (key === 'Skeleton') include.push('height', 'width')
  const results: PropInfo[] = []
  // A composed root and its preset can accept different sets of props.
  // getProperties() on the union alone returns only shared keys.
  const branches = props.isUnion() ? props.types : [props]
  const names = new Set(branches.flatMap((branch) => branch.getProperties().map((p) => p.name)))
  for (const name of names) {
    const symbols = branches.map((branch) => branch.getProperty(name)).filter((p): p is ts.Symbol => !!p)
    const declared = symbols.some((p) =>
      p.declarations?.some((d) => !d.getSourceFile().isDeclarationFile),
    )
    if ((!declared && !include.includes(name)) || name === 'ref' || name === 'key') continue
    const types = symbols.map((p) =>
      checker
        .typeToString(
          checker.getTypeOfSymbolAtLocation(p, main),
          main,
          ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
        )
        .replace(/ \| undefined$/, '')
        .replace(/import\("[^"]+"\)\./g, '')
        .replace(/React\./g, '')
        .replace(/^Direction$/, '"ltr" | "rtl"')
        .replace(/^Orientation$/, '"horizontal" | "vertical"')
        .replace(/^ReactElement<unknown, string \| JSXElementConstructor<any>>$/, 'ReactElement'),
    )
    const text = [...new Set(types.filter((type) => type !== 'undefined' && type !== 'never'))].join(
      ' | ',
    )
    if (!text) continue
    const required =
      symbols.length === branches.length && symbols.every((p) => !(p.flags & ts.SymbolFlags.Optional))
    results.push({ name, type: text, required })
  }
  return results.sort(
    (a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name, 'en'),
  )
}

function componentParts(slug: string, name: string) {
  const file = program.getSourceFile('src/ui/' + slug + '.tsx')!
  const symbols = checker.getExportsOfModule(checker.getSymbolAtLocation(file)!)
  return symbols
    .filter(
      (symbol) =>
        symbol.name !== name &&
        /^[A-Z]/.test(symbol.name) &&
        checker.getTypeOfSymbolAtLocation(symbol, main).getCallSignatures().length > 0,
    )
    .map((symbol) => ({ name: symbol.name, props: getProps(symbol.name, true) }))
}

async function standalone(module: ts.SourceFile, name: string, lang: 'zh' | 'en') {
  // A demo can be re-exported from a small entry point used by the homepage.
  const symbol = checker
    .getExportsOfModule(checker.getSymbolAtLocation(module)!)
    .find((item) => item.name === name + 'Demo')
  const target =
    symbol && (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol)
  const component = target?.valueDeclaration
  if (!component || !ts.isFunctionDeclaration(component) || !component.body)
    throw new Error('No demo for ' + name)
  const source = component.getSourceFile()
  const body = component.body
  const ids = new Set<string>()
  const patches: { from: number; to: number; value: string }[] = []
  function patch(node: ts.Node, value: string) {
    patches.push({ from: node.getStart(source), to: node.getEnd(), value })
  }
  function visit(node: ts.Node) {
    // Bake the initial playground settings into the standalone example.
    if (ts.isJsxExpression(node) && node.expression?.getText(source) === 'shape') {
      patch(node, '"rect"')
      return
    }
    if (ts.isJsxExpression(node) && node.expression?.getText(source) === 'animated') {
      patch(node, '{true}')
      return
    }
    if (
      ts.isVariableStatement(node) &&
      node.declarationList.declarations.length === 1 &&
      node.declarationList.declarations.every(
        (d) =>
          d.name.getText(source) === 't' &&
          d.initializer &&
          ts.isCallExpression(d.initializer) &&
          d.initializer.expression.getText(source) === 'useText',
      )
    ) {
      patch(node, '')
      return
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 't') {
      const argument = node.arguments[lang === 'zh' ? 0 : 1]
      if (!argument || !ts.isStringLiteral(argument))
        throw new Error('Use two literal translations in ' + name)
      patch(node, argument.getText(source))
      return
    }
    if (ts.isIdentifier(node)) ids.add(node.text)
    ts.forEachChild(node, visit)
  }
  visit(body)
  let text = body.getText(source)
  const offset = body.getStart(source)
  for (const { from, to, value } of patches.reverse())
    text = text.slice(0, from - offset) + value + text.slice(to - offset)
  const headers = ["'use client'", "import 'f1glass-ui/styles.css'"]
  for (const declaration of source.statements.filter(ts.isImportDeclaration)) {
    const bindings = declaration.importClause?.namedBindings
    if (!bindings || !ts.isNamedImports(bindings)) continue
    const used = bindings.elements.filter((e) => ids.has(e.name.text)).map((i) => i.getText(source))
    if (
      used.length &&
      ts.isStringLiteral(declaration.moduleSpecifier) &&
      declaration.moduleSpecifier.text.startsWith('.')
    )
      throw new Error(name + ' includes a private site import')
    if (used.length)
      headers.push(
        'import { ' + used.join(', ') + ' } from ' + declaration.moduleSpecifier.getText(source),
      )
  }
  const code = headers.join('\n') + '\n\nexport default function ' + name + 'Example() ' + text
  return (
    await format(code, { parser: 'typescript', semi: false, singleQuote: true, printWidth: 82 })
  ).trim()
}

const entries: ExampleRecord[] = []
for (const item of catalog) {
  const source = program.getSourceFile(item.agent ? 'web/demos/agent.tsx' : 'web/demos/basic.tsx')!
  const code = {
    zh: await standalone(source, item.key, 'zh'),
    en: await standalone(source, item.key, 'en'),
  }
  const assets = Array.from(new Set(code.en.match(/\/images\/[a-z-]+\.svg/g) ?? []))
  const props = getProps(item.key)
  const parts = componentParts(item.slug, item.key)
  const record: ExampleRecord = {
    ...item,
    module: item.agent ? 'f1glass-ui/agent' : 'f1glass-ui',
    code,
    props,
    parts,
    definitions: typeDefinitions([...props, ...parts.flatMap((part) => part.props)]),
    assets,
  }
  entries.push(record)
  writeFileSync(join(registry, item.slug + '.json'), JSON.stringify(record, null, 2) + '\n')
}
const index = entries.map(({ key, name, path, group, slug, module, description }) => ({
  key,
  name,
  path,
  group,
  module,
  source: '/r/' + slug + '.json',
  description,
  example: '/registry/' + slug + '.json',
}))
writeFileSync(
  join(registry, 'index.json'),
  JSON.stringify(
    { version, package: 'f1glass-ui', stylesheet: 'f1glass-ui/styles.css', components: index },
    null,
    2,
  ) + '\n',
)
const introduction = `# F1GlassUI ${version}

> React 18.3 / 19 UI library with liquid glass controls, SVG icons and agent interactions. Import f1glass-ui/styles.css once for the glass skin. For localized strings, wrap in F1Provider with locale="zh" or "en".

- [MIT license](/licenses/MIT.txt) for the code, docs, examples, icons and skills. [Brand assets](/licenses/brand.txt) are reserved. [Third-party notices](/notices.txt).
- [Installation](/docs/installation/): npm install f1glass-ui or npm install ./${archive}
- [Composition](/docs/installation/#compose): import individual parts, copy editable TSX with npx f1glass-ui add dialog, or build from f1glass-ui/headless without the glass styles.
- [shadcn registry](/r/registry.json)
- [Design](/docs/design/): surfaces, cuts, color, motion
- [Icons](/icons/): import named SVGs from f1glass-ui/icons.
- [Skills](/skills/): project-local Codex skills
- [Chat transport](/docs/agent/): streaming, cancellation and decisions
- [Machine-readable registry](/registry/index.json)
- [All examples](/llms-full.txt)
`
writeFileSync(
  join(pub, 'llms.txt'),
  introduction +
    '\n## Components\n\n' +
    index.map((i) => '- [' + i.key + '](' + i.path + '): ' + i.description.en).join('\n') +
    '\n',
)
writeFileSync(
  join(pub, 'llms-full.txt'),
  introduction +
    '\n' +
    entries
      .map(
        (e) =>
          '## ' +
          e.key +
          ' · ' +
          e.name +
          '\n\n' +
          e.description.en +
          '\n\n' +
          e.description.zh +
          '\n\n' +
          'Source: npx f1glass-ui add ' +
          e.slug +
          ' · /r/' +
          e.slug +
          '.json\n\n' +
          (e.parts?.length ? 'Parts: ' + e.parts.map((part) => part.name).join(', ') + '\n\n' : '') +
          e.props.map((p) => '- ' + p.name + (p.required ? '' : '?') + ' — ' + p.type).join('\n') +
          '\n\n```tsx\n' +
          e.code.en +
          '\n```\n' +
          (Object.keys(e.definitions).length
            ? '\n```ts\n' + Object.values(e.definitions).join('\n\n') + '\n```\n'
            : ''),
      )
      .join('\n'),
)
console.log('Generated', entries.length, 'bilingual examples, API references and portable archives.')
