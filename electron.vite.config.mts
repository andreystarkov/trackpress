import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'

const alias = {
  '@': fileURLToPath(new URL('./src/renderer', import.meta.url)),
  '@contracts': fileURLToPath(new URL('./src/contracts/index.ts', import.meta.url)),
}

export default defineConfig({
  main: { resolve: { alias } },
  preload: { resolve: { alias } },
  renderer: { resolve: { alias }, plugins: [react()] },
})
