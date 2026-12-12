import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
// candrix-icon.svg re-traced into clean outlines (same coordinates, real holes, no hair-thin
// slits that break triangulation), so the 3D mark matches the flat logo exactly.
import svgSource from '../../brand/candrix-icon-3d.svg?raw';
import { reduceMotion } from '../lib/smooth.jsx';

const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Tell the rest of the page the intro has finished (once). */
function finishIntro() {
  if (window.__introDone) return;
  window.__introDone = true;
  document.documentElement.classList.add('intro-done');
  window.__lenis?.start();
  window.dispatchEvent(new Event('candrix:intro-done'));
}

// The mark's gold gradient (cxGoldIcon in candrix-icon.svg), mapped into the SVG's user space:
// tan at the bottom-left rising to cream at the top. Baked into vertex colours so the 3D gold
// carries both beiges exactly like the flat logo.
const GOLD_P1 = [2925, 3720], GOLD_P2 = [3525, 1725];
const GOLD_STOPS = [[0, '#C9A679'], [0.35, '#DABE96'], [0.75, '#EADBC2'], [1, '#EFE2CC']].map(([o, c]) => [o, new THREE.Color(c)]);
const goldAt = (x, y, out) => {
  const vx = GOLD_P2[0] - GOLD_P1[0], vy = GOLD_P2[1] - GOLD_P1[1];
  const t = Math.min(1, Math.max(0, ((x - GOLD_P1[0]) * vx + (y - GOLD_P1[1]) * vy) / (vx * vx + vy * vy)));
  for (let i = 1; i < GOLD_STOPS.length; i++) {
    const [o1, c1] = GOLD_STOPS[i], [o0, c0] = GOLD_STOPS[i - 1];
    if (t <= o1) return out.copy(c0).lerp(c1, (t - o0) / (o1 - o0));
  }
  return out.copy(GOLD_STOPS[GOLD_STOPS.length - 1][1]);
};

/** Extrude the Candrix mark from the real logo SVG: one group per piece, so it can assemble. */
function buildLogo(materials) {
  const { gold, goldSide, ink, inkSide } = materials;
  const data = new SVGLoader().parse(svgSource);
  const logo = new THREE.Group();
  const pieces = [];
  const tmp = new THREE.Color();
  data.paths.forEach((p) => {
    const fill = String(p.userData?.style?.fill || '');
    const isGold = /gold/i.test(fill) || p.color.r > 0.6; // #DEC39C in the 3D source
    SVGLoader.createShapes(p).forEach((shape) => {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      shape.getPoints(8).forEach((v) => {
        minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
        minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
      });
      const cy = (minY + maxY) / 2;
      const area = (maxX - minX) * (maxY - minY);
      if (cy > 3840 || area < 400) return; // keep the mark, drop the wordmark and specks
      const depth = isGold ? 120 : 100;
      // bevel kept INSIDE the outline (bevelOffset = -bevelSize) so the thin gaps stay open
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth, curveSegments: 28, bevelEnabled: true, bevelThickness: 10, bevelSize: 5, bevelOffset: -5, bevelSegments: 4,
      });
      if (isGold) {
        const pos = geo.attributes.position;
        const col = new Float32Array(pos.count * 3);
        for (let i = 0; i < pos.count; i++) { goldAt(pos.getX(i), pos.getY(i), tmp); tmp.toArray(col, i * 3); }
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      }
      geo.translate(0, 0, isGold ? -depth / 2 : -depth / 2 + 40);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, isGold ? [gold, goldSide] : [ink, inkSide]);
      const g = new THREE.Group();
      g.add(mesh);
      const c = new THREE.Vector3((minX + maxX) / 2, cy, 0);
      mesh.position.set(-c.x, -c.y, 0);
      g.position.copy(c);
      g.userData.area = area;
      pieces.push(g);
      logo.add(g);
    });
  });
  const box = new THREE.Box3().setFromObject(logo);
  const centre = box.getCenter(new THREE.Vector3());
  logo.position.set(-centre.x, -centre.y, 0);
  const holder = new THREE.Group();
  holder.add(logo);
  const S = 1 / 640;
  holder.scale.set(S, -S, S); // SVG y runs down
  return { holder, pieces };
}

/**
 * Loading screen: the mark assembles from flying pieces in the centre, then shrinks and
 * glides into the logo slot at the top-left of the navigation bar.
 */
