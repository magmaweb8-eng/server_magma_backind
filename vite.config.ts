import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  base: '/MAGMA/',
  build: {
      outDir: 'dist',
    sourcemap: false,
    },
  server: {
    proxy: {
      '/api': {
        target: 'https://server-backind-magma-1.onrender.com',
        changeOrigin: true,
        secure: true,
      },
      '/ws': {
        // Vite upgrades the local ws:// connection and forwards it over HTTPS.
        // Using an https target is more reliable than giving the proxy a wss URL.
        target: 'https://server-backind-magma-1.onrender.com',
        ws: true,
        changeOrigin: true,
        secure: true,
      },
      '/uploads': {
        target: 'https://server-backind-magma-1.onrender.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});

