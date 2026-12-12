import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { CHARACTERS, buildRig } from './rig.js';
import { emotions, arm, body, perchPose, MODEL_HEIGHT } from './poses.js';

// A small transparent canvas with one or both founders' characters in it.
//   cast:  [{ who: 'mari' | 'candy', x, yaw }]  (x in model units, yaw in radians)
//   mode:  'leader' – waves when it first comes into view and when the visitor points at the card
//          'perch'  – the same, but sitting down with its legs swinging (on a shoulder in a photo);
//                     the seat is SEAT_LINE of the way down the canvas, so the page can line it up
//          'couple' – the two of them holding hands, glancing at each other now and then
// Nothing is loaded until the stage is close to the screen, and it only draws while it is visible.

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const scenes = new Map();
function loadScene(url) {
  if (!scenes.has(url)) scenes.set(url, loader.loadAsync(url).then((g) => g.scene));
  return scenes.get(url);
}

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

function mix(a, b, k) {
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = (a[key] || 0) * (1 - k) + (b[key] || 0) * k;
  return o;
}

// holding hands: the arm on the partner's side reaches across, the head leans in a little
// how far down the canvas the seat is, in perch mode (the legs hang below it)
const PERCH_BOTTOM = -0.36;
const PERCH_TOP = 1.06;
export const SEAT_LINE = PERCH_TOP / (PERCH_TOP - PERCH_BOTTOM);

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
      const perch = mode === 'perch';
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
    const wave = () => {
      for (const a of actors) if (a.name !== 'wave') play(a, 'wave', 2.4);
    };

    function frame() {
      const t = now();
      actors.forEach((a, i) => {
        if (a.until && t > a.until) play(a, 'calm');
        const e = t - a.since;
        let p;
        if (mode === 'couple') p = couplePose(a.x < 0 ? 'left' : 'right', t + i * 0.3);
        else if (mode === 'perch') p = perchWithArms(a.name, still ? 0 : t, e);
        else p = emotions[a.name](e, {});
        const k = smooth(e / 0.45);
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
      if (!visible || disposed) return;
      frame();
      raf = requestAnimationFrame(loop);
    }
    const kick = () => {
      if (!raf && visible && !still) raf = requestAnimationFrame(loop);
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
        cast.forEach((c, i) => {
          const rig = buildRig(loaded[i], CHARACTERS[c.who]);
          const place = new THREE.Group();
          place.position.x = c.x || 0;
          place.add(rig.holder);
          scene.add(place);
          actors.push({ rig, place, x: c.x || 0, yaw: c.yaw || 0, name: 'calm', since: 0, from: {}, last: {} });
        });
        size();
        wrap.classList.add('is-ready');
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

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host?.removeEventListener('pointerenter', onEnter);
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, [cast, mode, hoverHost]);

  return <div ref={wrapRef} className={`buddy-stage ${className}`} role={label ? 'img' : undefined} aria-label={label} />;
}
