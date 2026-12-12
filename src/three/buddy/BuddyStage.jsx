import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { CHARACTERS, buildRig } from './rig.js';
import { emotions, arm, body, perchPose, hangPose, sitPose, dizzyPose, jumpUpPose, walkPose, MODEL_HEIGHT } from './poses.js';

// A small transparent canvas with one or both founders' characters in it.
//   cast:  [{ who: 'mari' | 'candy', x, yaw }]  (x in model units, yaw in radians)
//   mode:  'leader' – waves when it first comes into view and when the visitor points at the card
//          'perch'  – sits with its legs swinging on a shoulder in a photo (the seat, which is also where
//                     its feet are when it stands, is SEAT_LINE of the way down the canvas)
//          'couple' – the two of them holding hands, glancing at each other now and then
//   roam:  (perch) every so often it stands up, walks off and sits somewhere else on its card: on the
//          name or one of the link buttons; later it moves on again, or back to the shoulder.
// Nothing is loaded until the stage is close to the screen, and it only draws while it is visible.
//
// They can be picked up (mouse or finger): held by the back of the shirt they dangle and swing as the
// hand moves. Spin them round (or shake them) and stars start circling their heads. Let go anywhere:
// they land, cheer (or sit down dizzy, if they were spun), then jump back to where they belong.
// Let go on or near their own photo and they jump straight back onto the shoulder.

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const scenes = new Map();
function loadScene(url) {
  if (!scenes.has(url)) scenes.set(url, loader.loadAsync(url).then((g) => g.scene));
  return scenes.get(url);
}

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const rand = (a, b) => a + Math.random() * (b - a);

function mix(a, b, k) {
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = (a[key] || 0) * (1 - k) + (b[key] || 0) * k;
  return o;
}

// perch mode frames the whole standing figure with room below the seat for the hanging legs
const PERCH_BOTTOM = -0.36;
const PERCH_TOP = 1.32;
export const SEAT_LINE = PERCH_TOP / (PERCH_TOP - PERCH_BOTTOM);
// where the hand holds it while it is carried: this far down the canvas (the back of the shirt)
const GRAB = { perch: 0.2, other: 0.24 };
const WALK_SPEED = 1.1; // model heights per second
const JUMP_TIME = 0.75;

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
};

// a point on top of one letter of an element's text (`at` = how far along the text), in page-view pixels
function letterTop(el, at) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let total = 0;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.data.trim()) continue;
    nodes.push(n);
    total += n.data.length;
  }
  if (!total) return null;
  let i = Math.floor(total * at);
  for (const n of nodes) {
    if (i < n.data.length) {
      let j = i;
      while (j < n.data.length - 1 && !/\S/.test(n.data[j])) j++;
      const range = document.createRange();
      range.setStart(n, j);
      range.setEnd(n, j + 1);
      const r = range.getBoundingClientRect();
      if (!r.width) return null;
      return { x: r.left + r.width / 2, y: r.top + r.height * 0.17 };
    }
    i -= n.data.length;
  }
  return null;
}

