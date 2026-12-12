import { useLayoutEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { LEADERS } from '../data/content.js';
import { Reveal, SplitLines } from './ui.jsx';
import BuddyStage, { SEAT_LINE } from '../three/buddy/BuddyStage.jsx';

// one cast list per character, made once so the stage is not rebuilt on every render
const CASTS = { mari: [{ who: 'mari', yaw: -0.35 }], candy: [{ who: 'candy', yaw: -0.35 }] };

// the photos are 960 × 1200, shown with object-fit: cover, anchored to the bottom
const PHOTO_W = 960;
const PHOTO_H = 1200;

// keeps the character's seat on the shoulder in the photo, however the photo is cropped
function useSeat(photoRef, seatRef, seat) {
  useLayoutEffect(() => {
    const box = photoRef.current;
    const pin = seatRef.current;
    if (!box || !pin || !seat) return undefined;
    const place = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      const s = Math.max(w / PHOTO_W, h / PHOTO_H);
      const left = (w - PHOTO_W * s) / 2 + seat[0] * PHOTO_W * s;
      const top = h - PHOTO_H * s + seat[1] * PHOTO_H * s;
      pin.style.left = `${left}px`;
      pin.style.top = `${top}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(box);
    return () => ro.disconnect();
  }, [photoRef, seatRef, seat]);
}

function Leader({ l, i }) {
  const photoRef = useRef(null);
  const seatRef = useRef(null);
  useSeat(photoRef, seatRef, l.buddySeat);
  return (
    <Reveal className="leader" delay={i * 0.12}>
      <div className="leader-photo" ref={photoRef}>
        <motion.img
          src={l.photo}
          alt={`${l.name}, ${l.role}`}
          loading="lazy"
          initial={{ scale: 1.15 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        />
        <span className="crest">{l.crest}</span>
        {l.buddy && (
          // a point on the shoulder; the character sits on it, legs hanging over the front
          <div className="leader-seat" ref={seatRef} style={{ '--seat': SEAT_LINE }}>
            <BuddyStage
              cast={CASTS[l.buddy]}
              mode="perch"
              roam
              hoverHost=".leader"
              className="leader-buddy"
              label={`${l.buddy === 'candy' ? 'Candy' : 'Mari'}, the 3D character of ${l.name}, sitting on the shoulder`}
            />
          </div>
        )}
      </div>
      <div className="leader-body">
        <span className="leader-role">{l.role}</span>
        <h3>{l.name}</h3>
        <blockquote>“{l.quote}”</blockquote>
        <p>{l.bio}</p>
        <div className="leader-links">
          <a href={`mailto:${l.email}`}>{l.email}</a>
          <a href={`tel:${l.tel}`}>{l.phone}</a>
          <a href={l.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={l.portfolio} target="_blank" rel="noreferrer">Portfolio</a>
        </div>
      </div>
    </Reveal>
  );
}

export default function Leadership() {
  return (
    <div className="container">
      <div className="section-head">
        <Reveal as="span" className="eyebrow">Leadership</Reveal>
        <SplitLines lines={['The people who', 'answer the phone.']} className="display" />
        <Reveal as="p" className="lead">Candrix is led by its founders, who are on site, in the code and on the call for every project we take on.</Reveal>
      </div>
      <div className="leaders">
        {LEADERS.map((l, i) => <Leader key={l.name} l={l} i={i} />)}
      </div>
    </div>
  );
}
