import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/* The auth page's illustration side — a Three.js float: brand-colored
   geometric shapes drifting in slow rotation over the panel gradient, with
   the live stat cards and the tool circles layered on top as DOM. */

export default function AuthVisual() {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    camera.position.set(0, 0.2, 11.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    el.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(4, 5, 7);
    scene.add(key);
    const rim = new THREE.PointLight(0xb3b1ff, 2.2, 40);
    rim.position.set(-5, -4, 6);
    scene.add(rim);

    const world = new THREE.Group();
    scene.add(world);

    // Slight self-glow so the shapes stay brand-violet even in shadow.
    const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({
      color, flatShading: true, roughness: opts.rough ?? 0.32, metalness: opts.metal ?? 0.3,
      emissive: color, emissiveIntensity: opts.glow ?? 0.3,
    });

    const shapes = [];
    const add = (geo, color, pos, opt = {}) => {
      const mesh = new THREE.Mesh(geo, mat(color, opt));
      mesh.position.set(...pos);
      mesh.userData.baseY = pos[1];
      mesh.userData.spin = opt.spin ?? 0.15;
      world.add(mesh);
      shapes.push(mesh);
      return mesh;
    };

    add(new THREE.IcosahedronGeometry(1.05, 0), 0x7c79f2, [-2.5, 0.4, 0], { spin: 0.22, metal: 0.35, glow: 0.34 });
    add(new THREE.TorusGeometry(0.8, 0.28, 16, 44), 0x6a66f0, [2.7, -3.0, -0.4], { spin: 0.18, glow: 0.26 });
    add(new THREE.SphereGeometry(0.5, 26, 26), 0x8b88ff, [2.9, 2.9, -0.7], { spin: 0.3, rough: 0.22, glow: 0.22 });
    add(new THREE.OctahedronGeometry(0.42, 0), 0xb3b1ff, [-2.9, 3.3, 0.3], { spin: 0.34, glow: 0.4 });
    add(new THREE.ConeGeometry(0.4, 0.85, 6), 0x5b57e8, [-3.0, -1.6, 0.2], { spin: 0.26, glow: 0.3 });
    add(new THREE.TorusKnotGeometry(0.3, 0.1, 64, 10), 0x9d9bff, [0.7, 0.5, 0.5], { spin: 0.3, glow: 0.26 });

    const sizes = () => {
      const w = el.clientWidth || 520;
      const h = el.clientHeight || 600;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Keep the composition inside the frame on narrow panels.
      world.scale.setScalar(Math.max(0.7, Math.min(1, w / h / 0.8)));
    };
    sizes();
    const ro = new ResizeObserver(sizes);
    ro.observe(el);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      world.rotation.y = Math.sin(t * 0.12) * 0.16;
      for (const m of shapes) {
        m.rotation.x += 0.0035 * (m.userData.spin / 0.2);
        m.rotation.y += 0.005 * (m.userData.spin / 0.2);
        m.position.y = m.userData.baseY + Math.sin(t * 0.7 + m.position.x * 2) * 0.12;
      }
      renderer.render(scene, camera);
    };
    if (reduced) renderer.render(scene, camera);
    else tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="av-canvas" ref={host} aria-hidden="true" />;
}
