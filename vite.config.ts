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
          target: 'http://127.0.0.1:3000',
          changeOrigin: true,
        },
        '/ws': {
          target: 'ws://127.0.0.1:3000',
          ws: true,
          changeOrigin: true,
        },
        '/uploads': {
          target: 'http://127.0.0.1:3000',
          changeOrigin: true,
        },
      },
    },
  };
});

