import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLenis, scrollToId } from '../lib/smooth.jsx';
import { Arrow } from './ui.jsx';

const LINKS = [
  ['services', 'Services'],
  ['work', 'Work'],
  ['approach', 'Approach'],
  ['leadership', 'Leadership'],
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const lenis = useLenis();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // scroll-spy: highlight the section currently in the middle of the screen
  useEffect(() => {
    if (pathname !== '/') { setActive(pathname.startsWith('/services/') ? 'services' : 'work'); return; }
    let io;
    const t = setTimeout(() => {
      io = new IntersectionObserver(
        (entries) => entries.forEach((en) => en.isIntersecting && setActive(en.target.id)),
        { rootMargin: '-45% 0px -50% 0px' },
      );
      ['top', 'about', 'services', 'work', 'approach', 'leadership', 'contact'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) io.observe(el);
      });
    }, 300);
    return () => { clearTimeout(t); io?.disconnect(); };
  }, [pathname]);

  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop();
    else if (window.__introDone) lenis.start();
  }, [open, lenis]);

  const go = (id) => (e) => {
    e.preventDefault();
    setOpen(false);
    if (pathname === '/') requestAnimationFrame(() => scrollToId(lenis, id));
    else navigate(`/#${id}`);
  };

  return (
    <>
      <header className={`nav ${scrolled ? 'scrolled' : ''} ${open ? 'open' : ''}`}>
        <div className="container-wide nav-inner">
          <Link className="brand" to="/" aria-label="Candrix home" onClick={(e) => { setOpen(false); if (pathname === '/') { e.preventDefault(); scrollToId(lenis, null); } }}>
            <img id="nav-mark" src="/brand/candrix-icon.svg" alt="" width="46" height="34" />
            {/* the word exactly as drawn in the logo (open A with its dot, gold X), not typed in a font */}
            <img className="brand-word" src="/brand/candrix-wordmark.svg" alt="Candrix" width="122" height="15" />
          </Link>
          <ul className="nav-links">
            {LINKS.map(([id, label]) => (
              <li key={id}>
                <a href={`/#${id}`} onClick={go(id)} className={active === id ? 'active' : ''}>
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a href="/company-profile.html">Profile</a>
            </li>
          </ul>
          <a className="btn btn-dark nav-cta" href="/#contact" onClick={go('contact')}>
            Start a project <Arrow />
          </a>
          <button className="nav-toggle" aria-label="Menu" onClick={() => setOpen((o) => !o)}>
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>
      <nav className={`mobile-menu ${open ? 'open' : ''}`} aria-label="Mobile">
        {LINKS.map(([id, label]) => (
          <a key={id} href={`/#${id}`} onClick={go(id)}>
            {label}
          </a>
        ))}
        <a href="/company-profile.html">Company profile</a>
        <a className="btn btn-gold" href="/#contact" onClick={go('contact')}>
          Start a project
        </a>
      </nav>
    </>
  );
}
