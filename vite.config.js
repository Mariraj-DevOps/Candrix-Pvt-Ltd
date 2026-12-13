import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';

// Short commit id of this build (Vercel/Render provide the commit id), shown faintly in the
// footer so anyone can tell which version a phone or browser is actually showing.
const commit = (() => {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA || process.env.RENDER_GIT_COMMIT;
  if (sha) return sha.slice(0, 7);
  try { return execSync('git rev-parse --short HEAD').toString().trim(); } catch { return 'dev'; }
})();

export default defineConfig({
  plugins: [react()],
  define: { __BUILD__: JSON.stringify(commit) },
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
