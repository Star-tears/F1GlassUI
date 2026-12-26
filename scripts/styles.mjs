import { copyFile, readdir, writeFile, mkdir } from 'node:fs/promises'
for (const name of await readdir('src')) {
  if (name.endsWith('.css')) await copyFile('src/' + name, 'dist/' + name)
}
// Plain TypeScript apps may not include a bundler's ambient stylesheet declarations.
for (const name of ['styles', 'tokens', 'fonts']) {
  await writeFile('dist/' + name + '.css.d.ts', 'export {}\n')
}

await mkdir('dist/fonts', { recursive: true })
const fonts = [
  ['@fontsource-variable/geist', 'geist-latin-wght-normal', 'Geist Variable', '100 900', 'normal'],
  ['@fontsource-variable/geist', 'geist-latin-wght-italic', 'Geist Variable', '100 900', 'italic'],
  ['@fontsource/chakra-petch', 'chakra-petch-latin-700-italic', 'Chakra Petch', '700', 'italic'],
]
let sheet = ''
for (const [module, file, family, weight, style] of fonts) {
  const dir = 'node_modules/' + module
  await copyFile(dir + '/files/' + file + '.woff2', 'dist/fonts/' + file + '.woff2')
  await copyFile(dir + '/LICENSE', 'dist/fonts/' + file + '.LICENSE.txt')
  sheet += `@font-face {
  font-family: '${family}';
  font-weight: ${weight};
  font-style: ${style};
  font-display: swap;
  src: url('./fonts/${file}.woff2') format('woff2');
}\n`
}
await writeFile('dist/fonts.css', sheet)
