import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { CHARACTERS, buildRig } from './rig.js';
import { emotions, arm, body, perchPose, hangPose, sitPose, dizzyPose, jumpUpPose, MODEL_HEIGHT } from './poses.js';

// A small transparent canvas with one or both founders' characters in it.
//   cast:  [{ who: 'mari' | 'candy', x, yaw }]  (x in model units, yaw in radians)
//   mode:  'leader' – waves when it first comes into view and when the visitor points at the card
//          'perch'  – the same, but sitting down with its legs swinging (on a shoulder in a photo);
//                     the seat is SEAT_LINE of the way down the canvas, so the page can line it up
//          'couple' – the two of them holding hands, glancing at each other now and then
// Nothing is loaded until the stage is close to the screen, and it only draws while it is visible.
//
// They can be picked up (mouse or finger): held by the back of the shirt they dangle and swing as the
// hand moves. Spin them round (or shake them) and stars start circling their heads. Let go anywhere:
// they land, cheer (or sit down dizzy, if they were spun), then jump back to where they belong.

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const scenes = new Map();
function loadScene(url) {
  if (!scenes.has(url)) scenes.set(url, loader.loadAsync(url).then((g) => g.scene));
  return scenes.get(url);
}

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function mix(a, b, k) {
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = (a[key] || 0) * (1 - k) + (b[key] || 0) * k;
  return o;
}

// how far down the canvas the seat is, in perch mode (the legs hang below it)
const PERCH_BOTTOM = -0.36;
const PERCH_TOP = 1.06;
export const SEAT_LINE = PERCH_TOP / (PERCH_TOP - PERCH_BOTTOM);
// where the hand holds it while it is carried: this far down the canvas (the back of the shirt)
const GRAB = 0.24;

// sitting, with the waving arm taken from the standing wave
const ARM_R = /^(shoulder|upperArm|foreArm|hand)R\./;
function perchWithArms(name, t, e) {
  const p = perchPose(t);
  if (name !== 'wave') return p;
  const w = emotions.wave(e, {});
  for (const k of Object.keys(p)) if (ARM_R.test(k)) delete p[k];
  for (const k of Object.keys(w)) if (ARM_R.test(k)) p[k] = w[k];
  return p;
}

// sitting on the floor, the head rolling round: legs and seat from sitPose, head and chest from dizzyPose
const DIZZY_KEYS = /^(head|chest)\.|^sway$/;
function sitDizzyPose(t) {
  const o = sitPose(1 + t);
  for (const k of Object.keys(o)) if (DIZZY_KEYS.test(k)) delete o[k];
  const d = dizzyPose(t);
  for (const k of Object.keys(d)) if (DIZZY_KEYS.test(k)) o[k] = d[k];
  return o;
}

// holding hands: the arm on the partner's side reaches across, the head leans in a little
function couplePose(side, e) {
  const o = {};
  const hold = side === 'left' ? 'L' : 'R'; // the character's own left is towards +x
  const other = hold === 'L' ? 'R' : 'L';
  const toward = side === 'left' ? 1 : -1;
  const breathe = Math.sin(e * 2.1);
  const swingHands = 0.04 * Math.sin(e * 1.6);
  arm(o, hold, { raise: 0.34 + swingHands, swing: 0.16, bend: 0.14 });
  arm(o, other, { raise: -0.03 + 0.01 * breathe, bend: 0.22 });
  // every few seconds they glance at each other
  const k = (e % 7) / 7;
  const glance = smooth((k - 0.55) / 0.08) * (1 - smooth((k - 0.82) / 0.08));
  body(o, { tilt: -toward * (0.06 + 0.05 * glance), turn: toward * (0.1 + 0.45 * glance), sway: 0.04 * Math.sin(e * 0.9) });
  return o;
}

const LINES = {
  grab: ['Whoa! 😲', 'Wheee! 🎈', 'Hey, my shirt! 😳', 'Put me down! 😄'],
  dizzy: ['So dizzy! 😵‍💫', 'Seeing stars! ✨', 'Whoa, my head! 😵‍💫'],
  land: ['Again! 😄', 'That was fun! 🎉', 'Hehe! 😄'],
  couple: ['Together! 💕', 'Hold on tight! 💕', 'Wheee! 💕'],
};

