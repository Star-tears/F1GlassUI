import { bindings, defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'f1glass-ui',
    compatibilityDate: '2026-12-26',
    workersDev: true,
    previewUrls: false,
    entrypoint: './worker/index.ts',
    env: {
      ASSETS: bindings.assets(),
      EVENTS: bindings.analyticsEngineDataset({ name: 'f1glass_site_events' }),
      EVENT_LIMIT: bindings.rateLimit({ namespace: '126291', simple: { limit: 120, period: 60 } }),
    },
    assets: {
      runWorkerFirst: ['/api/site-events'],
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page',
    },
    observability: {
      enabled: true,
      redactQueryString: true,
      traces: { enabled: true },
    },
  },
})
