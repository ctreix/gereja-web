import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      // Dev-only: deep-link SPA admin. Saat user buka /admin.html/login atau
      // /admin.html/admin/dashboard langsung (bukan navigasi client-side),
      // Vite harus menyajikan admin.html — bukan index.html publik.
      name: 'admin-spa-rewrite',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          // Boundary: tepat /admin.html atau /admin.html/<path> (hindari /admin.htmlX)
          if (req.url && (req.url === '/admin.html' || req.url.startsWith('/admin.html/'))) {
            req.url = '/admin.html'
          }
          next()
        })
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url && (req.url === '/admin.html' || req.url.startsWith('/admin.html/'))) {
            req.url = '/admin.html'
          }
          next()
        })
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      // ─── Dua SPA terpisah dalam satu repo ─────────────────────────────
      // - index.html → web publik (App.tsx, domain.com)
      // - admin.html → panel admin (AdminApp.tsx, admin.domain.com)
      // Sama-sama diproduksi oleh `npm run build`; di-deploy ke domain
      // masing-masing.
      input: {
        index: path.resolve(__dirname, 'index.html'),
        admin: path.resolve(__dirname, 'admin.html'),
      },
      output: {
        manualChunks(id) {
          // React ecosystem — split into its own chunk
          if (id.includes('node_modules/react') ||
              id.includes('node_modules/react-dom') ||
              id.includes('node_modules/react-router') ||
              id.includes('node_modules/scheduler') ||
              id.includes('node_modules/@remix-run')) {
            return 'vendor-react'
          }
          // UI libraries — framer-motion + lucide
          if (id.includes('node_modules/framer-motion') ||
              id.includes('node_modules/lucide-react') ||
              id.includes('node_modules/motion')) {
            return 'vendor-ui'
          }
          // Axios HTTP client
          if (id.includes('node_modules/axios') ||
              id.includes('node_modules/proxy')) {
            return 'vendor-http'
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    // Development localhost-only: proxy API calls ke Laravel backend
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/sanctum': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/storage': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
