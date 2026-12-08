import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const page = (p) => resolve(import.meta.dirname, p);

export default defineConfig({
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        home: page('index.html'),
        voc: page('work/voc-port-conference-hall.html'),
        attendance: page('work/geo-attendance-erp.html'),
        buildpilot: page('work/buildpilot-ai-stock.html'),
        profile: page('company-profile.html'),
      },
    },
  },
});
