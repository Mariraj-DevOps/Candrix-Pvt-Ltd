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
    const l = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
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

/** Scroll to an element id (or the top) with Lenis when available. */
export function scrollToId(lenis, id, opts = {}) {
  const el = id ? document.getElementById(id) : null;
  if (lenis) {
    lenis.start(); // never let a paused scroller swallow a navigation
    lenis.resize(); // re-measure: the page may have just changed (new route, images loaded)
    lenis.scrollTo(el || 0, { offset: -10, duration: 1.4, force: true, ...opts });
  }
  else if (el) el.scrollIntoView({ behavior: 'smooth' });
  else window.scrollTo({ top: 0, behavior: 'smooth' });
}
