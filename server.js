// Production server for Render (or any Node host): serves the built site from dist/
// and the contact-form email API. Start with `npm start` after `npm run build`.
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import contact from './api/contact.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');
const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '50kb' }));
app.all('/api/contact', contact);

// which build is live: open /api/version after a deploy (Render sets RENDER_GIT_COMMIT)
const started = new Date().toISOString();
app.get('/api/version', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ commit: process.env.RENDER_GIT_COMMIT || 'local', branch: process.env.RENDER_GIT_BRANCH || '', started });
});

// Hashed build assets never change, so they can be cached for a year. index.html must
// NOT be cached: it points at the current hashed assets, and a cached copy keeps phones on
// the old site after a deploy.
const noCache = (res) => res.set('Cache-Control', 'no-cache, must-revalidate');
app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }));
app.use(express.static(dist, {
  extensions: ['html'], // /services/x -> services/x.html, as on Vercel
  index: false,
  maxAge: '1h',
  setHeaders: (res, file) => { if (file.endsWith('.html')) noCache(res); },
}));

// single-page app: any route without a file extension gets index.html (never cached)
app.get(/^\/(?!api\/)[^.]*$/, (_req, res) => { noCache(res); res.sendFile(path.join(dist, 'index.html')); });

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Candrix site on http://localhost:${port}`));
