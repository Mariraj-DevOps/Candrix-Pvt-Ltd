import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: {
        app: resolve(import.meta.dirname, 'index.html'),
        profile: resolve(import.meta.dirname, 'company-profile.html'),
      },
    },
  },
});
