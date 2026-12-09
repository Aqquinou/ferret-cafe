import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Ruta publica de la app. En el servidor es /integradora/ferret/ (o /integradora/test/ferret/);
  // en desarrollo queda en "/". Se pasa como VITE_BASE al construir.
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
