import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { SmoothScroll, useLenis, scrollToId } from './lib/smooth.jsx';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import LogoIntro from './three/LogoIntro.jsx';
import { SERVICE_PAGES } from './data/services.js';

const VocCase = lazy(() => import('./pages/VocCase.jsx'));
const ErpCase = lazy(() => import('./pages/ErpCase.jsx'));
const BuildPilotCase = lazy(() => import('./pages/BuildPilotCase.jsx'));
const ServicePage = lazy(() => import('./pages/ServicePage.jsx'));

function RouteEffects() {
  const { pathname, hash } = useLocation();
  const lenis = useLenis();
  useEffect(() => {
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
            {SERVICE_PAGES.map((s) => <Route key={s.key} path={s.path} element={<ServicePage s={s} />} />)}
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </SmoothScroll>
  );
}
