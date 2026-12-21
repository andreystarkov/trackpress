import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src/renderer', import.meta.url)),
      '@contracts': fileURLToPath(new URL('./src/contracts/index.ts', import.meta.url)),
      feature: fileURLToPath(new URL('./src/renderer/features', import.meta.url)),
    },
  },
  test: { include: ['src/**/*.test.ts'], testTimeout: 30000 },
})
