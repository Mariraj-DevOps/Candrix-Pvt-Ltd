import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { reduceMotion } from '../lib/smooth.jsx';

export const ease = [0.16, 1, 0.3, 1];

export const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** Fade + rise + un-blur when scrolled into view. */
export function Reveal({ as = 'div', delay = 0, y = 36, blur = 10, className, children, ...rest }) {
  const M = motion[as];
  if (reduceMotion) {
    const Tag = as;
    return <Tag className={className} {...rest}>{children}</Tag>;
  }
  return (
    <M
      className={className}
      initial={{ opacity: 0, y, filter: `blur(${blur}px)` }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.1, ease, delay }}
      {...rest}
    >
      {children}
    </M>
  );
}

/** Headline that rises line by line (the observer watches the line box, not the clipped text). */
export function SplitLines({ lines, className, delay = 0, as = 'h2' }) {
  const Tag = as;
  return (
    <Tag className={className}>
      {lines.map((l, i) => (
        <motion.span
          className="line"
          key={i}
          initial={reduceMotion ? false : 'hide'}
          whileInView="show"
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
        >
          <motion.span
            variants={{ hide: { y: '110%' }, show: { y: '0%' } }}
            transition={{ duration: 1.2, ease, delay: delay + i * 0.08 }}
          >
            {l}
          </motion.span>
        </motion.span>
      ))}
    </Tag>
  );
}

/**
 * Apple-style section entrance: the section opens out of a rounded, blurred window
 * as it scrolls in, and gently recedes (scale + blur) as the next one takes over.
 */
export function Stage({ id, className = '', children, tone = 'light', inset = 5 }) {
  const ref = useRef(null);
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start 25%'] });
  const { scrollYProgress: exit } = useScroll({ target: ref, offset: ['end 85%', 'end start'] });
  const e = useSpring(enter, { stiffness: 120, damping: 30, mass: 0.4 });
  const clip = useTransform(e, [0, 1], [`inset(0% ${inset}% 0% ${inset}% round 56px)`, 'inset(0% 0% 0% 0% round 0px)']);
  const blur = useTransform(e, [0, 0.7], ['blur(14px)', 'blur(0px)']);
  const scaleOut = useTransform(exit, [0, 1], [1, 0.94]);
  const blurOut = useTransform(exit, [0, 1], ['blur(0px)', 'blur(8px)']);
  const opacityOut = useTransform(exit, [0, 1], [1, 0.55]);

  if (reduceMotion) {
    return (
      <section id={id} ref={ref} className={`stage ${tone} ${className}`}>
        {children}
      </section>
    );
  }
  return (
    <motion.section id={id} ref={ref} className={`stage ${tone} ${className}`} style={{ clipPath: clip }}>
      <motion.div className="stage-inner" style={{ filter: blur }}>
        <motion.div style={{ scale: scaleOut, filter: blurOut, opacity: opacityOut }}>{children}</motion.div>
      </motion.div>
    </motion.section>
  );
}

/**
 * "Duo doors": two frosted panels part as you scroll, revealing what's behind with a blur-to-sharp focus pull.
 */
export function DuoDoors({ eyebrow, title, sub }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const left = useTransform(p, [0.05, 0.6], ['0%', '-102%']);
  const right = useTransform(p, [0.05, 0.6], ['0%', '102%']);
  const focus = useTransform(p, [0.1, 0.55], ['blur(18px)', 'blur(0px)']);
  const scale = useTransform(p, [0.1, 0.7], [0.86, 1]);
  const seam = useTransform(p, [0, 0.12], [1, 0]);
  return (
    <section className="doors" ref={ref}>
      <div className="doors-stage">
        <motion.div className="doors-reveal" style={{ filter: focus, scale }}>
          <span className="eyebrow">{eyebrow}</span>
          <h2 className="display-xl">{title}</h2>
          {sub && <p className="lead">{sub}</p>}
        </motion.div>
        <motion.div className="door door-l" style={{ x: left }}>
          <img src="/brand/candrix-icon.svg" alt="" />
        </motion.div>
        <motion.div className="door door-r" style={{ x: right }}>
          <img src="/brand/candrix-icon.svg" alt="" />
        </motion.div>
        <motion.div className="door-seam" style={{ opacity: seam }} />
      </div>
    </section>
  );
}

/** Animated number. */
export function Counter({ to, suffix = '' }) {
  const ref = useRef(null);
  const [v, setV] = useState(reduceMotion ? to : 0);
  useEffect(() => {
    if (reduceMotion) return;
    const el = ref.current;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 1600);
        setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  );
}

/** Laptop + phone mockup with frames sized to the real screenshot ratios. */
export function DeviceMockup({ desktop, phone, alt }) {
  return (
    <div className="mockup">
      <div className="mock-laptop">
        <div className="mock-screen">
          <img src={desktop} alt={`${alt} on desktop`} loading="lazy" />
        </div>
        <div className="mock-base" />
      </div>
      <div className="mock-phone">
        <div className="mock-notch" />
        <img src={phone} alt={`${alt} on mobile`} loading="lazy" />
      </div>
    </div>
  );
}

/** Click-to-zoom images. */
export function useLightbox() {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setSrc(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (src) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [src]);
  const box = (
    <div className={`lightbox ${src ? 'open' : ''}`} onClick={() => setSrc(null)}>
      {src && <img src={src} alt="" />}
      <button aria-label="Close">✕</button>
    </div>
  );
  return [setSrc, box];
}
