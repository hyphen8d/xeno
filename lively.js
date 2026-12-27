// Xeno: worn things with moving parts. Each part lags behind on a spring, so whatever Xeno does shows in it: antennae whip back when it
// runs, bells swing when it stops. They move on Xeno, in a hand and on the hook alike.
//   live(geometry, { id, kind, pivot, tip, w, damp, most, lamp })     marks a part (in the model's own units). Parts with the same id move as one.
//                 kind 'sway' bends from pivot to tip, 'swing' turns about its pivot;  w: how quick its spring is;  most: how far the tip may go;  lamp: lights up when Xeno is happy
//   liveCraft(parts)                    craft() for a model with such parts
//   const lively = createLively({ snd, joy })     joy() = how happy Xeno is, 0..1
//   lively.update(o, dt)                every frame, once the thing o ({ mesh, it, state }) is in its place;  lively.step(o, power)   Xeno put a paw down
import * as THREE from 'three';
import { craft } from './craft.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp;
const STILL = 0.003 ** 2; // a part that has moved less than this (in the model's units) stays as it is drawn
const NOTES = [1, 1.122, 1.335, 1.498]; // four paws, four notes that sound well in any order

export const live = (geo, how) => { geo.userData.live = how; return geo; };
export function liveCraft(parts) {
  const g = craft(parts), P = g.attributes.position, joints = new Map(); let n = 0;
  for (const [geo] of parts) {
    const count = (geo.index || geo.attributes.position).count, L = geo.userData.live;
    if (L) { let J = joints.get(L.id); if (!J) { const axis = L.tip.clone().sub(L.pivot), len = axis.length(); joints.set(L.id, J = { ...L, axis: axis.divideScalar(len), len, at: [], far: [], lamps: [] }); }
      for (let i = n; i < n + count; i++) { const t = clamp(V().fromBufferAttribute(P, i).sub(J.pivot).dot(J.axis) / J.len, 0, 1); J.at.push(i); J.far.push(t ** 1.6); if (L.lamp) J.lamps.push(i); } }
    n += count;
  }
  g.userData.live = { joints: [...joints.values()], pos: P.array.slice(), nor: g.attributes.normal.array.slice() };
  for (const k of ['position', 'normal', 'glow']) g.attributes[k].setUsage(THREE.DynamicDrawUsage); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.3; return g;
}

export function createLively({ snd, joy }) {
  const a = V(), b = V(), d = V(), r = V(), inv = new THREE.Quaternion(), q = new THREE.Quaternion(), m = new THREE.Matrix4(); let paw = 0, T = 0;
  function ring(o, power) { o.rung = 0; snd.play('jingle', { at: o.mesh, power, pitch: NOTES[paw++ % 4] }); }
  function update(o, dt) {
    const L = o.mesh.geometry.userData.live; if (!L) return; if (!o.mesh.visible || o.mesh.scale.x < 0.01) { o.lag = null; return; }
    T += dt; o.rung = (o.rung ?? 9) + dt; const g = o.mesh.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, k = o.mesh.scale.x, fresh = !o.lag; o.mesh.updateMatrixWorld(); inv.copy(o.mesh.quaternion).invert(); o.lag ||= L.joints.map(() => ({ p: V(), v: V(), was: V() }));
    const happy = o.state === 'worn' ? clamp((joy() - 0.35) / 0.4, 0, 1) : 0; o.happy = (o.happy || 0) + (happy - (o.happy || 0)) * Math.min(1, dt * 3); let fast = 0, moved = false, turned = false;
    L.joints.forEach((J, n) => {
      const s = o.lag[n]; r.copy(J.tip).applyMatrix4(o.mesh.matrixWorld); if (fresh || r.distanceTo(s.was) > 0.6) { s.p.copy(r); s.v.set(0, 0, 0); s.was.copy(r); }
      const steps = Math.max(1, Math.ceil(dt * 120)), h = dt / steps, w = J.w; // its spring pulls it to where it belongs, the air holds it back
      for (let i = 1; i <= steps; i++) { a.lerpVectors(s.was, r, i / steps).sub(s.p).multiplyScalar(w * w).addScaledVector(s.v, -2 * J.damp * w); s.v.addScaledVector(a, h); s.p.addScaledVector(s.v, h); }
      d.copy(s.p).sub(r); const far = J.most * k; if (d.length() > far) { d.setLength(far); s.p.copy(r).add(d); s.v.multiplyScalar(0.7); }
      fast = Math.max(fast, b.copy(r).sub(s.was).divideScalar(Math.max(dt, 1e-3)).sub(s.v).length() / (J.len * k)); s.was.copy(r); d.applyQuaternion(inv).divideScalar(k); const e = s.d ||= V(9, 9, 9);
      if (J.kind === 'sway') {
        d.x += Math.sin(T * 1.7 + n * 1.3) * 0.02 + Math.sin(T * 7 + n * 2.6) * 0.05 * o.happy; const drop = d.lengthSq() * 0.4 / J.len;
        if (e.distanceToSquared(d) > STILL) { e.copy(d); moved = true; const x = d.x - J.axis.x * drop, y = d.y - J.axis.y * drop, z = d.z - J.axis.z * drop; for (let i = 0; i < J.at.length; i++) { const v = J.at[i] * 3, t = J.far[i]; P[v] = L.pos[v] + x * t; P[v + 1] = L.pos[v + 1] + y * t; P[v + 2] = L.pos[v + 2] + z * t; } }
      } else if (e.distanceToSquared(d) > STILL) {
        e.copy(d); moved = turned = true; q.setFromUnitVectors(J.axis, b.copy(J.axis).multiplyScalar(J.len).add(d).normalize());
        const [A, B, C, , D, E, F, , G, H, I] = m.makeRotationFromQuaternion(q).elements, { x: X, y: Y, z: Z } = J.pivot, p = L.pos, n0 = L.nor;
        for (let i = 0; i < J.at.length; i++) { const v = J.at[i] * 3, x = p[v] - X, y = p[v + 1] - Y, z = p[v + 2] - Z, l = n0[v], j = n0[v + 1], u = n0[v + 2]; P[v] = A * x + D * y + G * z + X; P[v + 1] = B * x + E * y + H * z + Y; P[v + 2] = C * x + F * y + I * z + Z; N[v] = A * l + D * j + G * u; N[v + 1] = B * l + E * j + H * u; N[v + 2] = C * l + F * j + I * u; }
      }
      if (J.lamps.length) { const lit = 0.05 + o.happy * (1.2 + 0.2 * Math.sin(T * 5 + n * 1.6)); if (Math.abs(lit - (s.lit ?? 9)) > 0.01) { s.lit = lit; for (const i of J.lamps) g.attributes.glow.array[i] = lit; g.attributes.glow.needsUpdate = true; } }
    });
    if (moved) g.attributes.position.needsUpdate = true; if (turned) g.attributes.normal.needsUpdate = true;
    if (o.it.rings && (o.state === 'worn' || o.state === 'held') && fast > 7 && o.rung > 0.3) ring(o, clamp(fast / 30, 0.15, 0.6)); // shaken, or a hard landing
  }
  return { update, step(o, power) { if (o.it.rings && o.state === 'worn' && o.mesh.visible && o.rung > 0.11) ring(o, power); } };
}
