import { defineConfig, loadEnv } from 'vite'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const tlsCertFile = env.MAGMA_DEV_HTTPS_CERT_FILE;
  const tlsKeyFile = env.MAGMA_DEV_HTTPS_KEY_FILE;
  const https = tlsCertFile && tlsKeyFile
    ? { cert: readFileSync(tlsCertFile), key: readFileSync(tlsKeyFile) }
    : undefined;

  // Backend target: use VITE_API_URL if set, otherwise fall back to Render.
  const backendTarget = env.VITE_API_URL || 'https://server-magma-backind-3.onrender.com';
  // WebSocket target: use VITE_WS_URL if set, otherwise derive from backendTarget.
  const wsTarget = env.VITE_WS_URL ||
    backendTarget.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');

  return {
    plugins: [vue(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    optimizeDeps: {
      include: [
        '@noble/curves/ed25519.js',
        '@noble/ciphers/aes.js',
        '@noble/ciphers/chacha.js',
        '@noble/ciphers/salsa.js',
        '@noble/hashes/sha2.js',
        '@noble/hashes/sha3.js',
        '@noble/hashes/hmac.js',
        '@noble/hashes/hkdf.js',
        '@noble/post-quantum/ml-kem.js',
      ],
    },
    base: mode === 'github' ? './' : '/',
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
    server: {
      host: '0.0.0.0',
      port: 5175,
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
        // WebSocket proxy: forward /ws to the backend (Render or local).
        '/ws': {
          target: wsTarget,
          changeOrigin: true,
          ws: true,
        },
      },
    },
  };
});
