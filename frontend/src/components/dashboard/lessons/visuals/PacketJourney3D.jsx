import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/* The playable 3D world. Drag to orbit, scroll to zoom — and the tour drives
   it: each hop flies one packet while the camera dollies in to the machines
   doing the work. Props: variant ('journey'|'dns'|'tcp'|'ports'), hop
   (-1 = wide shot, 0..n = that hop's flight), and it reports hop count once. */

const C = {
  grid: 0x1c1c26, laptop: 0x2a2a36, router: 0x303040, cloud: 0x24304a,
  server: 0x343444, dns: 0x3a2f52, accent: 0x5b8cff, green: 0x2fd27d, violet: 0x8b7bff,
};

const WIDE = { pos: new THREE.Vector3(0.4, 3.4, 7.6), look: new THREE.Vector3(0, 0.5, 0) };

function label(text, color = '#e8e8f2', size = 42) {
  const canvas = document.createElement('canvas');
  const pad = 18;
  const ctx = canvas.getContext('2d');
  ctx.font = `600 ${size}px Inter, system-ui, sans-serif`;
  canvas.width = Math.ceil(ctx.measureText(text).width) + pad * 2;
  canvas.height = size + pad * 2;
  const c2 = canvas.getContext('2d');
  c2.font = `600 ${size}px Inter, system-ui, sans-serif`;
  c2.fillStyle = color;
  c2.textBaseline = 'middle';
  c2.fillText(text, pad, canvas.height / 2);
  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(canvas.width / 260, canvas.height / 260, 1);
  return sprite;
}

// Per-variant tour: each hop = which machines, what flies, the floating note,
// and the camera pose that frames it.
function hopsFor(variant, P) {
  if (variant === 'dns') {
    return [
      { from: P.laptop, to: P.router, color: C.accent, note: '“Where is this site?”', look: P.router.clone().setY(1) },
      { from: P.router, to: P.dns, color: C.violet, note: 'The resolver starts asking', look: P.dns.clone().setY(1.2) },
      { from: P.dns, to: P.server, color: C.violet, note: 'Resolver → the .com keepers', look: P.dns.clone().lerp(P.server, 0.5).setY(1.4) },
      { from: P.dns, to: P.laptop, color: C.green, note: 'The IP comes back to you', look: P.laptop.clone().setY(1.2), arc: 1.6 },
    ];
  }
  if (variant === 'tcp') {
    return [
      { from: P.laptop, to: P.server, color: C.accent, note: 'SYN — “let’s talk?”', look: P.laptop.clone().lerp(P.server, 0.5).setY(1), arc: 1.9 },
      { from: P.server, to: P.laptop, color: C.green, note: 'SYN-ACK — “yes!”', look: P.server.clone().lerp(P.laptop, 0.5).setY(1), arc: 1.9 },
      { from: P.laptop, to: P.server, color: C.accent, note: 'ACK — “go” — the line is open', look: P.server.clone().setY(1.2), arc: 1.9 },
    ];
  }
  if (variant === 'ports') {
    return [
      { from: P.cloud, to: P.server, color: C.accent, note: 'A request arrives', look: P.server.clone().setY(1.4), arc: 1.2 },
      { from: P.server, to: P.server.clone().add(new THREE.Vector3(0, 0.9, 0)), color: C.green, note: ':443 — the web door is open', look: P.server.clone().setY(1.5), arc: 0.2 },
    ];
  }
  return [
    { from: P.laptop, to: P.router, color: C.accent, note: 'Your packet leaves home', look: P.router.clone().setY(1) },
    { from: P.router, to: P.cloud, color: C.accent, note: 'The ISP hands it to the internet', look: P.cloud.clone().setY(1.4) },
    { from: P.cloud, to: P.server, color: C.accent, note: 'Arrives at the server', look: P.server.clone().setY(1.4) },
    { from: P.server, to: P.laptop, color: C.green, note: 'The page comes back', look: P.laptop.clone().setY(1.3), arc: 1.7 },
  ];
}

