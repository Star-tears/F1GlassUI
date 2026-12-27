import react from '@vitejs/plugin-react'
import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import { fileURLToPath } from 'node:url'

const source = (path: string) => fileURLToPath(new URL('./src/' + path, import.meta.url))

// Match the static host's _redirects when opening old bookmarks in Vite.
function redirectEnglish({ middlewares }: ViteDevServer | PreviewServer) {
  middlewares.use((req, res, next) => {
    const url = req.url ?? ''
    if (!/^\/en(?:[/?]|$)/.test(url)) return next()
    const destination = '/' + url.slice(3).replace(/^[/\\]+/, '')
    res.writeHead(301, { Location: destination })
    res.end()
  })
}

export default defineConfig({
  root: 'web',
  plugins: [
    react(),
    {
      name: 'legacy-english-links',
      configureServer: redirectEnglish,
      configurePreviewServer: redirectEnglish,
    },
  ],
  resolve: {
    alias: [
      { find: 'f1glass-ui/fonts.css', replacement: source('../dist/fonts.css') },
      { find: 'f1glass-ui/headless', replacement: source('headless.ts') },
      { find: 'f1glass-ui/runtime', replacement: source('runtime.ts') },
      { find: 'f1glass-ui/icons', replacement: source('icons.tsx') },
      { find: /^f1glass-ui$/, replacement: source('index.ts') },
      { find: 'f1glass-ui/agent', replacement: source('agent.ts') },
      { find: 'f1glass-ui/styles.css', replacement: source('styles.css') },
      { find: 'f1glass-ui/tokens.css', replacement: source('tokens.css') },
      { find: /^f1glass-ui\/([a-z0-9-]+)$/, replacement: source('ui/$1.tsx') },
    ],
  },
  build: { outDir: '../site', emptyOutDir: true, manifest: true },
})
