import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file so we can read VITE_API_URL for the dev proxy target
  const env = loadEnv(mode, process.cwd(), '')
  const apiUrl = env.VITE_API_URL || 'http://localhost:8000'

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      rollupOptions: {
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
      // Proxy API calls to Laravel backend during development
      // This avoids CORS issues during local development
      // In production, the proxy is not used — API calls go directly to VITE_API_URL
      proxy: {
        '/api': {
          target: apiUrl,
          changeOrigin: true,
        },
        '/sanctum': {
          target: apiUrl,
          changeOrigin: true,
        },
        '/storage': {
          target: apiUrl,
          changeOrigin: true,
        },
      },
    },
  }
})
