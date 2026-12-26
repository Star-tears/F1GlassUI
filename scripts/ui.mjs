#!/usr/bin/env node
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const help = `f1glass-ui list
f1glass-ui add <component...> [--dir path] [--dry-run]
f1glass-ui add --all [--dir path] [--dry-run]

Install f1glass-ui in your React project first. The CLI copies editable TSX and
its local dependencies to src/components/ui (or components/ui without src).
Existing files are kept. Import f1glass-ui/styles.css once for the glass skin.`

async function main() {
  const {
    positionals: [command, ...names],
    values,
  } = parseArgs({
    allowPositionals: true,
    options: {
      all: { type: 'boolean' },
      dir: { type: 'string', short: 'd' },
      'dry-run': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  })
  const { version, components, sources } = JSON.parse(
    await readFile(new URL('../dist/registry.json', import.meta.url), 'utf8'),
  )
  if (values.version) return console.log(version)
  if (!command || values.help) return console.log(help)
  const available = Object.keys(components).sort()
  if (command === 'list' && !names.length) return console.log(available.join('\n'))
  if (command !== 'add' || (values.all ? names.length : !names.length) || values.dir === '')
    throw new Error(help)

  // Validate every name before touching the project. Never turn user input into a filename.
  const files = new Set()
  for (const name of values.all ? available : names) {
    if (!Object.hasOwn(components, name))
      throw new Error('Unknown component "' + name + '". Run f1glass-ui list.')
    for (const file of components[name]) {
      if (!/^_?[a-z0-9-]+$/.test(file) || !Object.hasOwn(sources, file))
        throw new Error('Invalid registry entry')
      files.add(file)
    }
  }
  const directory = resolve(values.dir ?? (existsSync('src') ? 'src/components/ui' : 'components/ui'))
  if (!values['dry-run']) await mkdir(directory, { recursive: true })
  for (const name of files) {
    const file = join(directory, name + '.tsx')
    const label = relative(process.cwd(), file)
    if (values['dry-run']) {
      console.log((existsSync(file) ? 'Would keep ' : 'Would add ') + label)
      continue
    }
    try {
      await writeFile(file, sources[name].content, { flag: 'wx' })
      console.log('Added ' + label)
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
      console.log('Kept existing ' + label)
    }
  }
  console.log('Shared primitives and icons require f1glass-ui@' + version + '.')
  console.log("For the glass skin, import 'f1glass-ui/styles.css' once in your app.")
}
main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
