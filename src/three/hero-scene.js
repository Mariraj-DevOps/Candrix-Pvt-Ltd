// Hero: a floating "digital twin" of a smart building — glass floor plates with gold
// edges, a live data network running between floors, and the arc of the Candrix "C".
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const GOLD = new THREE.Color('#dec39c');
const GOLD_DEEP = new THREE.Color('#cba97c');
const CHAMPAGNE = new THREE.Color('#eedfc7');
const INK = new THREE.Color('#0d1311');

export function initHero(canvas, { reduceMotion }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(INK, 0.035);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  camera.position.set(0, 3.2, 22);

  // Lights
  scene.add(new THREE.AmbientLight('#8fa39a', 0.6));
  const key = new THREE.DirectionalLight('#ffe7c4', 2.2);
  key.position.set(6, 10, 8);
  scene.add(key);
  const rim = new THREE.PointLight('#cba97c', 60, 40, 2);
  rim.position.set(-6, 4, -4);
  scene.add(rim);

  const root = new THREE.Group();
  scene.add(root);

  /* ── Building: stacked glass floor plates ── */
  const building = new THREE.Group();
  root.add(building);
  const FLOORS = 11;
  const floors = [];
  const plateGeo = new THREE.BoxGeometry(4.2, 0.12, 4.2);
  const plateEdges = new THREE.EdgesGeometry(plateGeo);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#2b3a35',
    metalness: 0.2,
    roughness: 0.15,
    transparent: true,
    opacity: 0.55,
    clearcoat: 1,
    clearcoatRoughness: 0.2,
    emissive: '#1b2622',
  });
  const edgeMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.85 });
  const coreMat = new THREE.MeshStandardMaterial({ color: '#303c37', metalness: 0.6, roughness: 0.35 });

  for (let i = 0; i < FLOORS; i++) {
    const g = new THREE.Group();
    const taper = 1 - (i / FLOORS) * 0.28;
    const plate = new THREE.Mesh(plateGeo, glassMat);
    const edges = new THREE.LineSegments(plateEdges, edgeMat);
    g.add(plate, edges);
    g.scale.set(taper, 1, taper);
    g.position.y = i * 0.62;
    g.userData = { baseY: i * 0.62, i };
    building.add(g);
    floors.push(g);
  }
  // Service core + slender columns
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.9, FLOORS * 0.62, 0.9), coreMat);
  core.position.y = (FLOORS * 0.62) / 2 - 0.3;
  building.add(core);
  const colGeo = new THREE.CylinderGeometry(0.025, 0.025, FLOORS * 0.62, 6);
  const colMat = new THREE.MeshBasicMaterial({ color: GOLD_DEEP, transparent: true, opacity: 0.5 });
  for (const [x, z] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) {
    const c = new THREE.Mesh(colGeo, colMat);
    c.position.set(x * 0.86, (FLOORS * 0.62) / 2 - 0.3, z * 0.86);
    building.add(c);
  }
  // Antenna with a beacon — nod to the logo's signal mast
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 6), new THREE.MeshBasicMaterial({ color: CHAMPAGNE }));
  mast.position.set(0.9, FLOORS * 0.62 + 0.8, 0.9);
  building.add(mast);
  const beacon = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 10, 40), new THREE.MeshBasicMaterial({ color: CHAMPAGNE }));
  beacon.position.set(0.9, FLOORS * 0.62 + 2.05, 0.9);
  building.add(beacon);
  building.position.y = -3.2;

  /* ── IoT sensor nodes and data pulses between floors ── */
  const nodes = [];
  const nodeGeo = new THREE.SphereGeometry(0.06, 12, 12);
  const nodeMat = new THREE.MeshBasicMaterial({ color: CHAMPAGNE });
  for (let i = 0; i < FLOORS; i += 1) {
    const count = 3;
    for (let k = 0; k < count; k++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.1 + Math.random() * 0.6;
      const m = new THREE.Mesh(nodeGeo, nodeMat);
      m.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r);
      floors[i].add(m);
      nodes.push(m);
    }
  }
  const links = [];
  const linkMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.28 });
  const pulseGeo = new THREE.SphereGeometry(0.045, 8, 8);
  const pulseMat = new THREE.MeshBasicMaterial({ color: '#fff2dc' });
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  for (let i = 0; i < 26; i++) {
    const a = nodes[Math.floor(Math.random() * nodes.length)];
    const b = nodes[Math.floor(Math.random() * nodes.length)];
    if (a === b) continue;
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const line = new THREE.Line(geo, linkMat);
    building.add(line);
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    building.add(pulse);
    links.push({ a, b, line, pulse, t: Math.random(), speed: 0.15 + Math.random() * 0.35 });
  }

  /* ── The "C" arc: partial gold ring orbiting the building ── */
  const arcGeo = new THREE.TorusGeometry(5.4, 0.035, 12, 200, Math.PI * 1.45);
  const arc = new THREE.Mesh(arcGeo, new THREE.MeshBasicMaterial({ color: GOLD }));
  arc.rotation.set(Math.PI / 2.25, 0, 0.6);
  root.add(arc);
  const arc2 = new THREE.Mesh(
    new THREE.TorusGeometry(6.3, 0.012, 8, 200, Math.PI * 1.1),
    new THREE.MeshBasicMaterial({ color: CHAMPAGNE, transparent: true, opacity: 0.45 }),
  );
  arc2.rotation.set(Math.PI / 2.6, 0.3, 2.4);
  root.add(arc2);

  /* ── Dotted ground grid (fades with distance) ── */
  const gridPts = [];
  for (let x = -24; x <= 24; x += 0.8) for (let z = -24; z <= 24; z += 0.8) if (x * x + z * z < 24 * 24) gridPts.push(x, 0, z);
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPts, 3));
  const grid = new THREE.Points(gridGeo, new THREE.PointsMaterial({ color: GOLD_DEEP, size: 0.04, transparent: true, opacity: 0.45, sizeAttenuation: true }));
  grid.position.y = -3.6;
  root.add(grid);

  /* ── Floating dust ── */
  const dustCount = 520;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 40;
    dustPos[i * 3 + 1] = Math.random() * 16 - 4;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 30;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: CHAMPAGNE, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }));
  root.add(dust);

  /* ── Post-processing: soft bloom on the gold ── */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.6, 0.55);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ── Layout ── */
  let isMobile = false;
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    isMobile = w < 860;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    camera.fov = isMobile ? 46 : 34;
    camera.updateProjectionMatrix();
    root.position.x = isMobile ? 0 : 6.4;
    root.position.y = isMobile ? 2.6 : 0.4;
    root.scale.setScalar(isMobile ? 0.72 : 1);
  }
  resize();
  window.addEventListener('resize', resize);

  /* ── Interaction ── */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  });
  let scrollP = 0;
  window.addEventListener(
    'scroll',
    () => {
      scrollP = Math.min(1, window.scrollY / window.innerHeight);
    },
    { passive: true },
  );

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(canvas);

  const clock = new THREE.Clock();
  let intro = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    intro = Math.min(1, intro + dt * 0.45);
    const e = 1 - Math.pow(1 - intro, 4);

    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;

    const motion = reduceMotion ? 0 : 1;
    building.rotation.y = -0.6 + t * 0.12 * motion + pointer.x * 0.25 + scrollP * 0.8;
    // Floors rise into place on load, then "explode" apart slightly as you scroll.
    floors.forEach((f) => {
      const { baseY, i } = f.userData;
      const spread = 1 + scrollP * 0.6 + Math.sin(t * 0.8 + i * 0.5) * 0.015 * motion;
      f.position.y = baseY * spread * e - (1 - e) * (2 + i * 0.4);
      f.rotation.y = Math.sin(t * 0.3 + i * 0.4) * 0.03 * motion;
    });
    for (const l of links) {
      l.a.getWorldPosition(tmpA);
      l.b.getWorldPosition(tmpB);
      building.worldToLocal(tmpA);
      building.worldToLocal(tmpB);
      const p = l.line.geometry.attributes.position;
      p.setXYZ(0, tmpA.x, tmpA.y, tmpA.z);
      p.setXYZ(1, tmpB.x, tmpB.y, tmpB.z);
      p.needsUpdate = true;
      l.t = (l.t + dt * l.speed * motion) % 1;
      l.pulse.position.lerpVectors(tmpA, tmpB, l.t);
    }
    arc.rotation.z = 0.6 + t * 0.18 * motion;
    arc2.rotation.z = 2.4 - t * 0.1 * motion;
    beacon.scale.setScalar(1 + Math.sin(t * 3) * 0.15);
    dust.rotation.y = t * 0.01;
    grid.material.opacity = 0.45 * e;

    camera.position.x = pointer.x * 1.2;
    camera.position.y = 3.2 - pointer.y * 0.8 + scrollP * 1.5;
    camera.lookAt(root.position.x * 0.28, 1 + root.position.y * 0.5, 0);

    composer.render();
  }
  frame();
}
