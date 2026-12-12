# Candrix: website, brand and company kit

Everything needed to present Candrix before and after registration.

| What | Where |
|---|---|
| Website (React app: home + 3 case studies) | `src/` (pages in `src/pages/`, copy in `src/data/content.js`) |
| Printable company profile | `company-profile.html` |
| Company profile PDF (7 pages, A4) | `public/candrix-company-profile.pdf` |
| Logo as SVG (full, icon, dark-background versions, 3D source) | `brand/` |
| Team portraits (straightened, premium backdrop) | `assets-src/team/*-royal.jpg` |
| Project photos, drawings, video | `assets-src/project/` |
| App screenshots | `assets-src/screens/` |
| Company registration roadmap (MCA, GST, Udyam, trademark…) | `docs/company-setup-roadmap.md` |
| Brand guidelines | `docs/brand-guidelines.md` |

## Website

A React 19 single-page app built with Vite:

- **3D logo intro**: the Candrix mark is extruded from the traced SVG (`brand/candrix-icon-3d-source.svg`), assembles piece by piece on a loading screen, then flies into the logo slot of the navigation bar (`src/three/LogoIntro.jsx`).
- **Holographic hero**: a smart tower that builds floor by floor on a projector platform, scanned for progress, with Candrix's services orbiting it as live callouts, drawn in the logo's gold and a mint taken from its green (`src/three/HeroHolo.jsx`).
- **Navigation**: always visible, highlights the section you are in, and jumps correctly between pages and sections.
- **Motion**: `motion` for reveals, blur-to-sharp section openings, the "duo doors" transition and the stacked service cards; Lenis for smooth scrolling.
- **The founders' characters**: Candy and Mari, the 3D characters from Subashini's and Mariraj's portfolios, wave from the corner of each leader's photo, and stand hand in hand on the big CANDRIX in the footer (`src/three/buddy/`, models in `public/models/`). They load only when close to the screen and draw only while visible.
- **3D hall walkthrough**: a scroll-driven model of the V.O.C. Port conference hall (`src/three/boardroom-scene.js`).
- **Brand colours throughout**: forest-green, champagne and ivory sections with gold accents, and the logo always shown in its true colours on a light surface.

Routes: `/`, `/work/voc-port-conference-hall`, `/work/geo-attendance-erp`, `/work/buildpilot-ai-stock`. `vercel.json` and `public/_redirects` send every route to `index.html`, so deep links work on Vercel and Netlify. On other hosts, add an equivalent rewrite rule.

```bash
npm install
npm run dev        # local preview at http://localhost:5173
npm run build      # production files in dist/
```

Host `dist/` on any static host (Vercel, Netlify, Cloudflare Pages or cPanel hosting with a rewrite to `index.html`).

To change photos, put the originals in `assets-src/` and run `node scripts/optimize-images.mjs`; it writes compressed WebP files to `public/images/` and copies the logos to `public/brand/`.

## Still to fill in

- After incorporation: registered company name, CIN and GSTIN in the footer and the company profile.
- Optional: a company domain and email (e.g. `hello@candrix.in`) to replace the founders' personal emails in the contact section.

## Contact form email

The "Send enquiry" form posts to `api/contact.js`, a Vercel serverless function that sends the
enquiry through Gmail SMTP (nodemailer) to both founders, with the visitor as Reply-To.

- SMTP host, port, user and sender (`cxndy.mee@gmail.com`) are set in `api/contact.js`.
- The Gmail **App Password is not in the code**. On Vercel: Project → Settings → Environment
  Variables → add `SMTP_PASS` = the 16-character App Password, then redeploy.
- Optional overrides: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_FROM`, `CONTACT_TO`
  (see `.env.example`).
- If the service can't send, the form offers to open the visitor's email app instead.

## Deploy on Render

Create a **Web Service** (not a Static Site, so the contact-form email API runs too):

| Setting | Value |
| --- | --- |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |
| Environment | `SMTP_PASS` = Gmail App Password (others optional, see `.env.example`) |

`npm start` runs `server.js`, which serves the built site from `dist/` (with deep links such as
`/work/...` falling back to `index.html`) and handles `POST /api/contact`. Render sets `PORT` itself.
