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
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lenis = useLenis();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let last = 0;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 400 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (!lenis) return;
    open ? lenis.stop() : lenis.start();
  }, [open, lenis]);

  const go = (id) => (e) => {
    e.preventDefault();
    setOpen(false);
    if (pathname === '/') scrollToId(lenis, id);
    else navigate(`/#${id}`);
  };

  return (
    <>
      <header className={`nav ${scrolled ? 'scrolled' : ''} ${hidden && !open ? 'hidden' : ''} ${open ? 'open' : ''}`}>
        <div className="container-wide nav-inner">
          <Link className="brand" to="/" aria-label="Candrix home" onClick={() => setOpen(false)}>
            <img src="/brand/candrix-icon.svg" alt="" width="46" height="34" />
            <span className="brand-word">
              CANDRI<b>X</b>
            </span>
          </Link>
          <ul className="nav-links">
            {LINKS.map(([id, label]) => (
              <li key={id}>
                <a href={`/#${id}`} onClick={go(id)}>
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
