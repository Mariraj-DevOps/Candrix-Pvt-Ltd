// Runs after `vite build`. Writes one HTML file per page with that page's own title, description,
// canonical URL, social preview and structured data, plus a plain-HTML copy of the page's text.
// Search engines and link previews (WhatsApp, LinkedIn) read this without running JavaScript;
// in a browser React replaces it as soon as the app starts.
// Vercel serves dist/services/x.html at /services/x ("cleanUrls" in vercel.json).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRACTICES, WORK, LEADERS } from '../src/data/content.js';
import { SERVICE_PAGES, GENERAL_FAQ } from '../src/data/services.js';
import { SITE_URL, HOME_META, CASE_META } from '../src/data/pages.js';
import { GALLERY, E, B, ERP_PHONES, ERP_SHOTS, BP_PHONES, BP_SHOTS } from '../src/data/images.js';
import { existsSync } from 'node:fs';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ORG = { '@id': `${SITE_URL}/#org` };

const nav = `<nav aria-label="Site"><a href="/">Candrix</a> · ${SERVICE_PAGES.map((s) => `<a href="${s.path}">${esc(s.nav)}</a>`).join(' · ')} · ${WORK.map((w) => `<a href="${w.to}">${esc(w.title)}</a>`).join(' · ')} · <a href="/#contact">Contact</a></nav>`;
const contact = `<section><h2>Contact Candrix</h2><p>Email <a href="mailto:build@candrix.org">build@candrix.org</a> · Phone ${LEADERS.map((l) => `<a href="tel:${l.tel}">${esc(l.phone)}</a>`).join(' / ')} · Thoothukudi, Tamil Nadu, India</p></section>`;
const faqHtml = (items) => `<section><h2>Frequently asked questions</h2>${items.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>`;
const faqLd = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const crumbs = (list) => ({
  '@type': 'BreadcrumbList',
  itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + path })),
});

// Images listed in the sitemap for each page, so Google Images finds them.
// The full-size file is used when there is one (x.webp rather than x-800.webp).
const pub = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const full = (src) => {
  const big = src.replace(/-(800|600)\.webp$/, '.webp');
  return existsSync(join(pub, big)) ? big : src;
};
const IMAGES = {
  '/': [
    '/brand/candrix-logo-square.png', '/brand/candrix-share.png',
    ...WORK.flatMap((w) => [w.image, w.desktop, w.phone]).filter(Boolean),
    ...LEADERS.map((l) => l.photo),
    '/images/project/hall-seats-displays.webp',
  ],
  '/work/voc-port-conference-hall': [
    '/images/project/hall-front.webp', ...GALLERY.map(([f]) => `/images/project/${f}.webp`),
    '/images/project/layout-plan.webp', '/images/project/sld-diagram.webp', '/images/project/install-reel-poster.webp', '/images/project/hall-in-action-poster.webp',
  ],
  '/work/geo-attendance-erp': [`${E}desktop-dashboard.webp`, ...ERP_PHONES.map(([x]) => x), ...ERP_SHOTS.map(([x]) => x)],
  '/work/buildpilot-ai-stock': [`${B}desktop-home-dashboard.webp`, ...BP_PHONES.map(([x]) => x), ...BP_SHOTS.map(([x]) => x)],
};
for (const sp of SERVICE_PAGES) IMAGES[sp.path] = [sp.image];
const imagesFor = (path) => [...new Set((IMAGES[path] || []).map(full))];

// Videos, described for Google (structured data on the page and an entry in the sitemap)
const VIDEOS = {
  '/work/voc-port-conference-hall': [{
    name: 'Installing the V.O.C. Port conference hall, Thoothukudi',
    description: 'The Candrix team installing and commissioning the 22-seat smart conference hall at V.O. Chidambaranar Port Authority, Thoothukudi: retractable seat displays and microphones, AV rack programming and live call tests.',
    contentUrl: '/media/install-reel-v2.mp4',
    thumbnailUrl: '/images/project/install-reel-poster.webp',
    uploadDate: '2026-12-09T00:00:00+05:30',
    seconds: 8,
  }, {
    name: 'The finished V.O.C. Port conference hall in action, Thoothukudi',
    description: 'The smart conference hall Candrix built at V.O. Chidambaranar Port Authority, Thoothukudi: motorised displays rising at all 22 seats, retractable microphones, the 75-inch interactive screen and the PTZ conference camera.',
    contentUrl: '/media/hall-in-action.mp4',
    thumbnailUrl: '/images/project/hall-in-action-poster.webp',
    uploadDate: '2026-12-15T00:00:00+05:30',
    seconds: 27,
  }],
};
const videoLd = (v) => ({
  '@type': 'VideoObject', name: v.name, description: v.description,
  contentUrl: SITE_URL + v.contentUrl, thumbnailUrl: [SITE_URL + v.thumbnailUrl],
  uploadDate: v.uploadDate, duration: `PT${v.seconds}S`, publisher: ORG,
});

const pages = [];

