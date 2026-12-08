import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { SmoothScroll, useLenis, scrollToId } from './lib/smooth.jsx';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import LogoIntro from './three/LogoIntro.jsx';

const VocCase = lazy(() => import('./pages/VocCase.jsx'));
const ErpCase = lazy(() => import('./pages/ErpCase.jsx'));
const BuildPilotCase = lazy(() => import('./pages/BuildPilotCase.jsx'));

const TITLES = {
  '/': 'Candrix — Engineering Smarter Spaces',
  '/work/voc-port-conference-hall': 'Case Study: V.O.C. Port Conference Hall | Candrix',
  '/work/geo-attendance-erp': 'GPS Attendance & Workforce ERP | Candrix',
  '/work/buildpilot-ai-stock': 'BuildPilot: AI Stock & Work Progress | Candrix',
};

function RouteEffects() {
  const { pathname, hash } = useLocation();
  const lenis = useLenis();
  useEffect(() => {
    document.title = TITLES[pathname] || TITLES['/'];
    if (hash) {
      // Wait for the page (lazy chunk + images) to lay out, then glide; re-aim once in case layout shifted.
      const id = hash.slice(1);
      const t1 = setTimeout(() => scrollToId(lenis, id), 150);
      const t2 = setTimeout(() => scrollToId(lenis, id, { duration: 0.6 }), 1700);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
    if (lenis) { lenis.start(); lenis.scrollTo(0, { immediate: true, force: true }); }
    else window.scrollTo(0, 0);
  }, [pathname, hash, lenis]);
  return null;
}

export default function App() {
  return (
    <SmoothScroll>
      <RouteEffects />
      <LogoIntro />
      <Nav />
      <main>
        <Suspense fallback={<div className="page-fallback" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work/voc-port-conference-hall" element={<VocCase />} />
            <Route path="/work/geo-attendance-erp" element={<ErpCase />} />
            <Route path="/work/buildpilot-ai-stock" element={<BuildPilotCase />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </SmoothScroll>
  );
}
