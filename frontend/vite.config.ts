import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: parseInt(process.env.VITE_PORT || '5173', 10),
    host: true,
    watch: {
      // Enable polling for Docker volume mounts (especially on Windows)
      usePolling: true,
      interval: 1000,
    },
    hmr: {
      // Enable HMR for Docker
      host: 'localhost',
      port: 5173,
    },
  },
  build: {
    outDir: 'dist',
  },
});

