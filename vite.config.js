import { defineConfig } from 'vite';

// Desarrollo local; no se conecta a servicios externos.
export default defineConfig({ server: { host: '0.0.0.0', port: 3000, proxy: { '/api': { target: 'http://127.0.0.1:4100', changeOrigin: true }, '/uploads': { target: 'http://127.0.0.1:4100', changeOrigin: true } } } });
