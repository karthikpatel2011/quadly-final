import * as THREE from 'three';

/* The Quadly model kit — the cast of the whole path, built as flat-shaded
   low-poly three.js groups (Kenney/Quaternius style): laptop, PC tower,
   server rack, single server, router, switch, firewall, cloud, database,
   phone, cables, and the attacker. Zero licensing, instant load, consistent
   look. Every builder returns { group, tick(t) } — tick blinks the LEDs. */

const MAT = (color, opts = {}) => new THREE.MeshStandardMaterial({
  color, roughness: opts.rough ?? 0.6, metalness: opts.metal ?? 0.15,
  flatShading: true, emissive: opts.emissive ?? 0x000000, emissiveIntensity: opts.glow ?? 0,
});

const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
const cyl = (rt, rb, h, mat, seg = 16) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);

function led(color = 0x2fd27d) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 8, 8),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2, flatShading: true }),
  );
  return m;
}

export function laptop(dark = false) {
  const g = new THREE.Group();
  const body = box(1.2, 0.08, 0.8, MAT(dark ? 0x23232e : 0x3a3a4a));
  g.add(body);
  const screenMat = MAT(0x0d1b2e, { emissive: dark ? 0x301a3a : 0x1a3a6b, glow: 0.9 });
  const screen = box(1.15, 0.7, 0.05, screenMat);
  screen.position.set(0, 0.36, -0.38);
  screen.rotation.x = -0.22;
  g.add(screen);
  const keys = box(1.05, 0.03, 0.62, MAT(dark ? 0x2c2c38 : 0x4a4a5c));
  keys.position.y = 0.06;
  g.add(keys);
  return { group: g, tick: () => {} };
}

export function attacker() {
  const { group, tick } = laptop(true);
  const hood = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.85, 8),
    MAT(0x16161f, { rough: 0.9 }),
  );
  hood.position.set(0, 0.75, 0.15);
  group.add(hood);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), MAT(0x0c0c12));
  face.position.set(0, 0.52, 0.02);
  group.add(face);
  const glow = led(0xff4757);
  glow.position.set(0, 0.38, -0.42);
  glow.scale.setScalar(0.6);
  group.add(glow);
  return {
    group, tick: (t) => {
      glow.material.emissiveIntensity = 1.4 + Math.sin(t * 6) * 0.8;
      tick(t);
    },
  };
}

export function pcTower() {
  const g = new THREE.Group();
  g.add(box(0.7, 1.5, 1.1, MAT(0x333344)));
  const strip = box(0.72, 0.16, 0.2, MAT(0x22222c));
  strip.position.set(0, 0.55, 0.46);
  g.add(strip);
  const pwr = led(0x2fd27d);
  pwr.position.set(0.22, 1.2, 0.56);
  g.add(pwr);
  return { group: g, tick: (t) => { pwr.material.emissiveIntensity = 1.4 + Math.sin(t * 3) * 0.6; } };
}

export function serverRack() {
  const g = new THREE.Group();
  g.add(box(1.1, 2.6, 1.1, MAT(0x1c1c26)));
  const leds = [];
  for (let i = 0; i < 5; i++) {
    const unit = box(0.95, 0.3, 0.9, MAT(0x2b2b3a));
    unit.position.set(0, 0.35 + i * 0.5, 0.05);
    g.add(unit);
    const l = led(i % 2 ? 0x2fd27d : 0x5b8cff);
    l.position.set(0.3, 0.35 + i * 0.5, 0.52);
    l.scale.setScalar(0.7);
    g.add(l);
    leds.push(l);
  }
  return { group: g, tick: (t) => leds.forEach((l, i) => { l.material.emissiveIntensity = 1.2 + Math.sin(t * 4 + i * 1.3) * 0.9; }) };
}

export function server() {
  const g = new THREE.Group();
  g.add(box(1.5, 0.5, 1, MAT(0x343444)));
  const face = box(1.4, 0.34, 0.06, MAT(0x22222e));
  face.position.set(0, 0, 0.5);
  g.add(face);
  const leds = [];
  for (let i = 0; i < 4; i++) {
    const l = led(i === 0 ? 0x2fd27d : 0x5b8cff);
    l.position.set(-0.5 + i * 0.16, 0.05, 0.56);
    l.scale.setScalar(0.55);
    g.add(l);
    leds.push(l);
  }
  return { group: g, tick: (t) => leds.forEach((l, i) => { l.material.emissiveIntensity = 1.3 + Math.sin(t * 5 + i) * 0.8; }) };
}

