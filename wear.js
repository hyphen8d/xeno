// Xeno: headbands, collars and skins. Small while he holds them, and they swell to fit as they come close to Xeno, so every one fits at
// every size. A skin is a flask: touch Xeno with it and the new skin washes over it from the nose; again takes it off.
//   const wear = createWear({ scene, things, rig, U, own, snd, motes, buzz, mat })
//   wear.add(item, from)      a thing he owns: on Xeno, on its peg (peg(id) says where), or popping out of the Maker at 'from'
//   wear.update(dt)           after rig.update
//   wear.off(item)            back to its peg;  wear.send(item)  it flies to Xeno and goes on by itself
//   wear.step(power)          Xeno put a paw down: bells ring
//   wear.onDress = (item) => {}
// A model with moving parts is made with live() (lively.js); what a hand does to the skins is in coats.js.
// Headbands are modelled around the middle of the skull (1 = skull half width), collars around the neck (1 = neck half width).
import * as THREE from 'three';
import { at, craft, lathe } from './craft.js';
import { coatPicture, createCoats } from './coats.js';
import { KIND } from './finish.js';
import { createLively, live, liveCraft } from './lively.js';
import { SKINS } from './skin.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, Y = V(0, 1);
const BRASS = 0xd9a441, GOLD = 0xe8b04a, BERRY = 0xa3283f, SLOT = 0x1a1020, PLUM = 0x8a2f6b, STAR = 0xffd45e;
const star = (r, d) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5 + Math.PI / 2, k = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(q) * k, Math.sin(q) * k); } return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); };

