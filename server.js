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

// hashed build assets can be cached for a year; everything else revalidates
app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }));
app.use(express.static(dist, { maxAge: '1h' }));

// single-page app: any other route without a file extension gets index.html
app.get(/^\/(?!api\/)[^.]*$/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Candrix site on http://localhost:${port}`));
