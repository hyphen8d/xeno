// Xeno: the two skins that do something. skin.js draws them; this is their picture and what a hand does to them.
//   coatPicture(U)                      paints the picture, the first time a skin is owned: red = frost ferns, green = stars, blue = soft clouds, alpha = when each star twinkles
//   const coats = createCoats({ U, rig, own, mind, motes })     coats.update(dt)   after rig.update
// Galaxy: U.uPet brightens the stars while he pets it. Frost: every spot he touches melts (U.uMelt, places on the resting body, so a hole
// stays where it is when Xeno moves) and freezes over again after a while.
import * as THREE from 'three';
import { fbm } from './shipkit.js';

const N = 512, SPOTS = 6, HOLD = 3, REGROW = 7; // seconds a melted spot stays open, and how long it takes to freeze over
export function coatPicture(U) {
  if (U.uCoat.value.image.width === N) return; const D = new Uint8Array(N * N * 4); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#000'; c.fillRect(0, 0, N, N); c.lineCap = 'round';
  const line = (x, y, u, v, w, k) => { c.strokeStyle = `rgba(255,255,255,${k})`; c.lineWidth = w; for (const i of [-N, 0, N]) for (const j of [-N, 0, N]) { if (Math.max(x, u) + i < -4 || Math.min(x, u) + i > N + 4 || Math.max(y, v) + j < -4 || Math.min(y, v) + j > N + 4) continue; c.beginPath(); c.moveTo(x + i, y + j); c.lineTo(u + i, v + j); c.stroke(); } }; // over the edge and in on the other side, so it tiles
  const fern = (x, y, q, len, w, deep) => { const n = Math.max(3, Math.round(len / 9)), bend = (rnd() - 0.5) * 0.09; for (let i = 0; i < n; i++) { const k = 1 - i / n, s = len / n, u = x + Math.cos(q) * s, v = y + Math.sin(q) * s; line(x, y, u, v, Math.max(0.8, w * k), 0.55 + 0.4 * k); x = u; y = v; q += bend; if (deep && i) for (const side of [-1, 1]) fern(x, y, q + side * 1.02, len * (deep > 1 ? 0.4 : 0.3) * k * (0.8 + rnd() * 0.4), w * 0.6, deep - 1); } };
  for (let i = 0; i < 13; i++) { const x = rnd() * N, y = rnd() * N, q = rnd() * 6.283; for (let j = 0; j < 3; j++) fern(x, y, q + j * 2.094 + rnd() * 0.4, 70 + rnd() * 60, 3.2, 2); }
  const ice = c.getImageData(0, 0, N, N).data;
  for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) { const v = 255 * Math.max(0, Math.min(1, 0.5 + 1.7 * (fbm(x / 128, y / 128, 4, 4) - 0.48))); for (const o of [0, 4, N * 4, N * 4 + 4]) D[(y * N + x) * 4 + o + 2] = v; }
  for (let i = 0; i < N * N; i++) D[i * 4] = ice[i * 4];
  for (let i = 0; i < 230; i++) { const x = rnd() * N, y = rnd() * N, big = rnd() ** 5, r = 1.5 + big * 3.2, when = rnd() * 255, R = Math.ceil(r * 3); for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) { const X = Math.floor(x + k), Y = Math.floor(y + j), dx = X - x, dy = Y - y, e = Math.hypot(dx, dy) / r, v = Math.min(1, Math.exp(-e * e * 1.6) * 1.15 + big * 0.6 * Math.exp(-Math.abs(dx * dy) * 0.5 - e)), o = (((Y + N) % N) * N + (X + N) % N) * 4; if (v * 255 > D[o + 1]) { D[o + 1] = v * 255; D[o + 3] = when; } } }
  const t = new THREE.DataTexture(D, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; U.uCoat.value = t;
}

export function createCoats({ U, rig, own, mind, motes }) {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), m = new THREE.Matrix4(), M = U.uMelt.value, age = M.map(() => 0); let mist = 0, body = null;
  function onBody(p, out) { // the place on the resting body under a hand in the room
    let best = null, d = 9; for (const B of rig.balls) { const e = p.distanceTo(B.p) - B.r; if (e < d) { d = e; best = B; } } if (!best || d > 0.2) return false;
    const bone = rig.bones[best.i]; out.copy(p).applyMatrix4(m.copy(bone.matrixWorld).invert()).sub(best.o); if (out.lengthSq() < 1e-6) out.y = 1; out.setLength(best.r0).add(best.o).add(rig.rest(best.i)); return true;
  }
  return {
    update(dt) {
      if (body !== rig.anatomy) { body = rig.anatomy; for (const s of M) s.w = 0; } // it grew: another body
      const pet = U.uPet; pet.value += ((mind.stroked ? 1 : 0) - pet.value) * Math.min(1, dt * (mind.stroked ? 3 : 0.7)); mist -= dt;
      M.forEach((s, i) => { age[i] += dt; if (age[i] > HOLD && s.w > 0) s.w = Math.max(0, s.w - dt / REGROW); });
      if (own.s.worn.skin !== 'frost' || !mind.touched) return;
      for (const u of U.uTouch.value) {
        if (u.w < 0.3 || !onBody(a.set(u.x, u.y, u.z), b)) continue; let i = -1, near = 0.13; M.forEach((s, j) => { const d = Math.hypot(s.x - b.x, s.y - b.y, s.z - b.z); if (s.w > 0 && d < near) { near = d; i = j; } });
        if (i < 0) { i = M.reduce((n, s, j) => (s.w < M[n].w || (s.w === M[n].w && age[j] > age[n]) ? j : n), 0); M[i].set(b.x, b.y, b.z, 0); }
        const s = M[i], was = s.w; s.w = Math.min(1, s.w + dt * 1.8 * u.w); age[i] = 0; if (was < 1 && mist < 0) { mist = 0.09; motes.puff(a, { n: 1, color: 0xd8f2ff, speed: 0.1, size: 0.018, spread: 0.04, life: 1.1, up: 0.25 }); }
      }
    },
  };
}
