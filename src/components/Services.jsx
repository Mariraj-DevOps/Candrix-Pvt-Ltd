import { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { PRACTICES } from '../data/content.js';
import PracticeVisual from './PracticeVisuals.jsx';
import Icon from './Icons.jsx';
import { Reveal, SplitLines } from './ui.jsx';
import { reduceMotion } from '../lib/smooth.jsx';

/** Pre-fill the contact form with a service and glide down to it. */
export function askAbout(service, note) {
  window.dispatchEvent(new CustomEvent('candrix:ask', { detail: { service, note } }));
}

function PracticeCard({ p, index, total }) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const last = index === total - 1;
  // as the next card slides over, this one sinks back and softens
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, last ? 1 : 0.9]);
  const blur = useTransform(scrollYProgress, [0, 0.9], ['blur(0px)', last ? 'blur(0px)' : 'blur(5px)']);
  const dim = useTransform(scrollYProgress, [0, 1], [0, last ? 0 : 0.4]);
  const s = p.services[active];

  return (
    <div className="stack-slot" ref={ref} style={{ '--i': index }}>
      <motion.article className={`practice practice-${p.key}`} style={reduceMotion ? undefined : { scale, filter: blur }}>
        <div className="practice-copy">
          <span className="practice-no">{p.no} / 04</span>
          <h3>{p.title}</h3>
          <p>{p.lede}</p>
          <ul className="tiles" role="list">
            {p.services.map((x, i) => (
              <li key={x.name}>
                <button
                  className={`tile ${i === active ? 'on' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                >
                  <span className="tile-icon"><Icon name={x.icon} size={20} /></span>
                  <span className="tile-name">{x.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="practice-visual">
          <PracticeVisual kind={p.visual} />
          <div className="idea">
            <AnimatePresence mode="wait">
              <motion.div
                key={s.name}
                initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="idea-k">Imagine</span>
                <p>{s.idea}</p>
              </motion.div>
            </AnimatePresence>
            <button className="btn btn-gold idea-ask" onClick={() => askAbout(s.ask, `I'd like to know more about ${s.name}.`)}>
              Ask about this <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
        <motion.div className="practice-dim" style={{ opacity: dim }} />
      </motion.article>
    </div>
  );
}

export default function Services() {
  return (
    <div className="services container">
      <div className="section-head">
        <Reveal as="span" className="eyebrow">What we do</Reveal>
        <SplitLines lines={['Four practices.', 'One accountable team.']} className="display" />
        <Reveal as="p" className="lead" delay={0.1}>
          Eighteen services, organised so the same team that hangs the screens also writes the software and wires the network.
          Point at any service to picture it in your space, then ask us about it.
        </Reveal>
      </div>
      <div className="stack">
        {PRACTICES.map((p, i) => (
          <PracticeCard key={p.key} p={p} index={i} total={PRACTICES.length} />
        ))}
      </div>
    </div>
  );
}
