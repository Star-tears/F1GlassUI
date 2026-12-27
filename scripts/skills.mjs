#!/usr/bin/env node
import { cp, mkdir, readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const available = ['f1glass-ui', 'f1glass-agent']
const [operation, choice, ...extra] = process.argv.slice(2)
const help = 'f1glass-skills list\nf1glass-skills add <f1glass-ui|f1glass-agent|all> [--dir path]'
async function install() {
  if (!operation || operation === '--help') {
    console.log(help)
    return
  }
  if (operation === 'list') {
    console.log(available.join('\n'))
    return
  }
  const wanted = choice === 'all' ? available : available.filter((x) => x === choice)
  if (
    operation !== 'add' ||
    !wanted.length ||
    (extra.length && (extra.length !== 2 || extra[0] !== '--dir' || !extra[1]))
  )
    throw new Error(help)
  const target = resolve(extra[1] ?? '.agents/skills')
  await mkdir(target, { recursive: true })
  for (const name of wanted) {
    const dest = resolve(target, name)
    try {
      await mkdir(dest)
    } catch (e) {
      if (e.code !== 'EEXIST') throw e
      console.log('Kept existing ' + dest)
      continue
    }
    // mkdir reserves the skill directory. Copy each new entry so cp never
    // sees the reserved directory as an existing destination.
    const source = fileURLToPath(new URL('../skills/' + name, import.meta.url))
    for (const entry of await readdir(source)) {
      await cp(join(source, entry), join(dest, entry), {
        recursive: true,
        force: false,
        errorOnExist: true,
      })
    }
    await cp(new URL('../LICENSE', import.meta.url), join(dest, 'LICENSE'), {
      force: false,
      errorOnExist: true,
    })
    console.log('Added ' + dest)
  }
}
install().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
