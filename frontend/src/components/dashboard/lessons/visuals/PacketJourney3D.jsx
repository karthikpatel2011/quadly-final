import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/* The 3D lesson world — your laptop, the router, the internet cloud, a DNS
   resolver and the destination server, with glowing packets flying the exact
   route the lesson is narrating. One scene, four variants:
     journey — request out through the router and cloud, the page comes back
     dns     — you → resolver → root → .com → the site's server → IP back
     tcp     — the three-way handshake: SYN out, SYN-ACK back, ACK out
     ports   — the arrival: the server's doors, 443 open, the rest shut
   Pure three.js on the bento canvas. Reduced motion: the world renders but
   packets hold still. */

const C = {
  bg: 0x0d0d13, grid: 0x1c1c26, laptop: 0x2a2a36, router: 0x303040,
  cloud: 0x24304a, server: 0x343444, dns: 0x3a2f52, accent: 0x5b8cff,
  green: 0x2fd27d, violet: 0x8b7bff, text: 0xe8e8f2,
};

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

function node(world, x, z, color, labelText, labelColor, w = 1, h = 0.9, d = 0.9) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.25 }),
  );
  mesh.position.set(x, h / 2, z);
  world.add(mesh);
  const lab = label(labelText, labelColor);
  lab.position.set(x, h + 0.42, z);
  world.add(lab);
  return mesh.position.clone().setY(h / 2);
}

function packet(world, from, to, color, arc = 0.9) {
  const mid = from.clone().add(to).multiplyScalar(0.5).setY(Math.max(from.y, to.y) + arc);
  const curve = new THREE.CatmullRomCurve3([from, mid, to]);
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 18, 18),
    new THREE.MeshBasicMaterial({ color }),
  );
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 18, 18),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25 }),
  );
  mesh.add(glow);
  world.add(mesh);
  return { mesh, curve };
}

export default function PacketJourney3D({ variant = 'journey' }) {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.set(0.4, 3.4, 7.6);
    camera.lookAt(0, 0.5, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    el.appendChild(renderer.domElement);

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

    const laptop = node(world, -4.6, 0.4, C.laptop, 'Your laptop', '#cfd6ff');
    const router = node(world, -2.2, -0.5, C.router, 'Router', '#cfd6ff', 0.8, 0.5, 0.8);
    const cloud = node(world, 0.4, 0.6, C.cloud, 'Internet', '#9fb4ff', 1.6, 0.8, 1.2);
    const server = node(world, 4.4, 0.2, C.server, 'Server', '#ffd9a8');
    const dns = node(world, 0.2, -2.8, C.dns, 'DNS resolver', '#d5c8ff', 1.1, 0.7, 0.9);

    const packets = [];
    if (variant === 'journey' || variant === 'ports') {
      packets.push(
        { p: packet(world, laptop, router, C.accent), t0: 0.0, dur: 1.6 },
        { p: packet(world, router, cloud, C.accent), t0: 1.6, dur: 1.6 },
        { p: packet(world, cloud, server, C.accent), t0: 3.2, dur: 1.8 },
        { p: packet(world, server, laptop, C.green, 1.6), t0: 5.4, dur: 3.2 },
      );
    }
    if (variant === 'dns') {
      packets.push(
        { p: packet(world, laptop, router, C.accent), t0: 0.0, dur: 1.2 },
        { p: packet(world, router, dns, C.violet), t0: 1.2, dur: 1.2 },
        { p: packet(world, dns, server, C.violet, 1.5), t0: 2.4, dur: 1.6 },
        { p: packet(world, dns, laptop, C.green, 1.4), t0: 4.0, dur: 1.8 },
        { p: packet(world, laptop, server, C.accent, 1.5), t0: 5.8, dur: 2.4 },
      );
    }
    if (variant === 'tcp') {
      packets.push(
        { p: packet(world, laptop, server, C.accent, 1.7), t0: 0.0, dur: 1.8 },
        { p: packet(world, server, laptop, C.green, 1.7), t0: 1.8, dur: 1.8 },
        { p: packet(world, laptop, server, C.accent, 1.7), t0: 3.6, dur: 1.8 },
      );
    }

    // Variant annotations — the words that float next to the moving packets.
    const notes = [];
    const addNote = (text, x, y, z, color) => {
      const n = label(text, color, 36);
      n.position.set(x, y, z);
      world.add(n);
      notes.push(n);
    };
    if (variant === 'tcp') {
      addNote('SYN — "let\'s talk?"', -1.4, 3.1, 0.2, '#8fb0ff');
      addNote('SYN-ACK — "yes!"', 1.4, 3.1, 0.2, '#7be3a8');
      addNote('ACK — "go"', 0, 3.6, 0.2, '#8fb0ff');
    }
    if (variant === 'ports') {
      addNote(':443 open — the web door', 4.4, 2.4, 0.2, '#7be3a8');
      addNote(':21 shut · :23 shut', 4.4, 1.9, 0.2, '#7a7a8c');
    }
    if (variant === 'dns') {
      addNote('"where is this site?"', -2.2, 2.9, 0.2, '#c9b8ff');
      addNote('the IP, back to you', -2.6, 2.3, 1.6, '#7be3a8');
    }

    const sizes = () => {
      const w = el.clientWidth || 640;
      const h = el.clientHeight || 280;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    sizes();
    const ro = new ResizeObserver(sizes);
    ro.observe(el);

    // Packets fly on a fixed loop; a pause between runs lets the lesson talk.
    const CYCLE = 8.4;
    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      world.rotation.y = Math.sin(t * 0.16) * 0.1;
      for (const { p, t0, dur } of packets) {
        const local = reduced ? 0.5 : ((t + t0) % CYCLE) / dur;
        if (local <= 1) {
          p.curve.getPointAt(Math.min(1, Math.max(0, local)), p.mesh.position);
          p.mesh.visible = true;
        } else {
          p.mesh.visible = false;
        }
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [variant]);

  return (
    <div className="pj3d" ref={host} role="img" aria-label={`3D scene — ${variant} packets moving between your laptop, the router, DNS and the server`} />
  );
}