export function router() {
  const g = new THREE.Group();
  g.add(box(1.1, 0.22, 0.8, MAT(0x2e2e3e)));
  for (const x of [-0.3, 0.3]) {
    const ant = cyl(0.025, 0.025, 0.55, MAT(0x1e1e28));
    ant.position.set(x, 0.38, -0.2);
    ant.rotation.z = x > 0 ? -0.18 : 0.18;
    g.add(ant);
    const tip = led(0x5b8cff);
    tip.position.set(x + (x > 0 ? -0.05 : 0.05), 0.65, -0.2);
    tip.scale.setScalar(0.5);
    g.add(tip);
  }
  const wave = led(0x2fd27d);
  wave.position.set(0, 0.14, 0.42);
  wave.scale.setScalar(0.55);
  g.add(wave);
  return { group: g, tick: (t) => { wave.material.emissiveIntensity = 1.4 + Math.sin(t * 5) * 0.9; } };
}

export function switchModel() {
  const g = new THREE.Group();
  g.add(box(1.6, 0.24, 0.7, MAT(0x2b2b3a)));
  const leds = [];
  for (let i = 0; i < 8; i++) {
    const l = led(i < 5 ? 0x2fd27d : 0x44445a);
    l.position.set(-0.62 + i * 0.18, 0.14, 0.36);
    l.scale.setScalar(0.45);
    g.add(l);
    if (i < 5) leds.push(l);
  }
  return { group: g, tick: (t) => leds.forEach((l, i) => { l.material.emissiveIntensity = 1.2 + Math.sin(t * 6 + i * 0.9) * 0.9; }) };
}

export function firewall() {
  const g = new THREE.Group();
  const wall = box(1.7, 1.3, 0.35, MAT(0x5c2330, { rough: 0.8 }));
  g.add(wall);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const brick = box(0.3, 0.24, 0.38, MAT(r % 2 === c % 2 ? 0x6b2a3a : 0x511e2a, { rough: 0.85 }));
      brick.position.set(-0.6 + c * 0.3, -0.48 + r * 0.32, 0.01);
      g.add(brick);
    }
  }
  const flame = led(0xff7b2f);
  flame.scale.setScalar(1.5);
  flame.position.set(0, 0.85, 0.3);
  g.add(flame);
  return { group: g, tick: (t) => { flame.material.emissiveIntensity = 1.6 + Math.sin(t * 7) * 0.7; flame.scale.setScalar(1.5 + Math.sin(t * 9) * 0.12); } };
}

export function cloud() {
  const g = new THREE.Group();
  const mat = MAT(0x3e5a8c, { rough: 0.9 });
  for (const [x, y, z, r] of [[-0.5, 0, 0, 0.42], [0.1, 0.22, 0, 0.52], [0.6, 0.02, 0, 0.4], [0.05, -0.12, 0.15, 0.4]]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    s.position.set(x, y, z);
    g.add(s);
  }
  return { group: g, tick: () => {} };
}

export function database() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const disk = cyl(0.5, 0.5, 0.28, MAT(0x2f5ac9, { rough: 0.4, metal: 0.4 }), 20);
    disk.position.y = 0.16 + i * 0.32;
    g.add(disk);
    const rim = cyl(0.52, 0.52, 0.05, MAT(0x1c2f66, { rough: 0.5 }), 20);
    rim.position.y = 0.05 + i * 0.32;
    g.add(rim);
  }
  return { group: g, tick: () => {} };
}

export function phone() {
  const g = new THREE.Group();
  g.add(box(0.42, 0.05, 0.85, MAT(0x22222c)));
  const scr = box(0.36, 0.03, 0.72, MAT(0x0d1b2e, { emissive: 0x1a3a6b, glow: 0.9 }));
  scr.position.y = 0.035;
  g.add(scr);
  return { group: g, tick: () => {} };
}

export function cables(from, to, color = 0x5b8cff) {
  const mid = from.clone().add(to).multiplyScalar(0.5);
  mid.y = Math.min(from.y, to.y) - 0.35;
  const curve = new THREE.CatmullRomCurve3([from, mid, to]);
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 24, 0.045, 8),
    MAT(color, { rough: 0.5 }),
  );
  return { group: tube, tick: () => {} };
}

// name → builder, for the screen specs
export const KIT = {
  laptop, attacker, 'pc-tower': pcTower, 'server-rack': serverRack, server,
  router, switch: switchModel, firewall, cloud, database, phone, cables,
};

// Build a named model; cables are placed by the stage instead.
export function build(name, opts = {}) {
  const b = KIT[name];
  if (!b) return null;
  if (name === 'cables' && opts.from && opts.to) return cables(opts.from, opts.to, opts.color);
  return b(opts?.dark);
}