export default function BuddyStage({ cast, mode = 'leader', className = '', hoverHost, label, roam = false }) {
  const wrapRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const perch = mode === 'perch';
    let renderer;
    let raf = 0;
    let visible = false;
    let disposed = false;
    let started = false;
    let hovered = false;
    const actors = [];
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
    const viewH = MODEL_HEIGHT * (mode === 'couple' ? 1.12 : 1.1);
    const clock = { t0: performance.now() };
    const now = () => (performance.now() - clock.t0) / 1000;
    const grab = perch ? GRAB.perch : GRAB.other;

    // what it is doing besides its own pose:
    //   null      – at home (the shoulder, or its spot in the footer)
    //   'sitting' – sitting somewhere else on its card (roam)
    //   'walk'    – getting up, walking along and jumping across to a new seat (roam)
    //   'held' / 'down' (let go, landed) / 'home' (jumping back) – being carried about
    const drag = { phase: null, since: 0, angle: 0, swing: 0, vx: 0, spin: 0, spun: false, last: 0, heading: null, prevX: 0 };
    let rest = null; // the seat it sits on while 'sitting': { get() -> point }
    let walk = null;
    let walkPhase = 0;
    let faceYaw = null; // turned sideways while walking
    let nextMoveAt = 0;

    // a speech bubble and the dizzy stars, drawn over the canvas; only the body can be picked up
    const bubble = document.createElement('span');
    bubble.className = 'buddy-say';
    const stars = document.createElement('span');
    stars.className = 'buddy-stars';
    stars.setAttribute('aria-hidden', 'true');
    stars.innerHTML = '<i>★</i><i>★</i><i>★</i>';
    const hit = document.createElement('span');
    hit.className = 'buddy-hit';
    hit.setAttribute('aria-hidden', 'true');
    const say = (text) => {
      if (mode === 'couple') text = ''; // the pair in the footer say nothing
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
      if (drag.phase && drag.phase !== 'sitting') return;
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
          return jumpUpPose(clamp(e / JUMP_TIME, 0, 1));
        case 'walk':
          return walkPose(walkPhase);
        case 'stand':
          return emotions.calm(e, {});
        default:
          if (mode === 'couple') return couplePose(a.x < 0 ? 'left' : 'right', t + i * 0.3);
          if (perch) return perchWithArms(a.name, still ? 0 : t, e);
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
        const want = (faceYaw ?? a.yaw) + (p.sway || 0);
        a.turn = a.turn === undefined ? want : a.turn + (want - a.turn) * Math.min(1, dt * 10);
        a.place.rotation.y = a.turn;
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

    // ------------------------------------------------------------------ out of its card
    // Away from home the stage leaves its card (which clips it) and is placed over the page.
    let home = null; // { parent, next, dx, dy } – where it lives, and its offset from its parent
    let down = null; // the pointer, while pressed
    const px = { x: 0, y: 0 };
    let landAt = null; // where it was let go
    let backFrom = null; // where the jump home starts

    // positions are given in page-view pixels; the stage sits on the page, so it scrolls with it
    const place = (x, y) => {
      wrap.style.left = `${x + window.scrollX}px`;
      wrap.style.top = `${y + window.scrollY}px`;
    };
    const at = () => ({ x: parseFloat(wrap.style.left) - window.scrollX, y: parseFloat(wrap.style.top) - window.scrollY });
    // where the stage goes so its seat (or feet) is on a point
    const stageAt = (p) => ({ x: p.x - wrap.clientWidth / 2, y: p.y - SEAT_LINE * wrap.clientHeight });
    const homePoint = () => {
      const r = home.parent.getBoundingClientRect();
      return { x: r.left, y: r.top };
    };
    const homeRect = () => {
      if (perch) return stageAt(homePoint());
      const r = home.parent.getBoundingClientRect();
      return { x: r.left + home.dx, y: r.top + home.dy };
    };
    const isOut = () => wrap.parentNode === document.body;
    function detach() {
      if (isOut()) return;
      const r = wrap.getBoundingClientRect();
      const pr = wrap.parentNode.getBoundingClientRect();
      home = { parent: wrap.parentNode, next: wrap.nextSibling, dx: r.left - pr.left, dy: r.top - pr.top };
      wrap.style.width = `${r.width}px`;
      wrap.style.height = `${r.height}px`;
      wrap.classList.add('is-out');
      document.body.appendChild(wrap);
      place(r.left, r.top);
    }
    function putBack() {
      if (!home) return;
      home.parent.insertBefore(wrap, home.next && home.next.parentNode === home.parent ? home.next : null);
      wrap.classList.remove('is-out', 'is-carried', 'is-sitting');
      for (const p of ['left', 'top', 'width', 'height', 'transform']) wrap.style[p] = '';
      home = null;
      rest = null;
      faceYaw = null;
      drag.phase = null;
      stars.classList.remove('on');
      say('');
      playAll('calm');
      if (mode !== 'couple') wave();
      nextMoveAt = now() + rand(7, 11);
    }

    // ------------------------------------------------------------------ walking about its card
    function seats() {
      const card = wrap.closest('.leader') || home?.parent.closest('.leader');
      if (!card) return [];
      const list = [{ name: 'home' }];
      const h3 = card.querySelector('h3');
      if (h3) list.push({ name: 'name', get: () => letterTop(h3, 0.72) });
      card.querySelectorAll('.leader-links a').forEach((a, i) => {
        list.push({
          name: `link${i}`,
          get: () => {
            const r = a.getBoundingClientRect();
            return r.width ? { x: r.left + r.width / 2, y: r.top + 1 } : null;
          },
        });
      });
      return list;
    }
    function startWalk() {
      const here = drag.phase === 'sitting' ? rest?.name : 'home';
      const options = seats().filter((s) => s.name !== here && (s.name === 'home' || s.get()));
      if (!options.length) return;
      // from a spot on the card it often goes back to the shoulder
      const target = here !== 'home' && Math.random() < 0.35 ? options.find((s) => s.name === 'home') || pick(options) : pick(options.filter((s) => s.name !== 'home'));
      if (!target) return;
      detach();
      if (target.name === 'home') target.get = homePoint;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      const from = { x: at().x + w / 2, y: at().y + SEAT_LINE * h }; // the seat it gets up from
      const to = target.get();
      const dir = to.x >= from.x ? 1 : -1;
      const ppu = h / (PERCH_TOP - PERCH_BOTTOM);
      // walk along, then one jump across (up or down) to the new seat
      const jumpSpan = Math.min(Math.abs(to.x - from.x), 0.9 * ppu);
      const takeoff = to.x - dir * jumpSpan;
      const walkDur = Math.abs(takeoff - from.x) / (WALK_SPEED * ppu);
      walk = { target, from, dir, takeoff, ppu, t0: now(), tWalk: 0.45, tJump: 0.45 + walkDur, tLand: 0.45 + walkDur + JUMP_TIME };
      drag.phase = 'walk';
      rest = null;
      playAll('stand');
      say('');
      kick();
    }
    function stepWalk(t, dt) {
      const W = walk;
      const e = t - W.t0;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      const feet = (x, y) => place(x - w / 2, y - SEAT_LINE * h);
      if (e < W.tWalk) {
        // stands up where it sat
        feet(W.from.x, W.from.y);
      } else if (e < W.tJump) {
        if (actors[0]?.name !== 'walk') playAll('walk');
        faceYaw = W.dir * 1.25;
        const k = (e - W.tWalk) / Math.max(0.01, W.tJump - W.tWalk);
        walkPhase += (WALK_SPEED * W.ppu * dt * Math.PI) / (0.2 * W.ppu);
        feet(lerp(W.from.x, W.takeoff, k), W.from.y);
      } else if (e < W.tLand) {
        if (actors[0]?.name !== 'jump') playAll('jump');
        faceYaw = W.dir * 0.6;
        const k = (e - W.tJump) / JUMP_TIME;
        const u = smooth(clamp((k - 0.2) / 0.65, 0, 1));
        const to = W.target.get() || W.from;
        const rise = Math.max(0, W.from.y - to.y);
        const arc = 4 * u * (1 - u) * (0.32 * rise + 0.45 * W.ppu);
        feet(lerp(W.takeoff, to.x, u), lerp(W.from.y, to.y, u) - arc);
      } else {
        faceYaw = null;
        walk = null;
        if (W.target.name === 'home') {
          putBack();
          return;
        }
        drag.phase = 'sitting';
        rest = W.target;
        playAll('calm');
        nextMoveAt = t + rand(8, 13);
      }
    }

    // ------------------------------------------------------------------ picking it up
    function lift() {
      detach();
      wrap.classList.add('is-carried');
      wrap.classList.remove('is-sitting');
      drag.phase = 'held';
      drag.since = now();
      drag.angle = 0;
      drag.swing = 0;
      drag.vx = 0;
      drag.spin = 0;
      drag.spun = false;
      drag.heading = null;
      drag.prevX = px.x;
      walk = null;
      rest = null;
      faceYaw = null;
      place(px.x - wrap.clientWidth / 2, px.y - wrap.clientHeight * grab);
      playAll('hang');
      say(pick(LINES.grab));
      kick();
    }
    // let go on or near its own photo: straight back onto the shoulder
    function nearOwnPhoto() {
      const photo = home?.parent.closest('.leader-photo');
      if (!photo) return false;
      const r = photo.getBoundingClientRect();
      const pad = 60;
      return px.x > r.left - pad && px.x < r.right + pad && px.y > r.top - pad && px.y < r.bottom + pad;
    }
    function goHome(t) {
      drag.phase = 'home';
      drag.since = t;
      backFrom = at();
      stars.classList.remove('on');
      wrap.classList.remove('is-sitting', 'is-carried');
      wrap.style.transform = '';
      say('');
      playAll('jump');
    }

    function stepDrag(t, dt) {
      wrap.dataset.carry = drag.phase || '';
      if (!drag.phase) {
        if (roam && perch && !still && !hovered && !down && t > nextMoveAt) startWalk();
        return;
      }
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (drag.phase === 'walk') stepWalk(t, dt);
      else if (drag.phase === 'sitting') {
        // stays on its seat while the page moves; later it moves on
        const p = rest?.get();
        if (!p) {
          startWalk();
          return;
        }
        const s = stageAt(p);
        place(s.x, s.y);
        if (!hovered && !down && t > nextMoveAt) startWalk();
      } else if (drag.phase === 'held') {
        // the hand moves the collar, the body swings under it
        const vx = (px.x - drag.prevX) / Math.max(dt, 1 / 120);
        drag.prevX = px.x;
        drag.vx = drag.vx * 0.6 + vx * 0.4;
        const want = clamp(-drag.vx / 1400, -0.7, 0.7);
        drag.swing += ((want - drag.angle) * 60 - drag.swing * 5) * dt;
        drag.angle = clamp(drag.angle + drag.swing * dt, -1, 1);
        place(px.x - w / 2, px.y - h * grab);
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
        if (t - drag.since > (drag.spun ? 3.4 : 1.6)) goHome(t);
      } else if (drag.phase === 'home') {
        // one big jump back to its place
        const k = clamp((t - drag.since) / 0.8, 0, 1);
        const to = homeRect();
        const u = smooth(clamp((k - 0.15) / 0.75, 0, 1));
        const arc = Math.sin(Math.PI * u) * Math.min(160, 60 + Math.hypot(to.x - backFrom.x, to.y - backFrom.y) * 0.25);
        place(lerp(backFrom.x, to.x, u), lerp(backFrom.y, to.y, u) - arc);
        if (k >= 1) putBack();
      }
    }

    const onDown = (e) => {
      if (!renderer || still || (drag.phase && drag.phase !== 'sitting' && drag.phase !== 'walk')) return;
      e.preventDefault();
      e.stopPropagation();
      // followed on the whole window: lifting it out of its card drops the pointer capture
      down = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
      px.x = e.clientX;
      px.y = e.clientY;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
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
      const t = now();
      drag.since = t;
      landAt = at();
      if (drag.spun) {
        drag.phase = 'down';
        wrap.classList.add('is-sitting');
        playAll('sitDizzy');
        say(pick(LINES.dizzy));
      } else if (perch && nearOwnPhoto()) {
        goHome(t);
      } else {
        drag.phase = 'down';
        playAll('cheer');
        say(pick(LINES.land));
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
        wrap.appendChild(hit);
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
        nextMoveAt = now() + rand(6, 9);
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
      hovered = true;
      if (renderer && !still) wave();
    };
    const onLeave = () => {
      hovered = false;
    };
    host?.addEventListener('pointerenter', onEnter);
    host?.addEventListener('pointerleave', onLeave);
    hit.addEventListener('pointerdown', onDown);
    hit.addEventListener('touchmove', keepTouch, { passive: false });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host?.removeEventListener('pointerenter', onEnter);
      host?.removeEventListener('pointerleave', onLeave);
      hit.removeEventListener('pointerdown', onDown);
      hit.removeEventListener('touchmove', keepTouch);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (home) putBack();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      stars.remove();
      bubble.remove();
      hit.remove();
    };
  }, [cast, mode, hoverHost, roam]);

  return <div ref={wrapRef} className={`buddy-stage ${className}`} role={label ? 'img' : undefined} aria-label={label} />;
}
