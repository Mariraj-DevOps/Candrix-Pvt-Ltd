import { createContext, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';

const LenisContext = createContext(null);
export const useLenis = () => useContext(LenisContext);

export const reduceMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Buttery smooth scrolling for the whole app (Lenis), shared through context. */
export function SmoothScroll({ children }) {
  const [lenis, setLenis] = useState(null);
  const raf = useRef(0);

  useEffect(() => {
    if (reduceMotion) return;
    const l = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // phones glide too: a short swipe carries the page three times as far and eases to a stop
      syncTouch: true,
      syncTouchLerp: 0.075,
      touchMultiplier: 3,
      touchInertiaExponent: 1.7,
      // picking up one of the 3D characters must not scroll the page
      prevent: (node) => !!node.classList?.contains('buddy-stage'),
    });
    // keep the page still while the logo intro plays; the intro starts Lenis when it finishes
    if (document.documentElement.classList.contains('intro-running') && !window.__introDone) l.stop();
    setLenis(l);
    window.__lenis = l;
    const loop = (time) => {
      l.raf(time);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf.current);
      l.destroy();
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Scroll to an element id (or the top) with Lenis when available.
 * The glide gets longer with distance and eases in AND out, so long jumps read as a
 * smooth travel rather than a snap. While gliding, html.is-gliding switches off the
 * scroll-driven blur filters, which are far too heavy to repaint every frame of a fast scroll.
 */
export function scrollToId(lenis, id, opts = {}) {
  const el = id ? document.getElementById(id) : null;
  if (lenis) {
    lenis.start(); // never let a paused scroller swallow a navigation
    lenis.resize(); // re-measure: the page may have just changed (new route, images loaded)
    const target = el ? el.getBoundingClientRect().top + window.scrollY - 10 : 0;
    const dist = Math.abs(target - window.scrollY);
    const duration = Math.min(2.2, Math.max(0.9, 0.7 + dist / 6000));
    const root = document.documentElement;
    root.classList.add('is-gliding');
    clearTimeout(scrollToId.t);
    const done = () => root.classList.remove('is-gliding');
    scrollToId.t = setTimeout(done, (opts.duration ?? duration) * 1000 + 300);
    lenis.scrollTo(el || 0, { offset: -10, duration, easing: easeInOutCubic, force: true, onComplete: done, ...opts });
  }
  else if (el) el.scrollIntoView({ behavior: 'smooth' });
  else window.scrollTo({ top: 0, behavior: 'smooth' });
}
