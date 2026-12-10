// Interactive 3D model of the V.O.C. Port conference hall, driven by scroll:
// 0 the room · 1 displays rise · 2 microphones rise · 3 ceiling audio · 4 AV-over-IP + hybrid.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';


const FT = 0.2; // 1 foot in scene units
const GOLD = '#dec39c';

function slideTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 576;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 1024, 576);
  bg.addColorStop(0, '#17221e');
  bg.addColorStop(1, '#2c3a34');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 576);
  g.strokeStyle = 'rgba(222,195,156,0.9)';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(150, 170, 70, Math.PI * 0.35, Math.PI * 1.85);
  g.stroke();
  g.fillStyle = '#eedfc7';
  g.font = '600 60px sans-serif';
  g.fillText('Board Meeting', 260, 160);
  g.fillStyle = 'rgba(238,223,199,0.6)';
  g.font = '32px sans-serif';
  g.fillText('Quarterly review · Hybrid session', 260, 214);
  const bars = [0.45, 0.62, 0.54, 0.78, 0.7, 0.9];
  bars.forEach((v, i) => {
    const grd = g.createLinearGradient(0, 520, 0, 520 - v * 220);
    grd.addColorStop(0, '#b8925f');
    grd.addColorStop(1, '#eedfc7');
    g.fillStyle = grd;
    g.fillRect(110 + i * 140, 520 - v * 220, 80, v * 220);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function initBoardroom(section, { reduceMotion }) {
  const canvas = section.querySelector('canvas');
  const steps = [...section.querySelectorAll('.room3d-step')];
  const ticks = [...section.querySelectorAll('.room3d-progress i')];

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // The room is static apart from the rising seat displays, so the 2048² soft shadow map is
  // only redrawn on frames where they move (same shadows, far less GPU work per frame).
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  let shadowDisplay = -1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0d1311');
  scene.fog = new THREE.Fog('#0d1311', 16, 34);
  const fill = new THREE.PointLight('#ffd9a0', 8, 12, 2);
  fill.position.set(0, 2.3, 0);
  scene.add(fill);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight('#f3e6d1', '#3a3a32', 1.6));
  const sun = new THREE.DirectionalLight('#fff1dc', 1.6);
  sun.position.set(3, 8, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 5;
  sun.shadow.camera.bottom = -5;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const ROOM_L = 50 * FT;
  const ROOM_W = 32 * FT;

  /* Floor */
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM_L + 2, ROOM_W + 2),
    new THREE.MeshStandardMaterial({ color: '#5b5850', roughness: 0.4, metalness: 0.1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  // Floor outline of the hall (50 ft × 32 ft)
  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(ROOM_L, 0.001, ROOM_W)),
    new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.35 }),
  );
  outline.position.y = 0.005;
  scene.add(outline);

  /* Walls (back wall with screens, two low side walls) */
  const wallMat = new THREE.MeshStandardMaterial({ color: '#3b2c22', roughness: 0.7 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, ROOM_W), wallMat);
  backWall.position.set(-ROOM_L / 2, 1.2, 0);
  backWall.receiveShadow = true;
  scene.add(backWall);
  const sideMat = new THREE.MeshStandardMaterial({ color: '#2e231c', roughness: 0.8, transparent: true, opacity: 0.9 });
  for (const s of [-1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(ROOM_L, 2.4, 0.06), sideMat);
    w.position.set(0, 1.2, (s * ROOM_W) / 2);
    w.receiveShadow = true;
    scene.add(w);
  }
  // Wood slat accents on the side walls
  const slatMat = new THREE.MeshStandardMaterial({ color: '#6b4a32', roughness: 0.6 });
  for (const s of [-1]) {
    for (let i = 0; i < 40; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 0.04), slatMat);
      slat.position.set(-ROOM_L / 2 + 0.5 + i * 0.24, 1.15, (s * ROOM_W) / 2 - s * 0.05);
      scene.add(slat);
    }
  }

  /* Boardroom table: 32 ft × 10 ft ring with hollow centre and a warm LED cove */
  const TL = 32 * FT;
  const TW = 10 * FT;
  const TOP_Y = 0.76;
  const band = 0.5;
  const topMat = new THREE.MeshStandardMaterial({ color: '#ece6dc', roughness: 0.25, metalness: 0.05 });
  const baseMat = new THREE.MeshStandardMaterial({ color: '#6b4a32', roughness: 0.55 });
  const table = new THREE.Group();
  const pieces = [
    [TL, band, 0, TW / 2 - band / 2],
    [TL, band, 0, -TW / 2 + band / 2],
    [band, TW - band * 2, TL / 2 - band / 2, 0],
    [band, TW - band * 2, -TL / 2 + band / 2, 0],
  ];
  for (const [lx, lz, x, z] of pieces) {
    const top = new THREE.Mesh(new RoundedBoxGeometry(lx, 0.05, lz, 2, 0.02), topMat);
    top.position.set(x, TOP_Y, z);
    top.castShadow = top.receiveShadow = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(lx * 0.92, TOP_Y - 0.05, lz * 0.6), baseMat);
    base.position.set(x, (TOP_Y - 0.05) / 2, z);
    base.castShadow = true;
    table.add(top, base);
  }
  // LED cove under the table edge
  const cove = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(TL * 0.95, 0.001, TW * 0.86)),
    new THREE.LineBasicMaterial({ color: '#ffd9a0' }),
  );
  cove.position.y = 0.06;
  table.add(cove);
  scene.add(table);

  /* Seats: 10 per long side, 1 at the foot, chairman at the head (towards the screens) */
  const seats = [];
  const seatSpots = [];
  for (let i = 0; i < 10; i++) {
    const x = -TL / 2 + 0.85 + i * ((TL - 1.7) / 9);
    seatSpots.push({ x, z: TW / 2, face: -1, axis: 'z' });
    seatSpots.push({ x, z: -TW / 2, face: 1, axis: 'z' });
  }
  seatSpots.push({ x: TL / 2, z: 0, face: -1, axis: 'x' }); // foot
  seatSpots.push({ x: -TL / 2, z: 0, face: 1, axis: 'x', chair: true }); // chairman

  const chairMat = new THREE.MeshStandardMaterial({ color: '#141615', roughness: 0.6 });
  const screenFrameMat = new THREE.MeshStandardMaterial({ color: '#0c0d0d', roughness: 0.3, metalness: 0.4 });
  const slide = slideTexture();
  const screenMat = new THREE.MeshBasicMaterial({ map: slide, color: '#555' });
  const micMat = new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.7, roughness: 0.3 });
  const ledOff = new THREE.Color('#3a1111');
  const ledOn = new THREE.Color('#ff3b30');

  for (const s of seatSpots) {
    const g = new THREE.Group();
    const inward = s.axis === 'z' ? new THREE.Vector3(0, 0, s.face) : new THREE.Vector3(s.face, 0, 0);
    const edge = new THREE.Vector3(s.x, TOP_Y, s.z).addScaledVector(inward, 0.08);
    g.position.copy(edge);
    g.lookAt(edge.clone().add(inward));

    // Chair (outside the table)
    const chair = new THREE.Group();
    const seat = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.08, 0.42, 2, 0.03), chairMat);
    seat.position.set(0, -0.28, -0.42);
    const back = new THREE.Mesh(new RoundedBoxGeometry(0.42, s.chair ? 0.75 : 0.6, 0.06, 2, 0.03), chairMat);
    back.position.set(0, s.chair ? 0.1 : 0.04, -0.64);
    chair.add(seat, back);
    chair.traverse((m) => (m.castShadow = true));
    g.add(chair);

    // Retractable display (rises from the table top, tilts toward the seat)
    const dispPivot = new THREE.Group();
    dispPivot.position.set(0.1, 0, 0.12);
    const disp = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.015), screenFrameMat);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.19), screenMat);
    panel.position.z = -0.009;
    panel.rotation.y = Math.PI;
    disp.add(frame, panel);
    disp.castShadow = true;
    dispPivot.add(disp);
    g.add(dispPivot);

    // Motorised gooseneck microphone
    const mic = new THREE.Group();
    mic.position.set(-0.15, 0, 0.04);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.32, 8), micMat);
    stem.position.y = 0.16;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.05, 10), micMat);
    head.position.y = 0.34;
    const led = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 20), new THREE.MeshBasicMaterial({ color: ledOff.clone() }));
    led.rotation.x = Math.PI / 2;
    led.position.y = 0.36;
    mic.add(stem, head, led);
    mic.rotation.x = -0.35;
    g.add(mic);

    scene.add(g);
    seats.push({ g, disp, mic, led, chairman: !!s.chair });
  }

  /* Front wall displays: 2 × 75" main screens + 75" interactive panel */
  const big = [];
  const W75 = 1.66 * 1.2; // 75" ≈ 1.66 m wide, scaled for the stylised room
  const H75 = 0.93 * 1.2;
  const bigScreenMat = new THREE.MeshBasicMaterial({ map: slide, color: '#111' });
  for (const z of [-ROOM_W / 2 + 1.35, ROOM_W / 2 - 1.35, 0]) {
    const isInteractive = z === 0;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W75, H75), isInteractive ? bigScreenMat.clone() : bigScreenMat);
    m.position.set(-ROOM_L / 2 + 0.06, isInteractive ? 1.35 : 1.5, z);
    m.rotation.y = Math.PI / 2;
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.04, H75 + 0.05, W75 + 0.05), screenFrameMat);
    bezel.position.copy(m.position).add(new THREE.Vector3(-0.025, 0, 0));
    scene.add(bezel, m);
    big.push(m);
  }
  if (big[2]) big[2].material = bigScreenMat;

  // PTZ camera above the centre screen
  const ptz = new THREE.Group();
  const ptzBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.14), new THREE.MeshStandardMaterial({ color: '#e9e6e0', roughness: 0.4 }));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 16), new THREE.MeshStandardMaterial({ color: '#111', metalness: 0.8, roughness: 0.2 }));
  lens.rotation.z = Math.PI / 2;
  lens.position.x = 0.09;
  ptz.add(ptzBody, lens);
  ptz.position.set(-ROOM_L / 2 + 0.18, 2.15, 0);
  scene.add(ptz);

  /* Ceiling speakers: 4 along each side, 1 behind the chairman (9 total) */
  const speakers = [];
  const spkMat = new THREE.MeshBasicMaterial({ color: '#eedfc7', transparent: true, opacity: 0 });
  const waveMat = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const spkSpots = [];
  for (let i = 0; i < 4; i++) {
    const x = -TL / 2 + 0.9 + i * ((TL - 1.8) / 3);
    spkSpots.push([x, TW / 2 + 0.7], [x, -TW / 2 - 0.7]);
  }
  spkSpots.push([-TL / 2 - 1.1, 0]);
  for (const [x, z] of spkSpots) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.14, 32), spkMat.clone());
    disc.rotation.x = Math.PI / 2;
    disc.position.set(x, 2.38, z);
    scene.add(disc);
    const waves = [];
    for (let k = 0; k < 3; k++) {
      const w = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.23, 48), waveMat.clone());
      w.rotation.x = Math.PI / 2;
      w.position.set(x, 2.36, z);
      scene.add(w);
      waves.push(w);
    }
    speakers.push({ disc, waves });
  }

  /* AV rack + network runs to the screens and the decoders under the table */
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.9, 0.6), new THREE.MeshStandardMaterial({ color: '#111413', metalness: 0.5, roughness: 0.4 }));
  rack.position.set(-ROOM_L / 2 + 0.6, 0.95, -ROOM_W / 2 + 0.5);
  rack.castShadow = true;
  scene.add(rack);
  for (let i = 0; i < 7; i++) {
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.005), new THREE.MeshBasicMaterial({ color: i % 2 ? '#6fd08c' : GOLD }));
    ledStrip.position.set(rack.position.x, 0.3 + i * 0.22, rack.position.z + 0.305);
    scene.add(ledStrip);
  }
  const netTargets = [
    big[0].position.clone(),
    big[1].position.clone(),
    big[2].position.clone(),
    new THREE.Vector3(-TL / 4, 0.4, 0),
    new THREE.Vector3(0, 0.4, 0),
    new THREE.Vector3(TL / 4, 0.4, 0),
    ptz.position.clone(),
  ];
  const netLines = [];
  const pulses = [];
  const rackTop = rack.position.clone().setY(1.9);
  for (const target of netTargets) {
    const mid = rackTop.clone().lerp(target, 0.5).setY(Math.max(rackTop.y, target.y) + 0.5);
    const curve = new THREE.QuadraticBezierCurve3(rackTop.clone(), mid, target);
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)),
      new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0 }),
    );
    scene.add(line);
    netLines.push(line);
    for (let k = 0; k < 3; k++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: '#fff0d6', transparent: true, opacity: 0 }));
      scene.add(p);
      pulses.push({ p, curve, t: k / 3 });
    }
  }

  /* Camera path for each step */
  const shots = [
    { pos: new THREE.Vector3(7.5, 6.5, 7.5), look: new THREE.Vector3(-0.5, 0.4, 0) },
    { pos: new THREE.Vector3(3.2, 2.1, 3.0), look: new THREE.Vector3(-0.6, 0.8, 0.4) },
    { pos: new THREE.Vector3(-0.6, 1.6, 2.6), look: new THREE.Vector3(-2.2, 0.85, 0.9) },
    { pos: new THREE.Vector3(6.2, 4.6, 0.01), look: new THREE.Vector3(-1.2, 1.4, 0) },
    { pos: new THREE.Vector3(4.0, 2.2, -0.01), look: new THREE.Vector3(-ROOM_L / 2, 1.4, 0) },
  ];

  /* State driven by scroll */
  const state = { progress: 0, display: 0, mic: 0, audio: 0, net: 0 };
  const camPos = shots[0].pos.clone();
  const camLook = shots[0].look.clone();
  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();

  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  let activeStep = -1;
  const readProgress = () => {
    const r = section.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    state.progress = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  };

  function setStep(i) {
    if (i === activeStep) return;
    activeStep = i;
    steps.forEach((s, k) => s.classList.toggle('active', k === i));
    ticks.forEach((t, k) => t.classList.toggle('on', k <= i));
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 760 ? 55 : 38;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let visible = false;
  const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { rootMargin: '200px' });
  io.observe(section);
  let raf = 0;

  const clock = new THREE.Clock();
  let speaker = 0;
  let speakerTimer = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible) return;
    readProgress();
    const t = clock.elapsedTime;
    const p = state.progress;
    const seg = p * (shots.length - 1);
    const i0 = Math.min(Math.floor(seg), shots.length - 2);
    const f = smooth(0, 1, seg - i0);
    setStep(Math.min(shots.length - 1, Math.round(seg - 0.15)));

    tmpPos.lerpVectors(shots[i0].pos, shots[i0 + 1].pos, f);
    tmpLook.lerpVectors(shots[i0].look, shots[i0 + 1].look, f);
    const k = reduceMotion ? 1 : 0.08;
    camPos.lerp(tmpPos, k);
    camLook.lerp(tmpLook, k);
    camera.position.copy(camPos);
    if (!reduceMotion) camera.position.y += Math.sin(t * 0.5) * 0.03;
    camera.lookAt(camLook);

    // Stage targets
    state.display += (smooth(0.12, 0.3, p) - state.display) * 0.12;
    state.mic += (smooth(0.35, 0.5, p) - state.mic) * 0.12;
    state.audio += (smooth(0.6, 0.72, p) * (1 - smooth(0.88, 0.98, p) * 0.6) - state.audio) * 0.12;
    state.net += (smooth(0.82, 0.95, p) - state.net) * 0.12;

    // Displays rise out of the table and tilt toward the seat
    if (Math.abs(state.display - shadowDisplay) > 1e-6) {
      shadowDisplay = state.display;
      renderer.shadowMap.needsUpdate = true;
    }
    for (const s of seats) {
      s.disp.position.y = -0.14 + state.display * 0.27;
      s.disp.rotation.x = -state.display * 0.35;
      s.disp.visible = state.display > 0.01;
      s.mic.scale.y = Math.max(0.001, state.mic);
      s.mic.visible = state.mic > 0.01;
    }
    screenMat.color.setScalar(0.35 + state.display * 0.65);

    // Delegates take turns to speak (FIFO feel); chairman LED stays ready
    speakerTimer += dt;
    if (speakerTimer > 1.4) {
      speakerTimer = 0;
      speaker = (speaker + 3) % seats.length;
    }
    seats.forEach((s, idx) => s.led.material.color.copy(state.mic > 0.5 && idx === speaker ? ledOn : ledOff));

    // Ceiling speaker rings
    speakers.forEach((sp, si) => {
      sp.disc.material.opacity = state.audio * 0.9;
      sp.waves.forEach((w, wi) => {
        const ph = (t * 0.6 + wi / 3 + si * 0.07) % 1;
        w.scale.setScalar(1 + ph * 4);
        w.position.y = 2.36 - ph * 0.9;
        w.material.opacity = state.audio * (1 - ph) * 0.6;
      });
    });

    // Network + main screens light up for the hybrid call
    netLines.forEach((l) => (l.material.opacity = state.net * 0.7));
    pulses.forEach((pl) => {
      pl.t = (pl.t + dt * 0.45) % 1;
      pl.curve.getPoint(pl.t, pl.p.position);
      pl.p.material.opacity = state.net;
    });
    bigScreenMat.color.setScalar(0.12 + Math.max(state.display, state.net) * 0.88);
    ptz.rotation.y = state.net * Math.sin(t * 0.6) * 0.5;

    renderer.render(scene, camera);
  }
  frame();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    window.removeEventListener('resize', resize);
    scene.traverse((o) => {
      o.geometry?.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        m?.map?.dispose();
        m?.dispose?.();
      });
    });
    renderer.dispose();
  };
}
