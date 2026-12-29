import { resolve } from 'node:path'
import { build } from 'vite'
import { WorkerConfigSchema } from '@cloudflare/config'
import {
  cleanBuildOutputDir,
  getWorkerBundleDir,
  writeAssets,
  writeRootConfig,
  writeWorkerConfig,
} from '@cloudflare/build-output-utils'
import configuration from '../cloudflare.config'
import { routes } from '../web/catalog'

// Package the verified static tree alongside the server module. Never ship the
// Worker or its bindings in the public site directory or the npm distribution.
const root = process.cwd()
const config = WorkerConfigSchema.parse(configuration.worker)
const mainModule = 'index.js'
await cleanBuildOutputDir(root)
await build({
  configFile: false,
  publicDir: false,
  define: { __SITE_PAGES__: JSON.stringify(routes.flatMap((route) => [route, '/zh' + route])) },
  build: {
    outDir: getWorkerBundleDir(root),
    target: 'es2022',
    lib: { entry: configuration.worker.entrypoint, formats: ['es'], fileName: () => mainModule },
  },
})
await writeAssets({ root, sourceDirectory: resolve('site'), filter: (path) => !path.startsWith('.') })
await writeWorkerConfig({
  root,
  config,
  manifest: { type: 'complete', mainModule, modules: { [mainModule]: { type: 'esm' } } },
})
await writeRootConfig({ root, buildContext: { isPreview: false, mode: undefined } })
