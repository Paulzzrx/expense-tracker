import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // recharts is a big library, so we allow a larger bundle before warning
  build: { chunkSizeWarningLimit: 900 },
  server: {
    port: 5173,
    // In development, calls to /api are forwarded to the backend (no CORS issues)
    proxy: {
      '/api': 'http://localhost:3333',
    },
  },
});