const MODELS = {
  antenna() { // a band from ear to ear, with two springy antennae that bob and light up (lively.js)
    const arc = (r, t, wide) => new THREE.TorusGeometry(r, t, t > 0.03 ? 6 : 4, 24, Math.PI * 0.76).rotateZ(Math.PI * 0.12).scale(1, 0.98, wide), Z = 0.1, parts = [[at(arc(1.0, 0.055, 2.3), [0, 0, Z]), PLUM]];
    for (const z of [-0.115, 0.115]) parts.push([at(arc(1.045, 0.022, 1), [0, 0, Z + z]), BRASS, 0.2]);
    for (const x of [-1, 1]) {
      const q = 0.37, pivot = V(x * Math.sin(q) * 1.04, Math.cos(q) * 1.02, Z), axis = V(x * 0.36, 1, 0.16).normalize(), turn = new THREE.Quaternion().setFromUnitVectors(Y, axis), up = (g) => g.applyQuaternion(turn).translate(pivot.x, pivot.y, pivot.z), how = { id: x, kind: 'sway', pivot, tip: pivot.clone().addScaledVector(axis, 1.02), w: 19, damp: 0.13, most: 0.6 };
      const coil = Array.from({ length: 37 }, (_, i) => { const k = i / 36, r = 0.085 - k * 0.03; return V(Math.cos(k * 28.3) * r, 0.06 + k * 0.42, Math.sin(k * 28.3) * r); });
      parts.push([up(lathe([[0.16, -0.03], [0.15, 0.04], [0.1, 0.08], [0, 0.09]], 14)), BRASS, 0.12], [live(up(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 48, 0.021, 3)), how), BRASS, 0.2], [live(up(new THREE.CylinderGeometry(0.022, 0.034, 0.46, 6, 5).translate(0, 0.7, 0)), how), PLUM], [live(up(lathe([[0.03, 0.86], [0.09, 0.9], [0.105, 0.95]], 12)), how), BRASS, 0.2]);
      parts.push([live(up(new THREE.SphereGeometry(0.155, 14, 10).translate(0, 1.03, 0)), { ...how, lamp: true }), 0xcf6c14, 0.05], [at(new THREE.SphereGeometry(0.075, 8, 6), [x * Math.sin(1.19) * 1.0, Math.cos(1.19) * 0.98, Z]), BRASS, 0.2]);
    }
    return parts;
  },
  bells() { // one big bell in front and two small ones on each side, each swinging on its own ring
    const parts = [[new THREE.TorusGeometry(1.06, 0.1, 6, 32).rotateX(Math.PI / 2).scale(1, 1.7, 1), BERRY, 0, KIND.leather]]; for (const y of [-0.15, 0.15]) parts.push([new THREE.TorusGeometry(1.08, 0.03, 5, 32).rotateX(Math.PI / 2).translate(0, y, 0), BRASS, 0.12]);
    for (const [i, q, r] of [[0, 0, 0.3], [1, 0.72, 0.17], [2, -0.72, 0.17], [3, 1.3, 0.14], [4, -1.3, 0.14]]) {
      const out = 1.2 + r * 0.25, pivot = V(Math.sin(q) * out, -0.1, Math.cos(q) * out), y = -r * 1.32, put = (g) => live(g.rotateY(q).translate(pivot.x, pivot.y, pivot.z), { id: i, kind: 'swing', pivot, tip: pivot.clone().setY(pivot.y - r * 1.9), w: i ? 21 + i : 15, damp: 0.11, most: r * 1.1 });
      parts.push([at(new THREE.TorusGeometry(r * 0.32, r * 0.09, i ? 3 : 5, i ? 8 : 12), pivot.toArray(), [0, q, 0]), BRASS, 0.15], [put(new THREE.SphereGeometry(r, i ? 11 : 18, i ? 7 : 12).translate(0, y, 0)), GOLD, 0.1, KIND.brass], [put(new THREE.TorusGeometry(r * 1.0, r * 0.085, i ? 3 : 5, i ? 11 : 24).rotateX(Math.PI / 2).translate(0, y, 0)), BRASS, 0.15]);
      parts.push([put(new THREE.TorusGeometry(r * 0.985, r * 0.05, 3, i ? 6 : 12, Math.PI * 0.62).rotateZ(Math.PI * 1.19).translate(0, y, 0)), SLOT]); if (!i) for (const x of [-1, 1]) parts.push([put(new THREE.SphereGeometry(r * 0.13, 7, 5).translate(x * r * 0.82, y - r * 0.5, 0)), SLOT]); // the slit it rings through
    }
    for (let i = 0; i < 8; i++) { const q = 1.75 + i * 0.397; parts.push([at(new THREE.SphereGeometry(0.055, 6, 4), [Math.sin(q) * 1.16, 0, Math.cos(q) * 1.16]), BRASS, 0.2]); } return parts;
  },
  collar() { // its lights are the colour of Xeno's own
    const parts = [[new THREE.TorusGeometry(1.06, 0.13, 6, 32).rotateX(Math.PI / 2).scale(1, 1.5, 1), 0x2b2458]]; for (const y of [-0.17, 0.17]) parts.push([new THREE.TorusGeometry(1.1, 0.035, 5, 32).rotateX(Math.PI / 2).translate(0, y, 0), BRASS, 0.15]);
    for (let i = 0; i < 10; i++) { const q = i / 10 * Math.PI * 2 + 0.31; parts.push([at(new THREE.SphereGeometry(0.1, 7, 5), [Math.sin(q) * 1.17, 0, Math.cos(q) * 1.17]), 0x9fded0, 2]); }
    parts.push([at(new THREE.OctahedronGeometry(0.2), [0, -0.34, 1.2], [0, 0, 0], [0.8, 1.25, 0.6]), 0xbff5ea, 2], [at(new THREE.TorusGeometry(0.09, 0.03, 6, 14), [0, -0.12, 1.2]), BRASS, 0.2]); return parts;
  },
  scarf() {
    const wrap = new THREE.TorusGeometry(1.08, 0.24, 8, 36); { const p = wrap.attributes.position; for (let i = 0; i < p.count; i++) { const q = Math.atan2(p.getY(i), p.getX(i)); p.setZ(i, p.getZ(i) * 1.25 + Math.sin(q * 3) * 0.07 + Math.sin(q * 11) * 0.02); } wrap.rotateX(Math.PI / 2); wrap.computeVertexNormals(); }
    const tail = (x, l, turn) => { const g = new THREE.BoxGeometry(0.46, l, 0.1, 4, 10, 1), p = g.attributes.position; g.translate(0, -l / 2, 0); for (let i = 0; i < p.count; i++) { const k = -p.getY(i) / l; p.setZ(i, p.getZ(i) + Math.sin(k * 4) * 0.12 + k * 0.75); p.setX(i, p.getX(i) * (0.75 + k * 0.4)); } g.computeVertexNormals(); return at(g, [x, 0.02, 1.2], [0.12, 0, turn]); };
    const parts = [[wrap, PLUM], [tail(0.2, 1.15, 0.22), PLUM], [tail(-0.06, 0.85, -0.2), 0x9d3a7b], [at(new THREE.SphereGeometry(0.27, 14, 10), [0.08, 0, 1.2], [0, 0, 0], [1, 0.85, 0.8]), 0x9d3a7b]];
    for (const [x, y, z, r] of [[0.31, -0.5, 1.66, 0.12], [0.4, -0.86, 1.8, 0.1], [-0.16, -0.5, 1.75, 0.1]]) parts.push([at(star(r, 0.03), [x, y, z], [-0.45, 0, x]), STAR, 0.6]); for (let i = 0; i < 7; i++) { const q = 0.7 + i * 0.7; parts.push([at(star(0.12, 0.03).translate(0, 0, 1.3), [0, Math.sin(i * 5) * 0.08, 0], [0, q, 0]), STAR, 0.6]); } return parts;
  },
  flask(id) { // a skin, bottled
    const [dark, mid, light] = SKINS[id].colors, bits = Array.from({ length: 9 }, (_, i) => { const q = i * 2.4, y = -0.72 + i * 0.115, r = [0.6, 0.67, 0.72, 0.745, 0.75, 0.745, 0.71, 0.63, 0.57][i]; return [at(id === 'galaxy' ? new THREE.OctahedronGeometry(0.05 + (i % 3) * 0.02) : new THREE.ConeGeometry(0.06, 0.2 + (i % 3) * 0.07, 5).rotateX(Math.PI / 2), [Math.sin(q) * r, y, Math.cos(q) * r], id === 'galaxy' ? [0, q, 0] : [0, q, 0]), id === 'galaxy' ? 0xfff0c0 : 0xf2fbff, id === 'galaxy' ? 1.3 : 0.5]; }); // stars in it, or ice on it
    return [...bits, [lathe([[0, -0.9], [0.5, -0.86], [0.72, -0.5], [0.74, -0.1], [0.5, 0.35], [0.24, 0.5], [0.22, 0.72]], 16), mid, 0.5], [lathe([[0.75, -0.42], [0.77, -0.3], [0.755, -0.16]], 16), light, 0.7], [lathe([[0.62, -0.72], [0.73, -0.6], [0.75, -0.5]], 16), dark, 0.3], [at(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 18), [0, 0.78, 0]), BRASS, 0.2], [at(new THREE.TorusGeometry(0.26, 0.06, 6, 20).rotateX(Math.PI / 2), [0, 0.52, 0]), BRASS, 0.2], [at(new THREE.TorusGeometry(0.15, 0.04, 5, 14), [0, 0.98, 0], [0, Math.PI / 2, 0]), BRASS, 0.2]];
  },
};
const cache = {}; export const modelOf = (it) => cache[it.id] ||= it.slot === 'skin' ? craft(MODELS.flask(it.id)) : liveCraft(MODELS[it.id]());
// How each one hangs on its hook at the Maker: where its own middle is from the dip of the hook (metres: up, toward him), and how far it tips forward.
// A headband over the tip, collars and scarves by the ring, a flask by the little ring on its stopper
export const HANG = { antenna: { up: -0.052, out: 0.004, tilt: 0.12 }, bells: { up: -0.046, out: 0, tilt: Math.PI / 2 }, collar: { up: -0.046, out: 0, tilt: Math.PI / 2 }, scarf: { up: -0.042, out: 0, tilt: Math.PI / 2 }, flask: { up: -0.052, out: 0, tilt: 0 } };
export const hangOf = (it) => HANG[it.id] || HANG.flask;
export const MINI = { hat: 0.052, neck: 0.045, skin: 0.05 }; // metres per model unit in his hand and on a peg

