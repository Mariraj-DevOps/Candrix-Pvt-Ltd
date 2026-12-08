import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import svgSource from '../../brand/candrix-icon-3d-source.svg?raw';
import { reduceMotion } from '../lib/smooth.jsx';

const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * The Candrix mark, extruded from the traced logo and lit like polished metal.
 * On load, every piece flies in from scattered positions and locks into place.
 * onAssembled fires when the logo is complete so the page can reveal the headline.
 */
export default function HeroLogo3D({ onAssembled, className = '' }) {
  const mount = useRef(null);
  const cb = useRef(onAssembled);
  cb.current = onAssembled;

  useEffect(() => {
    const el = mount.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    const key = new THREE.DirectionalLight(0xfff3e0, 1.15);
    key.position.set(6, 7, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffe2b8, 1.4);
    rim.position.set(-6, 2, -4);
    scene.add(rim);
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    const gold = new THREE.MeshPhysicalMaterial({
      color: 0xcfa468, metalness: 1, roughness: 0.36, clearcoat: 0.2, clearcoatRoughness: 0.3, envMapIntensity: 0.62,
    });
    const goldSide = gold.clone();
    goldSide.color = new THREE.Color(0xa8824f);
    goldSide.roughness = 0.34;
    const ink = new THREE.MeshStandardMaterial({ color: 0x182a22, metalness: 0, roughness: 0.5, envMapIntensity: 0.22 });
    const inkSide = ink.clone();
    inkSide.color = new THREE.Color(0x141b18);

    // ---- build pieces from the SVG ----
    const data = new SVGLoader().parse(svgSource);
    const logo = new THREE.Group();
    const pieces = [];
    const S = 1 / 640;
    data.paths.forEach((p) => {
      const isGold = (p.userData?.node?.parentNode?.id || '') === 'gold' || p.color.r > 0.6;
      SVGLoader.createShapes(p).forEach((shape) => {
        const pts = shape.getPoints(8);
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        pts.forEach((v) => {
          minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
          minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
        });
        const cy = (minY + maxY) / 2;
        const area = (maxX - minX) * (maxY - minY);
        if (cy > 3840 || area < 2500) return; // drop the wordmark and specks
        const depth = isGold ? 150 : 110;
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth, curveSegments: 28, bevelEnabled: true, bevelThickness: 22, bevelSize: 14, bevelSegments: 6,
        });
        geo.translate(0, 0, isGold ? -depth / 2 : -depth / 2 + 60);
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

    // centre + flip Y (SVG y goes down)
    const box = new THREE.Box3().setFromObject(logo);
    const centre = box.getCenter(new THREE.Vector3());
    const holder = new THREE.Group();
    logo.position.set(-centre.x, -centre.y, 0);
    holder.add(logo);
    holder.scale.set(S, -S, S);
    const tilt = new THREE.Group();
    tilt.add(holder);
    scene.add(tilt);

    // ---- assembly choreography ----
    pieces.sort((a, b) => b.userData.area - a.userData.area);
    const rnd = (a, b) => a + Math.random() * (b - a);
    pieces.forEach((g, i) => {
      g.userData.home = g.position.clone();
      g.userData.from = new THREE.Vector3(
        g.position.x + rnd(-1, 1) * 5200,
        g.position.y + rnd(-1, 1) * 3600,
        rnd(-9000, 4000),
      );
      g.userData.rot = new THREE.Euler(rnd(-2.6, 2.6), rnd(-2.6, 2.6), rnd(-1.5, 1.5));
      g.userData.delay = 0.15 + (i / Math.max(1, pieces.length - 1)) * 0.9;
    });
    const ASSEMBLE = reduceMotion ? 0 : 1.6;
    let done = false;

    // ---- interaction ----
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // keep the mark fully in frame on narrow screens
      camera.position.z = w / h < 1 ? 14 / Math.max(0.62, w / h) : 14;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = clock.getElapsedTime();
      pieces.forEach((g) => {
        const u = ASSEMBLE ? Math.min(1, Math.max(0, (t - g.userData.delay) / ASSEMBLE)) : 1;
        const k = easeOutExpo(u);
        g.position.lerpVectors(g.userData.from, g.userData.home, k);
        g.rotation.set(g.userData.rot.x * (1 - k), g.userData.rot.y * (1 - k), g.userData.rot.z * (1 - k));
        g.visible = u > 0;
      });
      const total = ASSEMBLE ? 0.15 + 0.9 + ASSEMBLE : 0;
      if (!done && t >= total) {
        done = true;
        cb.current?.();
      }
      // settle: a slow turn into a 3/4 view while assembling, then idle float + pointer tilt
      const settle = easeInOut(Math.min(1, t / (total + 0.6 || 1)));
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      const scrollK = Math.min(1, window.scrollY / window.innerHeight);
      tilt.rotation.y = -0.32 + (1 - settle) * -0.6 + Math.sin(t * 0.4) * 0.12 * settle + pointer.x * 0.28 - scrollK * 0.6;
      tilt.rotation.x = Math.sin(t * 0.55) * 0.05 * settle + pointer.y * 0.16 + scrollK * 0.25;
      tilt.position.y = Math.sin(t * 0.8) * 0.08 * settle - scrollK * 0.6;
      // exploded-view on scroll: pieces drift apart in z
      pieces.forEach((g, i) => {
        if (done) g.position.z = g.userData.home.z + (i % 2 ? 1 : -1) * scrollK * 900;
      });
      key.position.x = 4 + pointer.x * 3;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      scene.traverse((o) => o.geometry?.dispose());
      [gold, goldSide, ink, inkSide].forEach((m) => m.dispose());
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} className={`hero-logo3d ${className}`} aria-hidden="true" />;
}
