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

- **3D logo intro**: the Candrix mark is extruded from the traced SVG (`brand/candrix-icon-3d-source.svg`) with Three.js and assembles piece by piece when the site opens (`src/three/HeroLogo3D.jsx`).
- **Motion**: `motion` for reveals, blur-to-sharp section openings, the "duo doors" transition and the stacked service cards; Lenis for smooth scrolling.
- **3D hall walkthrough**: a scroll-driven model of the V.O.C. Port conference hall (`src/three/boardroom-scene.js`).
- **Light theme** so the logo always shows in its true colours.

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
