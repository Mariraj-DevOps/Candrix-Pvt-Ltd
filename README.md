# Candrix: website, brand and company kit

Everything needed to present Candrix before and after registration.

| What | Where |
|---|---|
| Website (home + 3 case studies + company profile) | `index.html`, `work/`, `company-profile.html` |
| Company profile PDF (7 pages, A4) | `public/candrix-company-profile.pdf` |
| Logo as SVG (full, icon, dark-background versions) | `brand/` |
| Team portraits (straightened, premium backdrop) | `assets-src/team/*-royal.jpg` |
| Project photos, drawings, video | `assets-src/project/` |
| App screenshots | `assets-src/screens/` |
| Company registration roadmap (MCA, GST, Udyam, trademark…) | `docs/company-setup-roadmap.md` |
| Brand guidelines | `docs/brand-guidelines.md` |

## Website

A fast static site: Vite, Three.js (3D hero and an interactive, scroll-driven 3D model of the V.O.C. Port conference hall), GSAP and Lenis for smooth scrolling.

```bash
npm install
npm run dev        # local preview at http://localhost:5173
npm run build      # production files in dist/
```

Host `dist/` on any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages or cPanel hosting).

To change photos, put the originals in `assets-src/` and run `node scripts/optimize-images.mjs`; it writes compressed WebP files to `public/images/` and copies the logos to `public/brand/`.

## Still to fill in

- After incorporation: registered company name, CIN and GSTIN in the footer and the company profile.
- Optional: a company domain and email (e.g. `hello@candrix.in`) to replace the founders' personal emails in the contact section.
