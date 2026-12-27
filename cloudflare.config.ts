import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'f1glass-ui',
    compatibilityDate: '2026-12-26',
    workersDev: true,
    previewUrls: false,
    assets: {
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
