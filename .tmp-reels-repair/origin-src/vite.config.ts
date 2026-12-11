import { defineConfig, loadEnv } from 'vite'
import { readFileSync } from 'node:fs'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const tlsCertFile = env.MAGMA_DEV_HTTPS_CERT_FILE;
  const tlsKeyFile = env.MAGMA_DEV_HTTPS_KEY_FILE;
  const https = tlsCertFile && tlsKeyFile
    ? { cert: readFileSync(tlsCertFile), key: readFileSync(tlsKeyFile) }
    : undefined;

  // In dev, proxy API requests to Render
  const backendTarget = env.VITE_API_URL || 'https://server-magma-backind-3.onrender.com';

  return {
    plugins: [vue(), tailwindcss()],
    base: mode === 'github' ? './' : '/',
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
    server: {
      host: '0.0.0.0',
      port: 5175,
      strictPort: true,
      https,
      proxy: {
        '/api': {
          target: backendTarget,
          changeOrigin: true,
          secure: backendTarget.startsWith('https'),
          bypass(req) {
            // Upload requests go directly to Render — bypass proxy to avoid ECONNRESET on large files
            if (req.url && req.url.startsWith('/api/upload/')) return false;
          },
        },
        '/uploads': {
          target: backendTarget,
          changeOrigin: true,
          secure: backendTarget.startsWith('https'),
        },
        // /ws is NOT proxied — App.vue connects directly to Render WSS to avoid ECONNRESET
      },
    },
  };
});
