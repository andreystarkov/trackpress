import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'

const alias = {
  '@': fileURLToPath(new URL('./src/renderer', import.meta.url)),
  '@contracts': fileURLToPath(new URL('./src/contracts/index.ts', import.meta.url)),
  feature: fileURLToPath(new URL('./src/renderer/features', import.meta.url)),
}

export default defineConfig({
  main: {
    resolve: { alias },
    build: { rollupOptions: { input: { index: 'src/main/bootstrap.ts' } } },
  },
  preload: {
    resolve: { alias },
    build: { rollupOptions: { input: { index: 'src/preload/bridge.ts' } } },
  },
  renderer: { resolve: { alias }, plugins: [react()] },
})
