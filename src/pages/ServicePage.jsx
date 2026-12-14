import { Link } from 'react-router-dom';
import { useLenis, scrollToId } from '../lib/smooth.jsx';
import { motion } from 'motion/react';
import { usePageMeta } from '../lib/seo.js';
import { CaseHero, NextProject } from '../components/CaseParts.jsx';
import { Reveal, SplitLines, Stage, Arrow } from '../components/ui.jsx';
import Icon from '../components/Icons.jsx';
import Faq from '../components/Faq.jsx';
import Contact from '../components/Contact.jsx';
import { askAbout } from '../components/Services.jsx';
import { WorkCard, Approach } from './Home.jsx';
import { WORK } from '../data/content.js';
import { SERVICE_PAGES } from '../data/services.js';

/** One page per practice: what we do, how we work, the proof, common questions and a way to ask. */
export default function ServicePage({ s }) {
  usePageMeta({ path: s.path, title: s.seoTitle, description: s.description, image: s.image });
  const lenis = useLenis();
  const p = s.practice;
  const work = s.related.map((to) => WORK.find((w) => w.to === to)).filter(Boolean);
  const next = SERVICE_PAGES[(SERVICE_PAGES.indexOf(s) + 1) % SERVICE_PAGES.length];
  const ask = () => askAbout(p.services[0].ask, `I'd like to know more about ${s.nav.toLowerCase()}.`);

  return (
    <>
      <CaseHero crumb={s.nav} lines={s.lines} lead={s.lead} image={s.image} imageAlt={`${s.nav} by Candrix, Thoothukudi`} shade={s.shade} parent={['Services', '/#services']}>
        <motion.div className="hero-ctas" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <button className="btn btn-gold" onClick={ask}>Ask about this <Arrow /></button>
          <a className="btn btn-glass" href="#services-list" onClick={(e) => { e.preventDefault(); scrollToId(lenis, 'services-list'); }}>See the services</a>
        </motion.div>
      </CaseHero>
      <div className="container">
        <Reveal className="facts-bar">{s.facts.map(([a, b]) => <div key={a}><span>{a}</span><strong>{b}</strong></div>)}</Reveal>
      </div>

      <Stage id="services-list" tone="light">
        <div className="container">
          <div className="section-head split">
            <div>
              <Reveal as="span" className="eyebrow">{p.no} · {p.title}</Reveal>
              <SplitLines className="display-m" lines={s.introTitle} as="h2" />
            </div>
            <Reveal as="p" className="lead">{s.intro}</Reveal>
          </div>
          <div className="features">
            {p.services.map((x, i) => (
              <Reveal className="feature" key={x.name} delay={(i % 3) * 0.08}>
                <span className="tile-icon"><Icon name={x.icon} /></span>
                <h3 className="feature-h">{x.name}</h3>
                <p>{s.details[x.name]}</p>
                <p className="feature-idea"><span>Imagine</span> {x.idea}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Stage>

      <Stage tone="dark">
        <Approach />
      </Stage>

      {work.length > 0 && (
        <Stage tone="light">
          <div className="container">
            <div className="section-head">
              <Reveal as="span" className="eyebrow">Proof</Reveal>
              <SplitLines lines={['Work we have', 'already delivered.']} className="display-m" />
            </div>
            <div className="work-list">{work.map((w, i) => <WorkCard key={w.to} w={w} i={i} />)}</div>
          </div>
        </Stage>
      )}

      <Stage tone="ivory">
        <Faq items={s.faq} lines={[`${s.nav}:`, 'your questions.']} />
        <div className="container faq-more">
          <Reveal as="p">
            Also from Candrix:{' '}
            {SERVICE_PAGES.filter((o) => o !== s).map((o, i, a) => (
              <span key={o.key}><Link to={o.path}>{o.nav}</Link>{i < a.length - 1 ? ' · ' : ''}</span>
            ))}
          </Reveal>
        </div>
      </Stage>

      <Stage id="contact" tone="forest">
        <Contact />
      </Stage>
      <NextProject to={next.path} title={next.nav} label="Next service" />
    </>
  );
}