export function createWear({ scene, things, rig, U, own, snd, motes, buzz, mat, peg, mind }) {
  const lively = createLively({ snd, joy: () => mind.joy }), coats = createCoats({ U, rig, own, mind, motes }), list = [], a = V(), b = V(), seatP = V(), seatQ = new THREE.Quaternion(), hung = new THREE.Euler(), fits = {}; let body = null, sweep = -9;
  function refit() { // where things sit on this body
    const A = body = rig.anatomy, P = A.P, dir = P.neck2.clone().sub(P.neck1).normalize(), mid = P.neck1.clone().lerp(P.neck2, THREE.MathUtils.lerp(0.1, 0.45, A.a));
    fits.hat = { bone: rig.I.head, p: A.H.clone().sub(P.head), q: new THREE.Quaternion(), k: A.R }; fits.neck = { bone: rig.I.neck1, p: mid.sub(P.neck1), q: new THREE.Quaternion().setFromUnitVectors(Y, dir), k: THREE.MathUtils.lerp(0.245, 0.215, A.a) * Math.max(1, 1.2 - A.a * 0.21) }; /* small ones have thicker necks */ fits.neck.p.addScaledVector(V(0, 0, -1).applyQuaternion(fits.neck.q), fits.neck.k * 0.06); tintLids();
  }
  function seat(slot) { const f = fits[slot], bone = rig.bones[f.bone]; seatP.copy(f.p).applyMatrix4(bone.matrixWorld); bone.getWorldQuaternion(seatQ).multiply(f.q); return f.k * rig.size; }
  // ---- skins
  const cols = (id, o) => SKINS[id || 'own'].colors.forEach((c, i) => o[i].set(c));
  const tintLids = () => { const s = SKINS[own.s.worn.skin]; rig.tintLids(s ? new THREE.Color(s.colors[1]) : null); };
  function skin(id) { U.uPatA.value = U.uPatB.value; U.uSkinA.value.forEach((c, i) => c.copy(U.uSkinB.value[i])); cols(id, U.uSkinB.value); U.uPatB.value = SKINS[id || 'own'].pattern; sweep = 1.7; U.uSweep.value = sweep; }
  function add(it, from = null) {
    if (it.slot === 'skin') coatPicture(U);
    const o = things.add({ kind: 'wear', it, slot: it.slot, color: 0xffd37a, r: 0.055, mesh: new THREE.Mesh(modelOf(it), mat), state: 'rest', still: 0 }); o.k = MINI[it.slot]; o.seat = (out) => { out.copy(peg(it.id)); if (o.state === 'rest' && !peg.open(it.id)) out.y = -9; return out; }; /* its shelf is shut: out of sight and out of reach */ o.size = () => o.k; o.born = from ? 0 : 1; list.push(o);
    if (from) { o.pos.copy(from); o.state = 'hover'; o.at = from.clone(); o.t = 4; } else o.pos.copy(peg(it.id)); if (own.s.worn[it.slot] === it.id && it.slot !== 'skin') o.state = 'worn'; return o;
  }
  function off(o) { if (own.s.worn[o.slot] === o.it.id) own.wear(o.slot, null); if (o.state === 'worn') { o.state = 'home'; o.t = 0; o.vel.set(0, 0.4, 0); } }
  function dress(o) {
    const h = o.hand; if (h) { h.holding = null; o.hand = null; buzz(h, 0.8, 80); } snd.play('unlock', { at: o.pos, vol: 0.7 }); motes.puff(o.pos, { n: 24, color: o.color, speed: 0.5, size: 0.02, spread: 0.06 });
    if (o.slot === 'skin') { const id = own.s.worn.skin === o.it.id ? null : o.it.id; own.wear('skin', id); skin(id); tintLids(); snd.play('glow', { at: rig.pos }); o.state = 'home'; o.t = 0; o.vel.set(0, 0.5, 0); }
    else { const was = list.find(x => x !== o && x.slot === o.slot && x.state === 'worn'); if (was) off(was); o.state = 'worn'; o.on = 0; own.wear(o.slot, o.it.id); }
    api.onDress?.(o.it);
  }
  function send(o) { const h = o.hand; if (h) { h.holding = null; o.hand = null; } if (o.state === 'worn' || o.state === 'send') return; o.state = 'send'; o.t = 0; o.from = o.pos.clone(); snd.play('throw', { at: o.pos, power: 0.2 }); }
  function update(dt) { dressing(dt); coats.update(dt); for (const o of list) lively.update(o, dt); }
  function dressing(dt) {
    if (rig.anatomy !== body) refit(); if (sweep > -2) { sweep -= dt * 1.9; U.uSweep.value = sweep; }
    const shown = rig.group.visible;
    for (const o of list) {
      const mini = MINI[o.slot]; o.born = Math.min(1, o.born + dt * 1.6); o.mesh.visible = true;
      if (o.state === 'worn') {
        const k = seat(o.slot); o.on = Math.min(1, (o.on ?? 1) + dt * 4); const e = o.on * o.on * (3 - 2 * o.on); o.k += (k - o.k) * Math.max(e, 0); o.mesh.scale.setScalar(o.k); o.mesh.position.lerp(seatP, e); o.mesh.quaternion.slerp(seatQ, e); o.mesh.visible = shown; o.free = false; o.r = o.slot === 'hat' ? k * 0.75 : k; continue;
      }
      if (o.state === 'send') {
        o.t = Math.min(1, o.t + dt * 1.25); const e = o.t * o.t * (3 - 2 * o.t), k = o.slot === 'skin' ? mini : seat(o.slot); if (o.slot === 'skin') seatP.copy(rig.mouth); else o.mesh.quaternion.slerp(seatQ, e * 0.3);
        b.copy(seatP); if (o.slot === 'hat') b.y += k * 0.5; o.pos.lerpVectors(o.from, b, e); o.pos.y += Math.sin(e * Math.PI) * 0.1; o.k += (THREE.MathUtils.lerp(mini * peg.big, k, e * e) - o.k) * Math.min(1, dt * 12); o.mesh.scale.setScalar(o.k); if (o.t >= 1) dress(o); continue;
      }
      const shownOff = peg.shown(o.it.id); o.r = shownOff ? 0.075 : 0.055; const stowed = o.state === 'rest'; if (o.state === 'hover' && !peg.out) { o.state = 'home'; o.t = 0; } /* the Maker went down: follow it */ if (stowed) o.mesh.visible = peg.out && peg.open(o.it.id); let want = (shownOff ? mini * peg.big : mini) * (stowed ? 0.4 + 0.6 * peg.arms : 1), near = 0; if (o.state === 'held' && o.hand?.holding !== o) { o.state = 'home'; o.t = 0; }
      if (o.state === 'held' && o.slot !== 'skin' && own.s.worn[o.slot] === o.it.id) own.wear(o.slot, null); // he took it off
      if (o.state === 'held') {
        if (o.slot === 'skin') { let d = 9; for (const B of rig.balls) d = Math.min(d, o.pos.distanceTo(B.p) - B.r); if (d > 0.16) o.free = true; if (shown && o.free && d < 0.045) { o.free = false; dress(o); } }
        else { const k = seat(o.slot), reach = 0.1 + k * 0.6; b.copy(seatP); if (o.slot === 'hat') b.addScaledVector(a.set(0, 1, 0).applyQuaternion(seatQ), k * 0.75); let d = o.pos.distanceTo(b); for (const B of rig.balls) d = Math.min(d, o.pos.distanceTo(B.p) - B.r - 0.03 + reach); /* touching Xeno anywhere will do */ if (d > reach + 0.12) o.free = true; near = shown && o.free ? clamp(1 - (d - reach) / 0.35, 0, 1) : 0; want = THREE.MathUtils.lerp(mini, k, near * near * 0.8); if (near >= 1) dress(o); }
      } else { o.free = true; if (o.state === 'free') { o.state = 'home'; o.t = 0; } }
      o.k += (want * o.born - o.k) * Math.min(1, dt * 12); o.mesh.scale.setScalar(Math.max(1e-4, o.k)); if (o.state === 'rest') { if (shownOff) o.mesh.rotation.set(0.12, o.spin1 = (o.spin1 || 0) + dt * 0.8, 0); else o.mesh.quaternion.setFromEuler(hung.set(hangOf(o.it).tilt, peg.turn - peg.q(o.it.id), 0, 'YXZ')); } else if (near) o.mesh.quaternion.slerp(seatQ, Math.min(1, dt * 8));
    }
  }
  cols(own.s.worn.skin, U.uSkinB.value); U.uPatB.value = SKINS[own.s.worn.skin || 'own'].pattern; U.uSweep.value = -9;
  const api = { list, add, off, send, update, step(power) { for (const o of list) lively.step(o, power); }, onDress: null }; return api;
}