export default function PacketJourney3D({ variant = 'journey', hop = -1 }) {
  const host = useRef(null);
  const stateRef = useRef(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.copy(WIDE.pos);
    camera.lookAt(WIDE.look);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 3;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.target.copy(WIDE.look);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(3, 6, 4);
    scene.add(key);
    const fill = new THREE.PointLight(C.accent, 0.8, 20);
    fill.position.set(-4, 3, 2);
    scene.add(fill);

    const world = new THREE.Group();
    scene.add(world);
    world.add(new THREE.GridHelper(14, 22, C.grid, C.grid));

    const mk = (x, z, color, text, w, h, d) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.25 }));
      mesh.position.set(x, h / 2, z);
      world.add(mesh);
      const lab = label(text, '#cfd6ff');
      lab.position.set(x, h + 0.42, z);
      world.add(lab);
      return mesh.position.clone().setY(h / 2);
    };
    const P = {
      laptop: mk(-4.6, 0.4, C.laptop, 'Your laptop', 1, 0.6, 0.7),
      router: mk(-2.2, -0.5, C.router, 'Router', 0.8, 0.5, 0.8),
      cloud: mk(0.4, 0.6, C.cloud, 'Internet', 1.6, 0.8, 1.2),
      server: mk(4.4, 0.2, C.server, 'Server', 0.9, 1.4, 0.9),
      dns: mk(0.2, -2.8, C.dns, 'DNS resolver', 1.1, 0.7, 0.9),
    };

    const HOPS = hopsFor(variant, P);
    if (stateRef.current) stateRef.current.hops = HOPS; else stateRef.current = { hops: HOPS };
    if (typeof window !== 'undefined' && hop >= 0 && hop < HOPS.length) { /* noop */ }

    // One persistent packet mesh, reused per flight.
    const pkt = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), new THREE.MeshBasicMaterial({ color: C.accent }));
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 18), new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0.25 }));
    pkt.add(glow);
    pkt.visible = false;
    world.add(pkt);
    const note = label('', '#ffffff');
    note.visible = false;
    world.add(note);

    const sizes = () => {
      const w = el.clientWidth || 640;
      const h = el.clientHeight || 320;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    sizes();
    const ro = new ResizeObserver(sizes);
    ro.observe(el);

    let raf = 0;
    const clock = new THREE.Clock();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const st = stateRef.current;
      const t = clock.getElapsedTime();
      // camera eases toward the hop's pose (unless the user is dragging)
      if (st.camGoal) {
        if (!st.dragging) {
          camera.position.lerp(st.camGoal.pos, 0.06);
          controls.target.lerp(st.camGoal.look, 0.08);
        }
      }
      controls.update();
      // the hop's packet flies once over ~1.4s
      if (st.flight) {
        const f = st.flight;
        const local = reduced ? 1 : (t - f.start) / 1.4;
        if (local <= 1) {
          f.curve.getPoint(Math.min(0.999, Math.max(0, local)), pkt.position);
          pkt.visible = true;
        } else {
          pkt.visible = false;
          st.flight = null;
        }
      }
      renderer.render(scene, camera);
    };
    tick();

    stateRef.current.api = {
      fly(h) {
        const hp = HOPS[h];
        if (!hp) return;
        const mid = hp.from.clone().add(hp.to).multiplyScalar(0.5).setY(Math.max(hp.from.y, hp.to.y) + (hp.arc ?? 0.9));
        stateRef.current.flight = { start: clock.getElapsedTime(), curve: new THREE.QuadraticBezierCurve3(hp.from, mid, hp.to) };
        pkt.material.color.setHex(hp.color);
        glow.material.color.setHex(hp.color);
        note.material.map.dispose();
        const n = label(hp.note, '#ffffff', 38);
        note.material.map = n.material.map;
        note.material.needsUpdate = true;
        note.position.copy(hp.from.clone().lerp(hp.to, 0.5).setY(2.6));
        note.visible = true;
        stateRef.current.camGoal = { pos: hp.look.clone().add(new THREE.Vector3(0.6, 1.6, 3.4)), look: hp.look };
        setTimeout(() => { note.visible = false; }, 2600);
      },
      wide() {
        stateRef.current.camGoal = WIDE;
        note.visible = false;
      },
      setDrag(flag) { stateRef.current.dragging = flag; },
    };

    controls.addEventListener('start', () => stateRef.current.api.setDrag(true));
    controls.addEventListener('end', () => stateRef.current.api.setDrag(false));

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [variant]);

  // hop prop drives flights — the React side owns the tour
  useEffect(() => {
    const api = stateRef.current?.api;
    if (!api) return;
    if (hop < 0) api.wide();
    else api.fly(hop);
  }, [hop, variant]);

  return <div className="pj3d" ref={host} role="img" aria-label="Interactive 3D scene — drag to orbit, scroll to zoom, watch each hop fly" />;
}
