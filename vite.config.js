import { defineConfig } from 'vite';

// Desarrollo: el backend Docker responde en localhost:4100 y Vite en localhost:3000.
export default defineConfig({
  server: {
    host: '0.0.0.0', port: 3000,
    proxy: { '/api': { target: 'http://127.0.0.1:4100', changeOrigin: true } },
  },
});
