import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { CaseHero, NextProject } from '../components/CaseParts.jsx';
import { Reveal, SplitLines, Stage, DeviceMockup, useLightbox } from '../components/ui.jsx';
import Icon from '../components/Icons.jsx';

function Shot({ src, full, alt, cap, wide, zoom, i }) {
  return (
    <Reveal as="figure" className={`shot ${wide ? 'wide' : ''}`} delay={(i % 2) * 0.08}>
      <div className="bar"><i /><i /><i /></div>
      <img src={src} alt={alt} loading="lazy" onClick={() => zoom(full || src.replace('-800', ''))} />
      <figcaption>{cap}</figcaption>
    </Reveal>
  );
}

/** Three phones that drift apart as you scroll past. */
function Phones({ phones }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const a = useTransform(p, [0, 1], [60, -60]);
  const b = useTransform(p, [0, 1], [-30, 30]);
  return (
    <div className="phones" ref={ref}>
      {phones.map(([src, alt], i) => (
        <motion.div className="phone-shot" key={src} style={{ y: i === 1 ? b : a }}>
          <img src={src} alt={alt} loading="lazy" />
        </motion.div>
      ))}
    </div>
  );
}

export default function ProductCase({ d }) {
  const [zoom, lightbox] = useLightbox();
  return (
    <>
      <CaseHero crumb={d.crumb} lines={d.lines} lead={d.lead}>
        <motion.div className="cs-hero-device" initial={{ opacity: 0, y: 60, scale: 0.94, filter: 'blur(12px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1.4, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}>
          <DeviceMockup desktop={d.heroDesktop} phone={d.heroPhone} alt={d.name} />
        </motion.div>
      </CaseHero>
      <div className="container">
        <Reveal className="facts-bar">{d.facts.map(([a, b]) => <div key={a}><span>{a}</span><strong>{b}</strong></div>)}</Reveal>
      </div>

      <Stage tone="light">
        <div className="container">
          <div className="section-head split">
            <div>
              <Reveal as="span" className="eyebrow">{d.problemEyebrow}</Reveal>
              <SplitLines className="display-m" lines={d.problemTitle} />
            </div>
            <Reveal as="p" className="lead">{d.problem}</Reveal>
          </div>
          <div className="features">
            {d.features.map(([ic, h, p], i) => (
              <Reveal className="feature" key={h} delay={(i % 3) * 0.08}>
                <span className="tile-icon"><Icon name={ic} /></span>
                <h4>{h}</h4>
                <p>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Stage>

      <Stage tone="ivory">
        <div className="container">
          <div className="section-head">
            <Reveal as="span" className="eyebrow">Screens</Reveal>
            <SplitLines className="display-m" lines={d.screensTitle} />
          </div>
          <Phones phones={d.phones} />
          <div className="shots">
            {d.shots.map(([src, alt, cap, wide], i) => <Shot key={src} src={src} alt={alt} cap={cap} wide={wide} zoom={zoom} i={i} />)}
          </div>
        </div>
      </Stage>

      <Stage tone="dark">
        <div className="container two-col">
          <div>
            <Reveal as="span" className="eyebrow">{d.techEyebrow}</Reveal>
            <SplitLines className="display-m" lines={d.techTitle} />
          </div>
          <div>
            <Reveal as="p" className="lead">{d.tech}</Reveal>
            <Reveal className="tags tags-lg">{d.stack.map((t) => <span key={t}>{t}</span>)}</Reveal>
          </div>
        </div>
      </Stage>
      <NextProject to={d.next[0]} title={d.next[1]} />
      {lightbox}
    </>
  );
}