// home
pages.push({
  ...HOME_META,
  ld: [faqLd(GENERAL_FAQ)],
  body: `<h1>Candrix: Engineering Smarter Spaces</h1>
<p>${esc(HOME_META.description)}</p>
${PRACTICES.map((p) => {
  const sp = SERVICE_PAGES.find((s) => s.key === p.key);
  return `<section><h2><a href="${sp.path}">${esc(p.title)}</a></h2><p>${esc(p.lede)}</p><ul>${p.services.map((x) => `<li>${esc(x.name)}: ${esc(sp.details[x.name])}</li>`).join('')}</ul></section>`;
}).join('\n')}
<section><h2>Selected work</h2>${WORK.map((w) => `<h3><a href="${w.to}">${esc(w.title)}</a></h3><p>${esc(w.text)}</p>`).join('')}</section>
<section><h2>Leadership</h2>${LEADERS.map((l) => `<h3>${esc(l.name)}, ${esc(l.role)}</h3><p>${esc(l.bio)}</p><p><a href="mailto:${l.email}">${l.email}</a> · <a href="${l.portfolio}">${esc(l.portfolio)}</a></p>`).join('')}</section>
${faqHtml(GENERAL_FAQ)}`,
});

// case studies
for (const w of WORK) {
  const m = CASE_META[w.to];
  pages.push({
    path: w.to, ...m,
    ld: [crumbs([['Home', '/'], ['Work', '/#work'], [w.title, w.to]]), ...(VIDEOS[w.to] || []).map(videoLd)],
    body: `<h1>${esc(w.title)}</h1><p>${esc(m.description)}</p><p>${esc(w.text)}</p><ul>${w.facts.map(([a, b]) => `<li>${esc(a)} ${esc(b)}</li>`).join('')}</ul>`,
  });
}

// services
for (const s of SERVICE_PAGES) {
  pages.push({
    path: s.path, title: s.seoTitle, description: s.description, image: s.image,
    ld: [
      {
        '@type': 'Service', '@id': `${SITE_URL}${s.path}#service`, name: s.nav, serviceType: s.practice.title,
        description: s.description, url: SITE_URL + s.path, provider: ORG,
        areaServed: [{ '@type': 'City', name: 'Thoothukudi' }, { '@type': 'State', name: 'Tamil Nadu' }, { '@type': 'Country', name: 'India' }],
        hasOfferCatalog: {
          '@type': 'OfferCatalog', name: s.practice.title,
          itemListElement: s.practice.services.map((x) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: x.name, description: s.details[x.name] } })),
        },
      },
      faqLd(s.faq),
      crumbs([['Home', '/'], ['Services', '/#services'], [s.nav, s.path]]),
    ],
    body: `<h1>${esc(s.lines.join(' '))}</h1><p>${esc(s.lead)}</p>
<section><h2>${esc(s.introTitle.join(' '))}</h2><p>${esc(s.intro)}</p>${s.practice.services.map((x) => `<h3>${esc(x.name)}</h3><p>${esc(s.details[x.name])}</p>`).join('')}</section>
${s.related.map((to) => WORK.find((w) => w.to === to)).filter(Boolean).map((w) => `<p>Delivered: <a href="${w.to}">${esc(w.title)}</a></p>`).join('')}
${faqHtml(s.faq)}`,
  });
}

function render({ path, title, description, image, ld, body }) {
  const url = SITE_URL + (path === '/' ? '/' : path);
  let html = template;
  const set = (re, value) => {
    if (!re.test(html)) throw new Error(`prerender: ${re} not found in index.html`);
    html = html.replace(re, value);
  };
  set(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  set(/(<meta name="description" content=")[^"]*(")/, `$1${esc(description)}$2`);
  set(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  set(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`);
  set(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`);
  set(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`);
  set(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(title)}$2`);
  set(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(description)}$2`);
  if (image) {
    set(/(<meta property="og:image" content=")[^"]*(")/, `$1${SITE_URL}${image}$2`);
    set(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${SITE_URL}${image}$2`);
  }
  const extra = ld.length
    ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>\n  </head>`
    : '</head>';
  set(/<\/head>/, extra);
  set(/<div id="root"><\/div>/, `<div id="root"><div class="prerender">${nav}<main>${body}</main>${contact}</div></div>`);
  return html;
}

for (const p of pages) {
  const file = p.path === '/' ? join(dist, 'index.html') : join(dist, `${p.path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(p));
}

// sitemap, from the same list, so a new page is never left out
const today = new Date().toISOString().slice(0, 10);
const urls = [...pages.map((p) => p.path), '/company-profile.html'];
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${urls
    .map((u) => `  <url><loc>${SITE_URL}${u}</loc><lastmod>${today}</lastmod><priority>${u === '/' ? '1.0' : u.startsWith('/services/') ? '0.9' : '0.7'}</priority>${imagesFor(u)
      .map((i) => `\n    <image:image><image:loc>${SITE_URL}${i}</image:loc></image:image>`)
      .join('')}${(VIDEOS[u] || [])
      .map((v) => `\n    <video:video><video:thumbnail_loc>${SITE_URL}${v.thumbnailUrl}</video:thumbnail_loc><video:title>${esc(v.name)}</video:title><video:description>${esc(v.description)}</video:description><video:content_loc>${SITE_URL}${v.contentUrl}</video:content_loc><video:duration>${v.seconds}</video:duration><video:publication_date>${v.uploadDate}</video:publication_date></video:video>`)
      .join('')}</url>`)
    .join('\n')}\n</urlset>\n`,
);
for (const u of urls) for (const i of imagesFor(u)) if (!existsSync(join(pub, i))) throw new Error(`sitemap image missing: ${i}`);
console.log(`prerendered ${pages.length} pages + sitemap.xml (${urls.reduce((n, u) => n + imagesFor(u).length, 0)} images)`);
