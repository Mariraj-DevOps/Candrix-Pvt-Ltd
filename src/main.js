import './styles/main.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ───────── Smooth scrolling (Lenis driven by GSAP's ticker) ───────── */
let lenis = null;
if (!reduceMotion) {
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
window.__lenis = lenis;

// In-page anchor links glide instead of jumping.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"], a[href*=".html#"]');
  if (!a) return;
  const url = new URL(a.href, location.href);
  if (url.pathname !== location.pathname || !url.hash) return;
  const target = document.querySelector(url.hash);
  if (!target) return;
  e.preventDefault();
  document.body.classList.remove('nav-open');
  if (lenis) lenis.start();
  if (lenis) lenis.scrollTo(target, { offset: -20, duration: 1.4 });
  else target.scrollIntoView({ behavior: 'smooth' });
  history.replaceState(null, '', url.hash);
});

/* ───────── Loader ───────── */
const loader = document.querySelector('.loader');
const hideLoader = () => loader && loader.classList.add('done');
window.addEventListener('load', () => setTimeout(hideLoader, 250));
setTimeout(hideLoader, 3500);

/* ───────── Navigation ───────── */
const nav = document.querySelector('.nav');
let lastY = 0;
const onScroll = () => {
  const y = window.scrollY;
  if (!nav) return;
  nav.classList.toggle('scrolled', y > 40);
  nav.classList.toggle('hidden', y > 300 && y > lastY + 4 && !document.body.classList.contains('nav-open'));
  if (y < lastY - 4) nav.classList.remove('hidden');
  lastY = y;
};
window.addEventListener('scroll', onScroll, { passive: true });

document.querySelector('.nav-toggle')?.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  if (lenis) open ? lenis.stop() : lenis.start();
});
document.querySelectorAll('.mobile-menu a').forEach((a) =>
  a.addEventListener('click', () => {
    document.body.classList.remove('nav-open');
    lenis?.start();
  }),
);

/* ───────── Reveal on scroll ───────── */
const io = new IntersectionObserver(
  (entries) => {
    for (const en of entries) {
      if (en.isIntersecting) {
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      }
    }
  },
  { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
);
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

// Stagger children: [data-stagger] gives each [data-reveal] child an increasing delay.
document.querySelectorAll('[data-stagger]').forEach((group) => {
  const step = parseFloat(group.dataset.stagger) || 0.08;
  group.querySelectorAll('[data-reveal]').forEach((el, i) => el.style.setProperty('--d', `${i * step}s`));
});

/* ───────── Hero headline ───────── */
const heroLines = document.querySelectorAll('.hero h1 .line > span, .cs-hero h1 .line > span');
if (heroLines.length && !reduceMotion) {
  gsap.from(heroLines, { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.09, delay: 0.35 });
  gsap.from('.hero-fade', { opacity: 0, y: 24, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.75 });
}

/* ───────── Manifesto: words light up as you scroll ───────── */
document.querySelectorAll('[data-words]').forEach((el) => {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w) => `<span class="word">${w}</span>`).join(' ');
  if (reduceMotion) {
    el.querySelectorAll('.word').forEach((w) => (w.style.opacity = 1));
    return;
  }
  gsap.to(el.querySelectorAll('.word'), {
    opacity: 1,
    stagger: 0.08,
    ease: 'none',
    scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
  });
});

/* ───────── Counters ───────── */
document.querySelectorAll('[data-count]').forEach((el) => {
  const end = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const obj = { v: 0 };
  ScrollTrigger.create({
    trigger: el,
    start: 'top 90%',
    once: true,
    onEnter: () =>
      gsap.to(obj, {
        v: end,
        duration: reduceMotion ? 0 : 1.8,
        ease: 'power3.out',
        onUpdate: () => (el.textContent = Math.round(obj.v) + suffix),
      }),
  });
});

/* ───────── Parallax media ───────── */
if (!reduceMotion) {
  document.querySelectorAll('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax) || 12;
    gsap.fromTo(
      el,
      { yPercent: -amt / 2 },
      { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });
}

/* ───────── Pointer niceties (desktop) ───────── */
if (finePointer && !reduceMotion) {
  // Spotlight that follows the pointer on service cards.
  document.querySelectorAll('.pillar').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Gentle 3D tilt on project cards.
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    const qx = gsap.quickTo(card, 'rotateY', { duration: 0.9, ease: 'power3.out' });
    const qy = gsap.quickTo(card, 'rotateX', { duration: 0.9, ease: 'power3.out' });
    gsap.set(card, { transformPerspective: 1400 });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      qx(((e.clientX - r.left) / r.width - 0.5) * 4);
      qy(-((e.clientY - r.top) / r.height - 0.5) * 4);
    });
    card.addEventListener('pointerleave', () => {
      qx(0);
      qy(0);
    });
  });

  // Magnetic buttons.
  document.querySelectorAll('.btn').forEach((btn) => {
    const qx = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3.out' });
    const qy = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3.out' });
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      qx((e.clientX - r.left - r.width / 2) * 0.22);
      qy((e.clientY - r.top - r.height / 2) * 0.3);
    });
    btn.addEventListener('pointerleave', () => {
      qx(0);
      qy(0);
    });
  });

  // Cursor.
  const ring = Object.assign(document.createElement('div'), { className: 'cursor' });
  const dot = Object.assign(document.createElement('div'), { className: 'cursor-dot' });
  document.body.append(ring, dot);
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });
  window.addEventListener('pointermove', (e) => {
    rx(e.clientX);
    ry(e.clientY);
    gsap.set(dot, { x: e.clientX, y: e.clientY });
  });
  document.addEventListener('pointerover', (e) => {
    ring.classList.toggle('hover', !!e.target.closest('a, button, [data-cursor], .gallery figure, .shot img'));
  });
}

/* ───────── Lightbox ───────── */
const zoomables = document.querySelectorAll('.gallery figure img, .shot img, [data-zoom]');
if (zoomables.length) {
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = '<img alt=""><button aria-label="Close">✕</button>';
  document.body.append(lb);
  const lbImg = lb.querySelector('img');
  const close = () => {
    lb.classList.remove('open');
    lenis?.start();
  };
  zoomables.forEach((img) =>
    img.addEventListener('click', () => {
      lbImg.src = img.dataset.full || img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lb.classList.add('open');
      lenis?.stop();
    }),
  );
  lb.addEventListener('click', close);
  window.addEventListener('keydown', (e) => e.key === 'Escape' && close());
}

/* ───────── Contact form → opens the visitor's email app ───────── */
const form = document.querySelector('#contact-form');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const to = form.dataset.mailto;
  const subject = `Project enquiry — ${d.get('service') || 'General'} — ${d.get('name')}`;
  const body = [
    `Name: ${d.get('name')}`,
    `Organisation: ${d.get('company') || '-'}`,
    `Email: ${d.get('email')}`,
    `Phone: ${d.get('phone') || '-'}`,
    `Interested in: ${d.get('service')}`,
    '',
    d.get('message'),
  ].join('\n');
  location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  form.querySelector('.form-note').textContent = 'Your email app should open with the message ready to send.';
});

/* ───────── Year ───────── */
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

/* ───────── 3D scenes (loaded only where needed) ───────── */
const heroCanvas = document.querySelector('#hero-canvas');
if (heroCanvas) import('./three/hero-scene.js').then((m) => m.initHero(heroCanvas, { reduceMotion }));

const room = document.querySelector('#room3d');
if (room) import('./three/boardroom-scene.js').then((m) => m.initBoardroom(room, { reduceMotion }));

window.addEventListener('load', () => ScrollTrigger.refresh());
