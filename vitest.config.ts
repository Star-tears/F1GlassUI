import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^f1glass-ui\/(?!agent$|icons$|headless$|runtime$)([a-z0-9-]+)$/,
        replacement: fileURLToPath(new URL('./src/ui/$1.tsx', import.meta.url)),
      },
      { find: 'f1glass-ui', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
    ],
  },
  test: { environment: 'jsdom', setupFiles: ['./tests/setup.ts'], restoreMocks: true },
})