export default function BuddyStage({ cast, mode = 'leader', className = '', hoverHost, label }) {
  const wrapRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    let raf = 0;
    let visible = false;
    let disposed = false;
    let started = false;
    const actors = [];
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
    const viewH = MODEL_HEIGHT * (mode === 'couple' ? 1.12 : 1.1);
    const clock = { t0: performance.now() };
    const now = () => (performance.now() - clock.t0) / 1000;

    // being carried about: null, 'held', 'down' (let go, landed) or 'home' (jumping back)
    const drag = { phase: null, since: 0, angle: 0, swing: 0, vx: 0, spin: 0, spun: false, last: 0, heading: null, prevX: 0 };

    // a speech bubble and the dizzy stars, drawn over the canvas
    const bubble = document.createElement('span');
    bubble.className = 'buddy-say';
    const stars = document.createElement('span');
    stars.className = 'buddy-stars';
    stars.setAttribute('aria-hidden', 'true');
    stars.innerHTML = '<i>★</i><i>★</i><i>★</i>';
    const say = (text) => {
      bubble.textContent = text || '';
      bubble.classList.toggle('on', !!text);
    };

    scene.add(new THREE.HemisphereLight('#fff8ee', '#b9a990', 1.5));
    const key = new THREE.DirectionalLight('#fff4e6', 2.3);
    key.position.set(2.5, 4, 5);
    const fill = new THREE.DirectionalLight('#e8eef5', 0.8);
    fill.position.set(-4, 2, -2);
    scene.add(key, fill);

    function size() {
      const w = wrap.clientWidth || 1;
      const h = wrap.clientHeight || 1;
      renderer?.setSize(w, h, false);
      // sitting on a shoulder the legs hang below the seat; picked up it stands (dangles) in the frame
      const perch = mode === 'perch' && !drag.phase;
      const span = perch ? PERCH_TOP - PERCH_BOTTOM : viewH;
      const viewW = span * (w / h);
      camera.left = -viewW / 2;
      camera.right = viewW / 2;
      camera.top = perch ? PERCH_TOP : viewH - 0.02;
      camera.bottom = perch ? PERCH_BOTTOM : -0.02;
      camera.position.set(0, 0, 10);
      camera.updateProjectionMatrix();
    }

    // which pose each character is in, with a short cross-fade between poses
    const play = (a, name, hold = 0) => {
      if (a.name === name) return;
      a.from = a.last || {};
      a.name = name;
      a.since = now();
      a.until = hold ? a.since + hold : 0;
    };
    const playAll = (name, hold = 0) => actors.forEach((a) => play(a, name, hold));
    const wave = () => {
      if (drag.phase) return;
      for (const a of actors) if (a.name !== 'wave') play(a, 'wave', 2.4);
    };

    function poseFor(a, i, t, e) {
      switch (a.name) {
        case 'hang':
          return hangPose(t + i * 0.7, drag.angle);
        case 'cheer':
          return emotions.happy(e, {});
        case 'sitDizzy':
          return e < 0.8 ? sitPose(e) : sitDizzyPose(e - 0.8);
        case 'jump':
          return jumpUpPose(clamp(e / 0.8, 0, 1));
        default:
          if (mode === 'couple') return couplePose(a.x < 0 ? 'left' : 'right', t + i * 0.3);
          if (mode === 'perch') return perchWithArms(a.name, still ? 0 : t, e);
          return emotions[a.name](e, {});
      }
    }

    function frame() {
      const t = now();
      const dt = Math.min(0.05, Math.max(0, t - (drag.last || t)));
      drag.last = t;
      stepDrag(t, dt);
      actors.forEach((a, i) => {
        if (a.until && t > a.until) play(a, 'calm');
        const e = t - a.since;
        let p = poseFor(a, i, t, e);
        const k = smooth(e / 0.35);
        p = k < 1 ? mix(a.from, p, k) : p;
        a.last = p;
        a.rig.applyPose(p);
        a.place.position.y = (p.lift || 0) * MODEL_HEIGHT;
        a.place.rotation.y = a.yaw + (p.sway || 0);
      });
      renderer.render(scene, camera);
    }

    function loop() {
      raf = 0;
      if ((!visible && !drag.phase) || disposed) return;
      frame();
      raf = requestAnimationFrame(loop);
    }
    const kick = () => {
      if (!raf && (visible || drag.phase) && !still) raf = requestAnimationFrame(loop);
    };

    // ------------------------------------------------------------------ picking it up
    // While it is carried the stage leaves its card (which clips it) and follows the hand over the page.
    let home = null; // { parent, next, dx, dy } – where it lives, and its offset from its parent
    let down = null; // the pointer, while pressed
    const px = { x: 0, y: 0 };
    let landAt = null; // where it was let go
    let backFrom = null; // where the jump home starts

    const place = (x, y) => {
      wrap.style.left = `${x}px`;
      wrap.style.top = `${y}px`;
    };
    const homeRect = () => {
      const r = home.parent.getBoundingClientRect();
      return { x: r.left + home.dx, y: r.top + home.dy };
    };
    function lift() {
      const r = wrap.getBoundingClientRect();
      const pr = wrap.parentNode.getBoundingClientRect();
      home = { parent: wrap.parentNode, next: wrap.nextSibling, dx: r.left - pr.left, dy: r.top - pr.top };
      wrap.style.width = `${r.width}px`;
      wrap.style.height = `${r.height}px`;
      wrap.classList.add('is-carried');
      document.body.appendChild(wrap);
      drag.phase = 'held';
      drag.since = now();
      drag.angle = 0;
      drag.swing = 0;
      drag.vx = 0;
      drag.spin = 0;
      drag.spun = false;
      drag.heading = null;
      drag.prevX = px.x;
      place(px.x - r.width / 2, px.y - r.height * GRAB);
      playAll('hang');
      say(mode === 'couple' ? pick(LINES.couple) : pick(LINES.grab));
      size();
      kick();
    }
    function putBack() {
      if (!home) return;
      home.parent.insertBefore(wrap, home.next && home.next.parentNode === home.parent ? home.next : null);
      wrap.classList.remove('is-carried', 'is-sitting');
      for (const p of ['left', 'top', 'width', 'height', 'transform']) wrap.style[p] = '';
      home = null;
      drag.phase = null;
      stars.classList.remove('on');
      say('');
      playAll('calm');
      if (mode !== 'couple') wave();
      size();
    }

    function stepDrag(t, dt) {
      wrap.dataset.carry = drag.phase || '';
      if (!drag.phase) return;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (drag.phase === 'held') {
        // the hand moves the collar, the body swings under it
        const vx = (px.x - drag.prevX) / Math.max(dt, 1 / 120);
        drag.prevX = px.x;
        drag.vx = drag.vx * 0.6 + vx * 0.4;
        const want = clamp(-drag.vx / 1400, -0.7, 0.7);
        drag.swing += ((want - drag.angle) * 60 - drag.swing * 5) * dt;
        drag.angle = clamp(drag.angle + drag.swing * dt, -1, 1);
        place(px.x - w / 2, px.y - h * GRAB);
        wrap.style.transform = `rotate(${drag.angle.toFixed(3)}rad)`;
        // spun round (or shaken): the turning adds up, and slowly wears off
        drag.spin *= Math.exp(-dt / 3);
        if (drag.spin > 2.5 * Math.PI && !drag.spun) {
          drag.spun = true;
          stars.classList.add('on');
          say(pick(LINES.dizzy));
        }
      } else if (drag.phase === 'down') {
        // landed where it was let go: a short drop onto its feet, then a cheer or a dizzy sit
        const k = clamp((t - drag.since) / 0.25, 0, 1);
        drag.angle *= 0.8;
        wrap.style.transform = `rotate(${drag.angle.toFixed(3)}rad)`;
        place(landAt.x, landAt.y + k * h * 0.1);
        const wait = drag.spun ? 3.4 : 1.6;
        if (t - drag.since > wait) {
          drag.phase = 'home';
          drag.since = t;
          backFrom = { x: landAt.x, y: landAt.y + h * 0.1 };
          stars.classList.remove('on');
          wrap.classList.remove('is-sitting');
          say('');
          playAll('jump');
        }
      } else if (drag.phase === 'home') {
        // one big jump back to its place
        const k = clamp((t - drag.since) / 0.8, 0, 1);
        const to = homeRect();
        // back onto a shoulder: land standing on the seat, then sit down on it
        if (mode === 'perch') to.y -= h * (1 - SEAT_LINE);
        const u = smooth(clamp((k - 0.15) / 0.75, 0, 1));
        const arc = Math.sin(Math.PI * u) * Math.min(160, 60 + Math.hypot(to.x - backFrom.x, to.y - backFrom.y) * 0.25);
        place(backFrom.x + (to.x - backFrom.x) * u, backFrom.y + (to.y - backFrom.y) * u - arc);
        wrap.style.transform = '';
        if (k >= 1) putBack();
      }
    }

    const onDown = (e) => {
      if (!renderer || still || drag.phase) return;
      e.preventDefault();
      e.stopPropagation();
      // followed on the whole window: lifting it out of its card drops the pointer capture
      down = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      px.x = e.clientX;
      px.y = e.clientY;
    };
    const onMove = (e) => {
      if (!down || e.pointerId !== down.id) return;
      // how much the hand turns while it moves: round and round (or back and forth) makes it dizzy
      const mx = e.clientX - px.x;
      const my = e.clientY - px.y;
      if (drag.phase === 'held' && Math.hypot(mx, my) > 4) {
        const hd = Math.atan2(my, mx);
        if (drag.heading !== null) {
          const d = hd - drag.heading;
          drag.spin += Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
        }
        drag.heading = hd;
      }
      px.x = e.clientX;
      px.y = e.clientY;
      if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
        down.moved = true;
        lift();
      }
    };
    const onUp = (e) => {
      if (!down || e.pointerId !== down.id) return;
      const moved = down.moved;
      down = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (!moved) {
        wave(); // a tap: it waves back
        return;
      }
      drag.phase = 'down';
      drag.since = now();
      landAt = { x: parseFloat(wrap.style.left) || 0, y: parseFloat(wrap.style.top) || 0 };
      if (drag.spun) {
        wrap.classList.add('is-sitting');
        playAll('sitDizzy');
        say(pick(LINES.dizzy));
      } else {
        playAll('cheer');
        say(mode === 'couple' ? '💕' : pick(LINES.land));
      }
    };
    // touches on it stay with it: the page does not scroll while it is held
    const keepTouch = (e) => {
      if (e.type === 'touchmove' && down && e.cancelable) e.preventDefault();
    };

    async function start() {
      started = true;
      try {
        const loaded = await Promise.all(cast.map((c) => loadScene(CHARACTERS[c.who].url)));
        if (disposed) return;
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.setAttribute('aria-hidden', 'true');
        wrap.appendChild(renderer.domElement);
        wrap.appendChild(stars);
        wrap.appendChild(bubble);
        cast.forEach((c, i) => {
          const rig = buildRig(loaded[i], CHARACTERS[c.who]);
          const holder = new THREE.Group();
          holder.position.x = c.x || 0;
          holder.add(rig.holder);
          scene.add(holder);
          actors.push({ rig, place: holder, x: c.x || 0, yaw: c.yaw || 0, name: 'calm', since: 0, from: {}, last: {} });
        });
        size();
        wrap.classList.add('is-ready');
        if (!still) wrap.classList.add('can-drag');
        if (mode !== 'couple' && !still) wave();
        frame();
        kick();
      } catch {
        wrap.classList.add('is-failed');
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) start();
        visible = entry.isIntersecting && entry.intersectionRatio > 0;
        if (visible && renderer) kick();
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(wrap);
    const ro = new ResizeObserver(() => {
      if (!renderer) return;
      size();
      frame();
    });
    ro.observe(wrap);

    const host = hoverHost ? wrap.closest(hoverHost) : null;
    const onEnter = () => {
      if (renderer && !still) wave();
    };
    host?.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('touchmove', keepTouch, { passive: false });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host?.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      wrap.removeEventListener('touchmove', keepTouch);
      if (home) putBack();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      stars.remove();
      bubble.remove();
    };
  }, [cast, mode, hoverHost]);

  return <div ref={wrapRef} className={`buddy-stage ${className}`} role={label ? 'img' : undefined} aria-label={label} />;
}
