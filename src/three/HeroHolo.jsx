import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { reduceMotion } from '../lib/smooth.jsx';

// Brand hologram palette: champagne gold from the logo, plus a luminous mint lifted from its forest green.
const GOLD = new THREE.Color('#e6c99a');
const GOLD_DEEP = new THREE.Color('#cba97c');
const MINT = new THREE.Color('#7fe0bd');
const BG = new THREE.Color('#08100d');

export const HOLO_SERVICES = [
  { id: '01', name: 'Smart Boardrooms & AV', stat: '22 seats · 1 iPad', floor: 3, practice: 'av' },
  { id: '02', name: 'Digital Twin', stat: 'Live 3D model', floor: 11, practice: 'twin' },
  { id: '03', name: 'IoT & Energy', stat: '24.1 °C · 68% occ.', floor: 7, practice: 'twin' },
  { id: '04', name: 'ERP & Mobile Apps', stat: 'GPS attendance', floor: 5, practice: 'soft' },
  { id: '05', name: 'Network & Cloud', stat: '1 Gbps · 99.98%', floor: 1, practice: 'infra' },
  { id: '06', name: '3D / BIM Progress', stat: 'Floor 9 · 72%', floor: 9, practice: 'twin' },
];

/** Glide to a practice card in the Services section. */
function openPractice(key) {
  const card = document.querySelector(`.practice-${key}`);
  const target = card?.closest('.stack-slot') || card || document.getElementById('services');
  const lenis = window.__lenis;
  if (lenis && target) { lenis.start(); lenis.scrollTo(target, { offset: -90, duration: 1.6, force: true }); }
  else target?.scrollIntoView({ behavior: 'smooth' });
}

const FLOORS = 16;
const FH = 0.5; // floor height
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function circlePoints(r, seg = 160, y = 0, from = 0, to = Math.PI * 2) {
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const a = from + (to - from) * (i / seg);
    pts.push(Math.cos(a) * r, y, Math.sin(a) * r);
  }
  return pts;
}

