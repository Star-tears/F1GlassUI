import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { buildSources } from './component-sources'

// A renamed module must never survive into the next npm archive.
rmSync('dist', { recursive: true, force: true })
execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.lib.json'], {
  stdio: 'inherit',
})
execFileSync(process.execPath, ['scripts/styles.mjs'], { stdio: 'inherit' })
buildSources()
