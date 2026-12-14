import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ease, useBlur, SHARP } from './ui.jsx';
import { initBoardroom } from '../three/boardroom-scene.js';
import { reduceMotion } from '../lib/smooth.jsx';

export function CaseHero({ crumb, lines, lead, image, children, parent = ['Work', '/#work'], shade = false, imageAlt = '' }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const blur = useBlur(scrollYProgress, [0, 1], [0, 10]);
  return (
    <section className={`cs-hero ${image ? 'has-image' : ''} ${shade ? 'shade' : ''}`} ref={ref}>
      {image && (
        <motion.div className="cs-hero-bg" style={{ y, filter: blur }}>
          <motion.img src={image} alt={imageAlt} initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease }} />
        </motion.div>
      )}
      <div className="container">
        <motion.div className="breadcrumb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <Link to={parent[1]}>{parent[0]}</Link> <span>/</span> <span>{crumb}</span>
        </motion.div>
        <h1 className="display-xl">
          {lines.map((l, i) => (
            <span className="line" key={i}>
              <motion.span initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 1.2, ease, delay: 0.15 + i * 0.09 }}>
                {l}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p className="lead" initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: SHARP }} transition={{ duration: 1, delay: 0.5, ease }}>
          {lead}
        </motion.p>
        {children}
      </div>
    </section>
  );
}

export function NextProject({ to, title, label = 'Next project' }) {
  return (
    <Link className="next-project" to={to}>
      <span>{label}</span>
      <h2 className="display-l">{title} →</h2>
    </Link>
  );
}

export const STEPS = [
  ['01 · THE ROOM', '50 × 32 ft, 22 seats', 'A 32 ft boardroom table with a warm LED cove, the chairman at the head, and three 75-inch displays on the front wall.'],
  ['02 · DISPLAYS', '21 screens rise from the table', 'Motorised displays lift at the start of the meeting and retract flush afterwards. All of them are fed over the network from one source.'],
  ['03 · MICROPHONES', 'A microphone for every voice', 'Pop-up gooseneck mics with a Speak button and red talk light. FREE, FIFO and LIMIT modes, with chairman priority to mute every delegate.'],
  ['04 · SOUND', 'Nine ceiling speakers, tuned', 'A 100 V line with four speakers along each side and one behind the chairman, away from the mics, driven by a 240 W amplifier.'],
  ['05 · HYBRID', 'AV over IP, ready for Teams', 'Crestron DM-NVX carries video across a PoE+ network, an AI-tracking PTZ camera follows the speaker, and one iPad runs it all.'],
];

/** Scroll-driven 3D walkthrough of the hall. */
export function Boardroom3D() {
  const ref = useRef(null);
  useEffect(() => {
    try {
      return initBoardroom(ref.current, { reduceMotion });
    } catch {
      // no WebGL on this device right now: the walkthrough is left out, the rest of the page still works
      ref.current?.classList.add('room3d-off');
      return undefined;
    }
  }, []);
  return (
    <section className="room3d" ref={ref} aria-label="Interactive 3D model of the conference hall">
      <div className="room3d-stage">
        <canvas aria-hidden="true" />
        <div className="room3d-label"><span className="eyebrow">Explore the hall in 3D · scroll</span></div>
        <div className="room3d-progress" aria-hidden="true">{STEPS.map((s) => <i key={s[0]} />)}</div>
        <div className="room3d-overlay">
          <div className="container">
            <div className="room3d-steps">
              {STEPS.map(([n, h, p], i) => (
                <div className={`room3d-step ${i === 0 ? 'active' : ''}`} key={n}>
                  <span className="n">{n}</span>
                  <h3>{h}</h3>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