function softDot() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,0.75)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glassMaterial(color, opacity) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: color.clone() }, uOpacity: { value: opacity }, uLift: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        vY = (modelMatrix * vec4(position, 1.0)).y;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity; uniform float uLift;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        float f = pow(1.0 - abs(dot(vN, vV)), 2.2);
        float scan = 0.5 + 0.5 * sin(vY * 40.0);
        float a = uOpacity * (0.12 + 0.88 * f) * (0.7 + 0.3 * scan) + uLift * 0.07;
        gl_FragColor = vec4(uColor * (0.45 + 0.6 * f), a);
      }`,
  });
}

/**
 * "Stark lab" hologram: a twisting smart tower rising floor by floor on a projector platform,
 * scanned for progress, with Candrix's services orbiting it as live callouts.
 */
export default function HeroHolo({ className = '' }) {
  const mount = useRef(null);
  const labels = useRef([]);
  const hint = useRef(null);

  useEffect(() => {
    const el = mount.current;
    const canvasHost = el.querySelector('.holo-canvas');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      // no WebGL on this device right now: leave the hero without the hologram instead of breaking the page
      el.classList.add('holo-off');
      return undefined;
    }
    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(BG, 1);
    canvasHost.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(BG, 0.035);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
    const world = new THREE.Group();
    scene.add(world);
    const spin = new THREE.Group(); // everything that slowly turns
    world.add(spin);

    const lineMats = [];
    const lineMat = (color, width, opacity = 1, dashed = false, extra = {}) => {
      const m = new LineMaterial({
        color, linewidth: width, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending,
        dashed, dashSize: 0.18, gapSize: 0.12, worldUnits: false, ...extra,
      });
      lineMats.push(m);
      return m;
    };
    const ring = (r, color, width, opacity, dashed = false, y = 0, from, to) => {
      const g = new LineGeometry();
      g.setPositions(circlePoints(r, 220, y, from, to));
      const l = new Line2(g, lineMat(color, width, opacity, dashed));
      l.computeLineDistances();
      return l;
    };

    // ---------- projector platform ----------
    const platform = new THREE.Group();
    platform.scale.setScalar(0.78);
    world.add(platform);
    const pr = [
      [2.4, GOLD, 2.0, 0.95], [3.1, GOLD_DEEP, 1.2, 0.6, true], [4.3, MINT, 1.1, 0.45],
      [5.6, GOLD, 1.4, 0.5, true], [7.2, GOLD_DEEP, 1, 0.25],
    ];
    const rings = pr.map(([r, c, w, o, d]) => { const l = ring(r, c, w, o, d); platform.add(l); return l; });
    // rotating arcs and tick bands
    const arcs = new THREE.Group();
    [[3.6, 0, 1.6], [3.6, 2.4, 3.6], [3.6, 4.4, 5.6], [6.3, 0.6, 2.2], [6.3, 3.4, 5.2]].forEach(([r, a, b], i) =>
      arcs.add(ring(r, i < 3 ? GOLD : MINT, 2.6, 0.85, false, 0.01, a, b)));
    platform.add(arcs);
    const tickPos = [];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const r0 = 4.9, r1 = i % 10 === 0 ? 5.25 : 5.05;
      tickPos.push(Math.cos(a) * r0, 0, Math.sin(a) * r0, Math.cos(a) * r1, 0, Math.sin(a) * r1);
    }
    const tg = new LineSegmentsGeometry().setPositions(tickPos);
    const ticks = new LineSegments2(tg, lineMat(GOLD, 1.2, 0.7));
    platform.add(ticks);
    // radial spokes + floor disc glow
    const spokes = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      spokes.push(Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4, Math.cos(a) * 7.2, 0, Math.sin(a) * 7.2);
    }
    platform.add(new LineSegments2(new LineSegmentsGeometry().setPositions(spokes), lineMat(GOLD_DEEP, 0.8, 0.18)));
    const discMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uT; varying vec2 vUv;
        void main(){
          float d = length(vUv - 0.5) * 2.0;
          if (d > 1.0) discard;
          float core = pow(1.0 - d, 2.5);
          float wave = smoothstep(0.035, 0.0, abs(fract(d - uT * 0.3) - 0.5) - 0.46);
          vec3 c = mix(vec3(0.50, 0.88, 0.74), vec3(0.90, 0.79, 0.60), d);
          gl_FragColor = vec4(c, core * 0.07 + wave * 0.12 * (1.0 - d));
        }`,
    });
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), discMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = -0.01;
    platform.add(disc);

    // ---------- the tower ----------
    const tower = new THREE.Group();
    spin.add(tower);
    const floors = [];
    const edgeMatGold = lineMat(GOLD, 1.5, 0.95);
    for (let i = 0; i < FLOORS; i++) {
      const taper = 1 - i * 0.022;
      const w = 2.3 * taper, d = 2.3 * taper;
      const box = new THREE.BoxGeometry(w, FH * 0.9, d);
      const glass = new THREE.Mesh(box, glassMaterial(i % 4 === 3 ? MINT : GOLD_DEEP, 0.16));
      const edges = new LineSegments2(
        new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(box)),
        i % 4 === 3 ? lineMat(MINT, 1.4, 0.95) : edgeMatGold,
      );
      // slab (floor plate) outline, a touch wider
      const slab = new THREE.BoxGeometry(w + 0.18, 0.03, d + 0.18);
      const slabEdges = new LineSegments2(new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(slab)), lineMat(GOLD, 1, 0.55));
      slabEdges.position.y = -FH * 0.47;
      const f = new THREE.Group();
      f.add(glass, edges, slabEdges);
      f.position.y = FH * 0.5 + i * FH;
      f.rotation.y = i * 0.075; // the gentle twist reads as "modern tower"
      f.userData = { glass, base: f.position.y, i };
      tower.add(f);
      floors.push(f);
    }
    // vertical mullions on the facade as thin mint lines
    const mull = [];
    for (let i = 0; i < FLOORS; i++) {
      const taper = 1 - i * 0.022, h = 1.15 * taper, y0 = i * FH, y1 = y0 + FH * 0.9, rot = i * 0.075;
      for (let k = -2; k <= 2; k++) {
        const x = (k / 2.5) * h;
        const c = Math.cos(rot), s = Math.sin(rot);
        // front + right faces
        mull.push(x * c + h * s, y0, -x * s + h * c, x * c + h * s, y1, -x * s + h * c);
        mull.push(h * c + x * s, y0, -h * s + x * c, h * c + x * s, y1, -h * s + x * c);
      }
    }
    tower.add(new LineSegments2(new LineSegmentsGeometry().setPositions(mull), lineMat(MINT, 0.7, 0.28)));
    // spire + beacon
    const topY = FLOORS * FH;
    const spireG = new LineGeometry();
    spireG.setPositions([0, topY, 0, 0, topY + 1.5, 0]);
    tower.add(new Line2(spireG, lineMat(GOLD, 1.6, 0.9)));
    const dot = softDot();
    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: MINT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    beacon.position.set(0, topY + 1.55, 0);
    beacon.scale.setScalar(0.55);
    tower.add(beacon);
    const waves = [0, 1, 2].map((k) => {
      const w = ring(0.4, MINT, 1.4, 0.8, false, 0);
      w.position.y = topY + 1.5;
      w.userData.k = k;
      tower.add(w);
      return w;
    });

    // progress scanner: a glowing frame that climbs the tower
    const scanG = new LineGeometry();
    const sq = 1.7;
    scanG.setPositions([-sq, 0, -sq, sq, 0, -sq, sq, 0, sq, -sq, 0, sq, -sq, 0, -sq]);
    const scanner = new Line2(scanG, lineMat(MINT, 2.4, 1));
    tower.add(scanner);
    const scanPlane = new THREE.Mesh(new THREE.PlaneGeometry(sq * 2, sq * 2), new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    scanPlane.rotation.x = -Math.PI / 2;
    scanner.add(scanPlane);

    // ---------- orbiting service nodes ----------
    const nodes = new THREE.Group();
    spin.add(nodes);
    const nodeObjs = HOLO_SERVICES.map((s, i) => {
      const a = (i / HOLO_SERVICES.length) * Math.PI * 2 + 0.4;
      const r = 4.6 + (i % 2) * 0.9;
      const y = s.floor * FH + 0.3;
      const p = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      const g = new THREE.Group();
      g.position.copy(p);
      const oct = new LineSegments2(
        new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.2))),
        lineMat(i % 2 ? MINT : GOLD, 1.4, 1),
      );
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: i % 2 ? MINT : GOLD, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }));
      glow.scale.setScalar(0.55);
      g.add(oct, glow);
      nodes.add(g);
      // a data link from the node into its floor, with a pulse travelling along it
      const anchor = new THREE.Vector3(Math.cos(a) * 1.1, y, Math.sin(a) * 1.1);
      const mid = p.clone().lerp(anchor, 0.5).add(new THREE.Vector3(0, 0.7, 0));
      const curve = new THREE.QuadraticBezierCurve3(p, mid, anchor);
      const lg = new LineGeometry();
      lg.setPositions(curve.getPoints(40).flatMap((v) => [v.x, v.y, v.z]));
      const link = new Line2(lg, lineMat(i % 2 ? MINT : GOLD, 1.1, 0.55, true));
      link.computeLineDistances();
      nodes.add(link);
      const pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      pulse.scale.setScalar(0.28);
      nodes.add(pulse);
      // orbit ring at that height (faint)
      const orbit = ring(r, GOLD_DEEP, 0.8, 0.14, true, y);
      nodes.add(orbit);
      return { g, oct, glow, curve, pulse, link, phase: Math.random(), heat: 0, pt: 0, sx: -1e4, sy: -1e4, front: false };
    });

    // ---------- rising data particles ----------
    const N = 420;
    const pg = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 3), spd = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, r = 1.4 + Math.random() * 6.5;
      pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.random() * 9; pos[i * 3 + 2] = Math.sin(a) * r;
      spd[i] = 0.15 + Math.random() * 0.5;
    }
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: dot, color: GOLD, size: 0.07, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    world.add(pts);

    // ---------- post: MSAA render target + soft bloom (no jagged "pixel" edges) ----------
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.4, 0.55);
    composer.addPass(bloom);
    let bloomBase = 0.55; // resting bloom; a tap surge adds to it
    composer.addPass(new OutputPass());

    let layout = { x: 0, scale: 1 };
    let glassScale = 1;
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
      bloom.setSize(w * dpr, h * dpr);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      lineMats.forEach((m) => m.resolution.set(w * dpr, h * dpr));
      // desktop: tower stands to the right of the headline; mobile: centred above it
      const wide = w / h > 1.05;
      layout = wide ? { x: 0, y: 0, dist: 23 } : { x: 0, y: 0, dist: 33 };
      // small screens: bloom spreads further at low resolution, so keep it gentle
      bloomBase = bloom.strength = wide ? 0.55 : 0.28;
      glassScale = wide ? 1 : 0.6;
      // shift the projection so the tower stands in the right half on desktop, centred on mobile
      if (wide) camera.setViewOffset(w, h, -w * 0.24, 0, w, h);
      else camera.clearViewOffset();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    // ---------- interaction: drag to spin, hover/tap nodes, tap the tower for a power surge ----------
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const hero = el.closest('.hero') || el;
    const ix = {
      yaw: 0, vel: 0, dragging: false, id: -1, lastX: 0, lastT: 0, downX: 0, downY: 0, moved: 0,
      px: -1e4, py: -1e4, hovered: -1, boost: 0, scan: 0, used: false,
    };
    const local = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const inZone = (x, y) => {
      if (x < 0 || y < 0 || x > el.clientWidth || y > el.clientHeight) return false;
      return el.clientWidth < 760 ? true : x > el.clientWidth * 0.4; // desktop: the tower side only
    };
    const markUsed = () => { if (!ix.used) { ix.used = true; hint.current?.classList.add('gone'); } };
    const onMove = (e) => {
      pointer.tx = (e.clientX / innerWidth) * 2 - 1; pointer.ty = (e.clientY / innerHeight) * 2 - 1;
      [ix.px, ix.py] = local(e);
      if (ix.dragging && e.pointerId === ix.id) {
        const now = performance.now();
        const d = ((e.clientX - ix.lastX) / Math.max(320, el.clientWidth)) * 5.5;
        ix.yaw += d;
        ix.vel = Math.max(-7, Math.min(7, d / Math.max(0.008, (now - ix.lastT) / 1000)));
        ix.lastX = e.clientX; ix.lastT = now;
        ix.moved = Math.max(ix.moved, Math.hypot(e.clientX - ix.downX, e.clientY - ix.downY));
        if (ix.moved > 6) markUsed();
      }
      const over = !ix.dragging && inZone(ix.px, ix.py) && !e.target.closest?.('a, button');
      hero.style.cursor = ix.dragging ? 'grabbing' : ix.hovered >= 0 && over ? 'pointer' : over ? 'grab' : '';
    };
    const onDown = (e) => {
      if (!started || e.button > 0 || e.target.closest?.('a, button, input, textarea, select')) return;
      const [x, y] = local(e);
      if (!inZone(x, y)) return;
      Object.assign(ix, { dragging: true, id: e.pointerId, lastX: e.clientX, lastT: performance.now(), downX: e.clientX, downY: e.clientY, moved: 0, vel: 0 });
      [ix.px, ix.py] = [x, y];
    };
    const onUp = (e) => {
      if (!ix.dragging || e.pointerId !== ix.id) return;
      ix.dragging = false;
      hero.style.cursor = '';
      if (e.type === 'pointercancel' || ix.moved > 8) return; // it was a drag (or the page scrolled)
      // a tap: open the nearest service node, or set off a surge through the tower
      [ix.px, ix.py] = local(e);
      const hit = pickNode(e.pointerType === 'touch' ? 48 : 34);
      markUsed();
      if (hit >= 0) openPractice(HOLO_SERVICES[hit].practice);
      else { ix.boost = 1; ix.vel += (Math.random() < 0.5 ? -1 : 1) * 2.2; }
    };
    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    hero.style.touchAction = 'pan-y'; // vertical swipes still scroll the page; sideways ones spin the tower

    // nearest node to the pointer in screen space (front-facing ones only)
    const pickNode = (radius) => {
      let best = -1, bd = radius;
      nodeObjs.forEach((n, i) => {
        if (!n.front) return;
        const d = Math.hypot(n.sx - ix.px, n.sy - ix.py);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    };
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const v = new THREE.Vector3();
    const clock = new THREE.Clock();
    let built = 0; // 0 → 1 as the tower assembles
    let started = !!window.__introDone;
    const onIntro = () => { started = true; };
    window.addEventListener('candrix:intro-done', onIntro);
    let raf = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (!started && rendered) { clock.getDelta(); return; }
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      if (started) built = Math.min(1, built + dt * (reduceMotion ? 10 : 0.42));
      const sc = Math.min(1, scrollY / innerHeight);

      // camera: gentle orbit + pointer parallax + slight dolly on scroll
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      world.position.set(layout.x, layout.y, 0);
      const camA = -0.5 + pointer.x * 0.18;
      const dist = layout.dist + sc * 4;
      camera.position.set(Math.sin(camA) * dist, 8.5 + pointer.y * -1.2 + sc * 3, Math.cos(camA) * dist);
      camera.lookAt(0, 4.3 + sc * 1.5, 0);

      // drag + inertia on top of the slow idle turn; a tap surge speeds everything up briefly
      if (!ix.dragging) { ix.yaw += ix.vel * dt; ix.vel *= Math.exp(-dt * 2.2); }
      ix.boost = Math.max(0, ix.boost - dt * 0.7);
      const surge = ix.boost * ix.boost;
      spin.rotation.y = t * 0.12 + ix.yaw;
      bloom.strength = bloomBase + surge * 0.7;
      ix.hovered = ix.dragging || ix.px < -1e3 ? -1 : pickNode(34);
      arcs.rotation.y = -t * 0.35;
      ticks.rotation.y = t * 0.08;
      rings[1].rotation.y = t * 0.2;
      rings[3].rotation.y = -t * 0.1;
      discMat.uniforms.uT.value = t;
      lineMats.forEach((m) => { if (m.dashed) m.dashOffset = -t * 0.6; });

      // floors rise into place one after another, then the scanner sweeps upward
      ix.scan += dt * 0.55 * (1 + surge * 4);
      const scanY = (ix.scan % (FLOORS * FH + 1.4)) - 0.4;
      floors.forEach((f) => {
        const k = smoothstep(f.userData.i / FLOORS * 0.85, f.userData.i / FLOORS * 0.85 + 0.15, built);
        f.position.y = f.userData.base + (1 - k) * 2.5;
        f.scale.setScalar(0.6 + 0.4 * k);
        f.visible = k > 0.001;
        f.userData.glass.material.uniforms.uOpacity.value = 0.16 * k * glassScale;
        const near = Math.max(0, 1 - Math.abs(f.position.y - scanY) / 0.7);
        f.userData.glass.material.uniforms.uLift.value = near;
      });
      scanner.position.y = scanY;
      scanner.visible = built > 0.95;
      scanner.material.opacity = 0.9 * smoothstep(0.95, 1, built);

      beacon.material.opacity = 0.6 + 0.4 * Math.sin(t * 3);
      waves.forEach((w) => {
        const p = (t * 0.5 + w.userData.k / 3) % 1;
        w.scale.setScalar(0.5 + p * 4);
        w.material.opacity = (1 - p) * 0.7 * built;
      });

      // particles drift upward
      const arr = pg.attributes.position.array;
      for (let i = 0; i < N; i++) {
        arr[i * 3 + 1] += spd[i] * dt * (1 + surge * 6);
        if (arr[i * 3 + 1] > 9) arr[i * 3 + 1] = 0;
      }
      pg.attributes.position.needsUpdate = true;

      // nodes: bob, spin, pulses, and project their HTML callouts onto the screen
      const w = el.clientWidth, h = el.clientHeight;
      nodeObjs.forEach((n, i) => {
        n.oct.rotation.y = t * 1.2 + i;
        n.oct.rotation.x = t * 0.7;
        n.g.position.y = HOLO_SERVICES[i].floor * FH + 0.3 + Math.sin(t * 1.3 + i) * 0.08;
        const hot = ix.hovered === i;
        n.heat += ((hot ? 1 : 0) - n.heat) * Math.min(1, dt * 10);
        n.g.scale.setScalar(1 + n.heat * 0.9 + surge * 0.3);
        n.glow.material.opacity = Math.min(1, 0.55 + 0.35 * Math.sin(t * 2 + i) + n.heat * 0.5);
        n.pt += dt * (0.45 + n.heat * 1.4 + surge * 1.5);
        const u = (n.pt + n.phase) % 1;
        n.curve.getPoint(u, n.pulse.position);
        const show = smoothstep(0.6, 1, built);
        n.pulse.material.opacity = show * Math.sin(u * Math.PI);
        n.link.material.opacity = Math.min(1, (0.55 + n.heat * 0.45) * show);
        n.g.visible = show > 0.01;
        const lab = labels.current[i];
        if (lab) {
          n.g.getWorldPosition(v);
          const depth = v.clone().sub(camera.position).length();
          v.project(camera);
          const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
          // fade callouts that swing behind the tower
          const towerDist = new THREE.Vector3(0, 4, 0).sub(camera.position).length();
          const front = depth < towerDist + 0.5 ? 1 : 0.28;
          lab.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          lab.style.opacity = (show * Math.max(front, n.heat)).toFixed(2);
          n.sx = x; n.sy = y; n.front = front > 0.5 && show > 0.5;
          lab.classList.toggle('hot', ix.hovered === i);
          lab.dataset.side = x > w - 260 ? 'l' : 'r';
        }
      });

      composer.render();
      rendered = true;
    };
    let rendered = false;
    frame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      hero.style.cursor = '';
      hero.style.touchAction = '';
      window.removeEventListener('candrix:intro-done', onIntro);
      scene.traverse((o) => {
        o.geometry?.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m?.dispose?.());
      });
      dot.dispose();
      rt.dispose();
      composer.dispose?.();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={mount} className={`holo ${className}`} aria-hidden="true">
      <div className="holo-canvas" />
      <div className="holo-hint" ref={hint}><i />Drag to spin · tap a service</div>
      <div className="holo-labels">
        {HOLO_SERVICES.map((s, i) => (
          <div className="holo-label" key={s.id} ref={(n) => (labels.current[i] = n)}>
            <i />
            <div>
              <span>{s.id}</span>
              <b>{s.name}</b>
              <small>{s.stat}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
