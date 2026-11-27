import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Native file watching silently misses edits on this machine (the
    // inotify budget goes to node_modules) and HMR serves stale modules.
    // Polling is cheap at this project size and never misses.
    watch: { usePolling: true, interval: 300 },
    // Frontend always calls /api/... — in dev this forwards to the backend
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
