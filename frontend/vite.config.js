import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5180, // Ventasha's own port, listed in SANCTUM_STATEFUL_DOMAINS (backend/.env)
    strictPort: true,
    // Trying the phone scanner (its camera needs https): `npm run dev:tunnel`, then
    // `cloudflared tunnel --url http://localhost:5180`. No live reload there: its lost socket would keep reloading the page.
    allowedHosts: ['.trycloudflare.com'],
    hmr: mode === 'tunnel' ? false : undefined,
    // Dev only: forward API calls to Laravel so the browser sees one origin (no CORS setup needed).
    proxy: {
      '/api': 'http://127.0.0.1:8010',
      '/sanctum': 'http://127.0.0.1:8010',
    },
  },
}))