export default function LogoIntro() {
  const [gone, setGone] = useState(reduceMotion);
  const overlay = useRef(null);
  const stage = useRef(null);
  const word = useRef(null);
  const flat = useRef(null);

  useEffect(() => {
    if (reduceMotion) { finishIntro(); return; }
    const el = stage.current;
    const ov = overlay.current;
    document.documentElement.classList.add('intro-running');
    // (SmoothScroll creates Lenis paused while this class is present; finishIntro() starts it.)
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      finishIntro(); // no WebGL: skip straight to the site
      setGone(true);
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping; // keeps brand hues (ACES washed the ink to grey)
    renderer.toneMappingExposure = 1.0;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 14);
    const key = new THREE.DirectionalLight(0xffffff, 0.75); // neutral light: keep the logo's own colours
    key.position.set(6, 7, 5);
    const rim = new THREE.DirectionalLight(0xffffff, 0.9);
    rim.position.set(-6, 2, -4);
    scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.35));

    const gold = new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setScalar(0.5), vertexColors: true, metalness: 0.1, roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.45, envMapIntensity: 0.25 });
    const goldSide = gold.clone(); goldSide.color = new THREE.Color().setScalar(0.34); // darker edges, same gradient
    const ink = new THREE.MeshStandardMaterial({ color: 0x121c18, roughness: 0.75, envMapIntensity: 0.03 });
    const inkSide = ink.clone(); inkSide.color = new THREE.Color(0x141b18);
    const { holder, pieces } = buildLogo({ gold, goldSide, ink, inkSide });
    const tilt = new THREE.Group();
    tilt.add(holder);
    scene.add(tilt);

    pieces.sort((a, b) => b.userData.area - a.userData.area);
    const rnd = (a, b) => a + Math.random() * (b - a);
    pieces.forEach((g, i) => {
      g.userData.home = g.position.clone();
      g.userData.from = new THREE.Vector3(g.position.x + rnd(-1, 1) * 5200, g.position.y + rnd(-1, 1) * 3600, rnd(-9000, 4000));
      g.userData.rot = new THREE.Euler(rnd(-2.6, 2.6), rnd(-2.6, 2.6), rnd(-1.5, 1.5));
      g.userData.delay = 0.15 + (i / Math.max(1, pieces.length - 1)) * 0.9;
    });
    const ASSEMBLE = 1.6;
    const ASSEMBLED_AT = 0.15 + 0.9 + ASSEMBLE; // ≈ 2.65 s
    const HOLD = 0.55; // admire the finished mark
    const FLY = 1.15;

    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight, false);
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.position.z = camera.aspect < 1 ? 14 / Math.max(0.55, camera.aspect) : 14;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let flight = null; // {dx, dy, k}
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      finishIntro();
      ov.classList.add('done');
      setTimeout(() => setGone(true), 450);
    };
    const skip = () => { if (!flight) startTime -= Math.max(0, ASSEMBLED_AT + HOLD - (performance.now() - startTime) / 1000) * 1000; };
    ov.addEventListener('click', skip);

    let startTime = performance.now();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = (performance.now() - startTime) / 1000;
      pieces.forEach((g) => {
        const u = Math.min(1, Math.max(0, (t - g.userData.delay) / ASSEMBLE));
        const k = easeOutExpo(u);
        g.position.lerpVectors(g.userData.from, g.userData.home, k);
        g.rotation.set(g.userData.rot.x * (1 - k), g.userData.rot.y * (1 - k), g.userData.rot.z * (1 - k));
        g.visible = u > 0;
      });
      // a turn into place while assembling, landing perfectly face-on so it matches the flat nav icon
      const settle = easeInOutCubic(Math.min(1, t / ASSEMBLED_AT));
      tilt.rotation.y = (1 - settle) * -0.9;
      tilt.rotation.x = (1 - settle) * 0.25;

      if (t > ASSEMBLED_AT - 0.4) word.current?.classList.add('on');
      if (!flight && t >= ASSEMBLED_AT + HOLD) {
        const target = document.getElementById('nav-mark')?.getBoundingClientRect();
        // The 3D mark is built from the same SVG as the flat logo, so project that SVG's
        // viewBox corners (2640,840)-(6720,3870) at the front face: that is exactly where the
        // flat <img> must sit to cover the render, and the box we fly onto the nav icon.
        const logo = holder.children[0];
        const toScreen = (x, y) => {
          const v = logo.localToWorld(new THREE.Vector3(x, y, 60)).project(camera);
          return [(v.x * 0.5 + 0.5) * el.clientWidth, (-v.y * 0.5 + 0.5) * el.clientHeight];
        };
        const [lx, ty] = toScreen(2640, 840), [rx, by] = toScreen(6720, 3870);
        const fw = rx - lx, fx = (lx + rx) / 2, fy = (ty + by) / 2;
        const fl = flat.current;
        if (fl) { fl.style.width = `${fw}px`; fl.style.left = `${lx}px`; fl.style.top = `${ty}px`; }
        if (target && target.width) {
          flight = { dx: target.left + target.width / 2 - fx, dy: target.top + target.height / 2 - fy, k: target.width / fw, t0: t };
          el.style.transformOrigin = `${fx}px ${fy}px`;
        } else flight = { dx: 0, dy: 0, k: 0.2, ox: 0, oy: 0, t0: t };
        ov.classList.add('flying');
        document.documentElement.classList.add('intro-flying');
        word.current?.classList.remove('on');
      }
      if (flight) {
        const u = easeInOutCubic(Math.min(1, (t - flight.t0) / FLY));
        const k = 1 + (flight.k - 1) * u;
        el.style.transform = `translate(${flight.dx * u}px, ${flight.dy * u}px) scale(${k})`;
        // cross-fade 3D -> true-colour flat mark over the first half of the glide
        const x = Math.min(1, (t - flight.t0) / (FLY * 0.5));
        renderer.domElement.style.opacity = String(1 - x);
        if (flat.current) flat.current.style.opacity = String(x);
        if (u >= 1) end();
      }
      renderer.render(scene, camera);
    };
    tick();
    const safety = setTimeout(end, 7000);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      window.removeEventListener('resize', resize);
      ov.removeEventListener('click', skip);
      document.documentElement.classList.remove('intro-running');
      scene.traverse((o) => o.geometry?.dispose());
      [gold, goldSide, ink, inkSide].forEach((m) => m.dispose());
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      window.__lenis?.start();
    };
  }, []);

  if (gone) return null;
  return (
    <div className="logo-intro" ref={overlay} aria-hidden="true">
      <div className="logo-intro-stage" ref={stage}>
        <img className="logo-intro-flat" ref={flat} src="/brand/candrix-icon.svg" alt="" />
      </div>
      <div className="logo-intro-word" ref={word}>
        <img className="logo-intro-wordmark" src="/brand/candrix-wordmark.svg" alt="" />
        <small>Engineering Smarter Spaces</small>
      </div>
    </div>
  );
}
