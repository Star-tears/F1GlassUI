import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import pkg from '../package.json'

/** Include the original licenses of dependencies used by the static client. */
export function notices() {
  const seen = new Set<string>()
  const licenses = new Map<string, string[]>()
  function visit(name: string) {
    if (seen.has(name)) return
    seen.add(name)
    const folder = join('node_modules', name)
    const metadata = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))
    const paths = readdirSync(folder).filter((f) => /^(licen[cs]e|copying|notice)(\.[a-z]+)?$/i.test(f))
    if (!paths.length) throw new Error('No license found in ' + name)
    const content = paths.map((path) => readFileSync(join(folder, path), 'utf8').trim()).join('\n\n')
    const modules = licenses.get(content) ?? []
    modules.push(name + '@' + metadata.version)
    licenses.set(content, modules)
    for (const dep of Object.keys(metadata.dependencies ?? {})) visit(dep)
  }
  for (const name of [
    ...Object.keys(pkg.dependencies),
    'react',
    'react-dom',
    '@fontsource/chakra-petch',
    '@fontsource-variable/geist',
    'prism-react-renderer',
  ])
    visit(name)
  return (
    [
      'F1GlassUI • Third-party notices',
      'Liquid Glass controls — https://github.com/bilalgursen/liquid-glass\n\n' +
        readFileSync('licenses/liquid-glass.txt', 'utf8'),
      ...[...licenses].map(([content, modules]) => modules.sort().join('\n') + '\n\n' + content),
    ].join('\n\n------------------------------\n\n') + '\n'
  )
}
