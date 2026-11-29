import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { build } from './models3d.js';

/* The 3D stage for a screen: places kit models by spec, frames them, lets
   the user orbit/zoom — and taps name models (raycast through the groups).
   models: [{ m: 'laptop'|'router'|…, x,y,z, ry, s, name }] */

export default function Stage3D({ models = [], focus = null, onPick = null, height = 320, talk = false, point = null }) {
  const host = useRef(null);
  const goalRef = useRef(null);
  const apiRef = useRef(null);
  const dragRef = useRef(false);
  const downRef = useRef(null);
  const modelsKey = JSON.stringify(models);
  const focusRef = useRef(focus);
  focusRef.current = focus;
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    el.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(3, 6, 4);
    scene.add(key);

    const world = new THREE.Group();
    scene.add(world);
    world.add(new THREE.GridHelper(14, 22, 0x1c1c26, 0x1c1c26));

    const specs = JSON.parse(modelsKey);
    const groups = [];
    for (const spec of specs) {
      const b = build(spec.m, spec.opts || {});
      if (!b) continue;
      const g = b.group;
      g.position.set(spec.x || 0, spec.y || 0, spec.z || 0);
      if (spec.ry) g.rotation.y = spec.ry;
      if (spec.s) g.scale.setScalar(spec.s);
      g.userData.name = spec.name || spec.m;
      world.add(g);
      if (spec.label) {
        const lab = new THREE.Sprite(new THREE.SpriteMaterial({
          map: (() => {
            const c = document.createElement('canvas');
            const ctx = c.getContext('2d');
            ctx.font = '600 40px ui-monospace, monospace';
            c.width = Math.ceil(ctx.measureText(spec.label).width) + 28;
            c.height = 62;
            const c2 = c.getContext('2d');
            c2.font = '600 40px ui-monospace, monospace';
            c2.fillStyle = '#e8e8f2';
            c2.textBaseline = 'middle';
            c2.fillText(spec.label, 14, c.height / 2);
            return new THREE.CanvasTexture(c);
          })(),
          transparent: true, depthWrite: false,
        }));
        lab.scale.set((lab.material.map.image.width) / 210, (lab.material.map.image.height) / 210, 1);
        lab.position.set(0, 1.35, 0);
        g.add(lab);
      }
      // an invisible tap-target — raycast-friendly even on near misses
      const hit = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 10, 10),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
      );
      hit.position.y = 0.55;
      g.add(hit);
      groups.push({ spec, group: g, tick: b.tick });
    }

    const box = new THREE.Box3().setFromObject(world);
    const center = box.getCenter(new THREE.Vector3());
    const span = Math.max(2, box.getSize(new THREE.Vector3()).length());
    const WIDE = { pos: center.clone().add(new THREE.Vector3(span * 0.35, span * 0.42, span * 0.6)), look: center.clone().setY(0.5) };
    camera.position.copy(WIDE.pos);
    camera.lookAt(WIDE.look);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.5;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.target.copy(WIDE.look);

    const goal = { pos: WIDE.pos.clone(), look: WIDE.look.clone() };
    goalRef.current = goal;

    const setPoint = (name) => {
      if (!name) { ring.visible = false; return; }
      const hit = groups.find((g) => (g.spec.name || g.spec.m) === name);
      if (!hit) { ring.visible = false; return; }
      ring.position.copy(hit.group.position).setY(0.05);
      ring.userData.target = hit.group.position;
      ring.userData.name = name;
      ring.visible = true;
      goal.pos.copy(hit.group.position).add(new THREE.Vector3(0.5, 1.8, 3.2));
      goal.look.copy(hit.group.position).setY(0.6);
    };
    const setTalk = (on) => {
      if (!on || groups.length < 2) { talkPkt.visible = false; talkFlight = null; return; }
      const a = groups[0].group.position.clone().setY(0.7);
      const b = groups[1].group.position.clone().setY(0.7);
      const mid = a.clone().add(b).multiplyScalar(0.5).setY(1.5);
      talkFlight = { curve: new THREE.QuadraticBezierCurve3(a, mid, b), start: clock.getElapsedTime() };
      talkPkt.visible = true;
    };
    const setFocus = (f) => {
      if (!f) {
        goal.pos.copy(WIDE.pos);
        goal.look.copy(WIDE.look);
        return;
      }
      const hit = groups.find((g) => (g.spec.name || g.spec.m) === f);
      if (!hit) return;
      goal.pos.copy(hit.group.position).add(new THREE.Vector3(0.7, 1.5, 2.8));
      goal.look.copy(hit.group.position).setY(0.55);
    };
    setFocus(focusRef.current);

    const ray = new THREE.Raycaster();
    const onDown = (e) => { downRef.current = { x: e.clientX, y: e.clientY }; };
    const onUp = (e) => {
      const down = downRef.current;
      const pickNow = onPickRef.current;
      console.log('3D up:', JSON.stringify({ hasDown: Boolean(down), hasPick: typeof pickNow, cx: e.clientX, cy: e.clientY, ring: ring.visible }));
      downRef.current = null;
      if (!down || !pickNow) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) return; // it was a drag
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(groups.map((g) => g.group), true);
      if (hits.length) {
        let o = hits[0].object;
        while (o && !o.userData.name) o = o.parent;
        if (o) { onPickRef.current?.(o.userData.name); return; }
      }
      // a pointer-mode tap that misses geometry still counts — the glow is
      // the lesson, and the ring itself must never eat the tap
      if (ring.visible && ring.userData.target) onPickRef.current?.('point:' + (focusRef.current || ''));
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);
    controls.addEventListener('start', () => { dragRef.current = true; });
    controls.addEventListener('end', () => { dragRef.current = false; });

    const sizes = () => {
      const w = el.clientWidth || 640;
      const h = el.clientHeight || height;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    sizes();
    const ro = new ResizeObserver(sizes);
    ro.observe(el);

    // the pointer ring — pulses around the model the lesson is pointing at
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.05, 10, 40),
      new THREE.MeshBasicMaterial({ color: 0x7c79f2, transparent: true, opacity: 0.9 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.visible = false;
    world.add(ring);

    // the talk packet — loops between the first two machines while the scene talks
    let talkFlight = null;
    const talkPkt = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), new THREE.MeshBasicMaterial({ color: 0x5b8cff }));
    talkPkt.visible = false;
    world.add(talkPkt);

    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      if (!dragRef.current) {
        camera.position.lerp(goal.pos, 0.06);
        controls.target.lerp(goal.look, 0.08);
      }
      controls.update();
      groups.forEach((g) => g.tick(t));
      if (ring.visible) {
        const target = ring.userData.target;
        if (target) ring.position.set(target.x, 0.05, target.z);
        const pulse = 1 + Math.sin(t * 5) * 0.12;
        ring.scale.setScalar(pulse);
        ring.material.opacity = 0.55 + Math.sin(t * 5) * 0.35;
      }
      if (talkFlight) {
        const local = ((t - talkFlight.start) % 2.2) / 1.6;
        if (local <= 1) talkFlight.curve.getPoint(Math.min(0.999, local), talkPkt.position);
        else talkPkt.visible = false;
      }
      renderer.render(scene, camera);
    };
    tick();

    apiRef.current = { setFocus, setPoint, setTalk };
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [modelsKey, height]);

  // focus changes glide the camera without rebuilding the scene
  useEffect(() => {
    apiRef.current?.setFocus(focus);
  }, [focus]);
  useEffect(() => { apiRef.current?.setPoint(point); }, [point]);
  useEffect(() => { apiRef.current?.setTalk(talk); }, [talk]);



  return <div className="pj3d" style={{ height }} ref={host} role="img" aria-label="3D stage — drag to orbit, tap the machines" />;
}
