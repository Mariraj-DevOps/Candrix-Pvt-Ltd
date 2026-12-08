import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import HeroLogo3D from '../three/HeroLogo3D.jsx';
import Services from '../components/Services.jsx';
import Leadership from '../components/Leadership.jsx';
import Contact from '../components/Contact.jsx';
import { Reveal, SplitLines, Stage, DuoDoors, Counter, DeviceMockup, Arrow, ease } from '../components/ui.jsx';
import { HERO_STATS, MARQUEE, WORK, PROCESS, WHY } from '../data/content.js';
import { useLenis, scrollToId, reduceMotion } from '../lib/smooth.jsx';

function Hero() {
  const [assembled, setAssembled] = useState(reduceMotion);
  const [ready, setReady] = useState(reduceMotion);
  const lenis = useLenis();

  useEffect(() => {
    if (ready) return;
    window.__lenis?.stop();
    const fallback = setTimeout(() => setReady(true), 5000);
    return () => clearTimeout(fallback);
  }, [ready]);
  useEffect(() => {
    if (!assembled) return;
    const t = setTimeout(() => setReady(true), 900);
    return () => clearTimeout(t);
  }, [assembled]);
  useEffect(() => {
    if (ready) (lenis || window.__lenis)?.start();
  }, [ready, lenis]);

  const show = (d) => ({
    initial: { opacity: 0, y: 30, filter: 'blur(10px)' },
    animate: ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {},
    transition: { duration: 1.1, ease, delay: d },
  });

  return (
    <section className={`hero ${ready ? 'ready' : 'intro'}`} id="top">
      <div className="hero-glow" />
      <div className="container-wide hero-grid">
        <div className="hero-copy">
          <motion.span className="eyebrow" {...show(0)}>Engineering Smarter Spaces</motion.span>
          <h1 className="hero-title">
            {['Rooms, buildings', '& software that', <><em>think</em> with you.</>].map((l, i) => (
              <span className="line" key={i}>
                <motion.span initial={{ y: '110%' }} animate={ready ? { y: '0%' } : {}} transition={{ duration: 1.2, ease, delay: 0.1 + i * 0.09 }}>
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="lead" {...show(0.4)}>
            Candrix designs, builds and supports smart boardrooms, AV and network systems, digital twins of buildings, and the software
            that runs them, all from one team.
          </motion.p>
          <motion.div className="hero-ctas" {...show(0.5)}>
            <a className="btn btn-dark" href="#work" onClick={(e) => { e.preventDefault(); scrollToId(lenis, 'work'); }}>
              See our work <Arrow />
            </a>
            <a className="btn btn-ghost" href="#contact" onClick={(e) => { e.preventDefault(); scrollToId(lenis, 'contact'); }}>
              Talk to us
            </a>
          </motion.div>
          <motion.dl className="hero-stats" {...show(0.65)}>
            {HERO_STATS.map((s) => (
              <div key={s.label}>
                <dt>{ready ? <Counter to={s.n} suffix={s.suffix} /> : `0${s.suffix}`}</dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
        <div className="hero-visual">
          <HeroLogo3D onAssembled={() => setAssembled(true)} />
          <div className={`intro-word ${assembled && !ready ? 'on' : ''}`}>
            <b>CANDRI<span>X</span></b>
            <small>Engineering Smarter Spaces</small>
          </div>
        </div>
      </div>
      <motion.div className="scroll-cue" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1 }}>
        <span>Scroll</span>
        <i />
      </motion.div>
    </section>
  );
}

function Marquee() {
  const row = [...MARQUEE, ...MARQUEE];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {row.map((m, i) => (
          <span key={i}>
            {m}
            <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  );
}

function Manifesto() {
  return (
    <div className="container manifesto">
      <Reveal as="span" className="eyebrow">Who we are</Reveal>
      <Reveal as="p" className="manifesto-text" blur={16}>
        Most buildings are full of systems that never talk to each other. We connect <em>the room</em>, <em>the building</em> and{' '}
        <em>the software</em>, so the people inside get a space that simply works.
      </Reveal>
      <div className="manifesto-stats">
        {[
          [21, 'retractable displays, all fed over the network from one source'],
          [9, 'ceiling speakers tuned to the room, with no echo and no feedback'],
          [1, 'iPad runs the whole hall: displays, sources, camera and volume'],
        ].map(([n, l], i) => (
          <Reveal key={l} className="mstat" delay={i * 0.1}>
            <span className="mstat-n"><Counter to={n} /></span>
            <span>{l}</span>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function WorkCard({ w, i }) {
  return (
    <Reveal className={`work-card ${w.image ? 'is-photo' : 'is-app'}`} delay={i * 0.05}>
      <Link to={w.to} className="work-link">
        <div className="work-media">
          {w.image ? <img src={w.image} alt={w.title} loading="lazy" /> : <DeviceMockup desktop={w.desktop} phone={w.phone} alt={w.title} />}
        </div>
        <div className="work-body">
          <div className="tags">{w.tags.map((t) => <span key={t}>{t}</span>)}</div>
          <h3>{w.title}</h3>
          <p>{w.text}</p>
          <dl className="work-facts">
            {w.facts.map(([a, b]) => (
              <div key={b}><dt>{a}</dt><dd>{b}</dd></div>
            ))}
          </dl>
          <span className="link-arrow">{w.cta} <Arrow /></span>
        </div>
      </Link>
    </Reveal>
  );
}

function Work() {
  return (
    <div className="container">
      <div className="section-head">
        <Reveal as="span" className="eyebrow">Selected work</Reveal>
        <SplitLines lines={['Built, delivered,', 'in use every day.']} className="display" />
        <Reveal as="p" className="lead">One flagship hall for a major port authority, and two field-tested software platforms. Each one is documented in full.</Reveal>
      </div>
      <div className="work-list">
        {WORK.map((w, i) => <WorkCard key={w.to} w={w} i={i} />)}
      </div>
    </div>
  );
}

function Approach() {
  return (
    <div className="container">
      <div className="section-head">
        <Reveal as="span" className="eyebrow">How we work</Reveal>
        <SplitLines lines={['From a sketch on a floor plan', 'to a room your staff love.']} className="display" />
      </div>
      <ol className="process">
        {PROCESS.map(([t, d], i) => (
          <Reveal as="li" key={t} delay={i * 0.08}>
            <span className="process-no">0{i + 1}</span>
            <h4>{t}</h4>
            <p>{d}</p>
          </Reveal>
        ))}
      </ol>
      <div className="why">
        {WHY.map(([t, d], i) => (
          <Reveal key={t} className="why-card" delay={(i % 3) * 0.08}>
            <h4>{t}</h4>
            <p>{d}</p>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Stage id="about" tone="light">
        <Manifesto />
      </Stage>
      <Stage id="services" tone="ivory">
        <Services />
      </Stage>
      <DuoDoors eyebrow="Selected work" title={<>Proof, not <em>promises</em>.</>} sub="A port authority’s conference hall and two platforms running on real sites." />
      <Stage id="work" tone="light">
        <Work />
      </Stage>
      <Stage id="approach" tone="dark">
        <Approach />
      </Stage>
      <Stage id="leadership" tone="ivory">
        <Leadership />
      </Stage>
      <Stage id="contact" tone="light">
        <Contact />
      </Stage>
    </>
  );
}
