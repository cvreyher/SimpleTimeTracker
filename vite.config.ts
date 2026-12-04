import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const host = process.env.TAURI_DEV_HOST

/** Records which npm packages end up in the bundle, for scripts/generate-licenses.mjs. */
function collectModules(): Plugin {
  return {
    name: 'collect-modules',
    apply: 'build',
    generateBundle() {
      const files = [...this.getModuleIds()]
        .map((id) => id.replace(/^\0/, '').split('?')[0])
        .filter((id) => id.includes('/node_modules/'))
      const dir = path.resolve(__dirname, 'node_modules/.cache/licenses')
      mkdirSync(dir, { recursive: true })
      writeFileSync(path.join(dir, 'frontend.json'), JSON.stringify(files, null, 2))
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), collectModules()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host ? { protocol: 'ws', host, port: 1421 } : undefined,
    watch: { ignored: ['**/src-tauri/**', '**/server/**'] },
  },
})
