import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'

// The local server adds the key to API requests, so it is never sent to the browser.
// It is read from .env in this folder, or in the folder above when both projects sit together.
const readKey = (folder) => loadEnv('', fileURLToPath(new URL(folder, import.meta.url)), 'CAID_').CAID_API_KEY
const apiKey = readKey('.') || readKey('..')

export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        headers: apiKey ? { 'X-API-Key': apiKey } : {},
      },
    },
  },
})
