/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        importScripts: ['push-sw.js'],
        // The production entry bundle is slightly larger than Workbox's 2 MiB default.
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // Report export libraries are only fetched when someone downloads a
        // PDF/Excel file. Keeping them out of the install precache saves ~1.5 MB
        // on every first visit; runtime caching picks them up after first use.
        globIgnores: [
          '**/exceljs.min-*.js',
          '**/jspdf.es.min-*.js',
          '**/html2canvas.esm-*.js',
          '**/purify.es-*.js',
          '**/index.es-*.js',
        ],
        runtimeCaching: [
          {
            urlPattern: /\/assets\/(?:exceljs\.min|jspdf\.es\.min|html2canvas\.esm|purify\.es|index\.es)-[^/]+\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'export-libs',
              expiration: { maxEntries: 8, maxAgeSeconds: 30 * 24 * 60 * 60 },
            },
          },
        ],
      },
      manifest: {
        name: 'Normalite EDGE',
        short_name: 'EDGE',
        description: 'Academic review and examination platform',
        theme_color: '#0d0f14',
        background_color: '#0d0f14',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/android-chrome-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/android-chrome-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/android-chrome-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.ts',
  },
  build: {
    rollupOptions: {
      output: {
        // Keep the big, rarely-changing vendors in their own cacheable chunks
        // instead of rehashing them with every app deploy. Deliberately no
        // catch-all group: lazy-only libraries (recharts, exceljs, jsPDF)
        // must stay in the lazy chunks that import them.
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (/node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom)[\\/]/.test(id)) return 'react-vendor';
          if (/node_modules[\\/]@supabase[\\/]/.test(id)) return 'supabase-vendor';
          if (/node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/.test(id)) return 'motion-vendor';
          if (/node_modules[\\/]@tanstack[\\/]/.test(id)) return 'query-vendor';
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:5000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api'),
      }
    }
  }
})
