// Xeno: tricks. He draws a shape in light and Xeno does the trick that belongs to it: a circle is a spin, a line up a jump, a line down
// lying down, a line sideways a roll. A new one Xeno has to learn: it gets it half right, he pets it for trying, and after TRIES good
// tries it knows it for good. The shapes come one at a time, and nothing says which are still to come.
//   const tricks = createTricks({ scene, camera, rig, snd, motes, buzz, hint, player, U, data, save, own, stroked, onGood, onOpen, clear })
//        stroked() is he petting it right now;  onGood({ mission, done, name })  a good try counted;  onOpen(on);  clear(hand) false: this hand is busy with something else
//   tricks.ready_      may he use it yet;  tricks.toggle()  tricks.open()  tricks.close()   tricks.on
//   tricks.list()      the ones Xeno knows and the one it is learning: { id, name, icon, n, of };  tricks.tap(id)  shows that shape again
//   tricks.down(ray)  tricks.trace(ray)  tricks.lift()   drawing on a screen;  tricks.key(n)  the shape draws itself (keys 1 to 4)
//   tricks.petting     it waits for his thanks, so on a screen a drag over Xeno pets it instead of drawing
//   tricks.update(dt, hands)   every frame; hands: in the headset, where a pinch draws
//   ready, begin, run, drop    a game for mind.js, like ribbon.js
// What Xeno knows is data.tricks: { spin: good tries, ... }. TRICKS, with the numbers, is in own.js.
import * as THREE from 'three';
import { ROUND, TRICKS, TRIES } from './own.js';
import './icons.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep, TAU = Math.PI * 2;
const NOTES = [1, 1.25, 1.5], IDLE = 75, AGAIN = 14;       // pitch of each good try;  seconds without drawing before Tricks closes by itself, and before Xeno shows the shape again
const FAR = 0.8, AHEAD = 0.42;                             // how far off he draws, on a screen and in the headset (metres)
const N = 72, G = 49, BACK = 0.55;                         // points in his line and in the faint shape;  how far a big Xeno steps back, so there is room (a small one stays on its pad)
const SHAPE = { circle: (k) => [Math.sin(k * TAU), Math.cos(k * TAU)], up: (k) => [0, k * 2 - 1], down: (k) => [0, 1 - k * 2], side: (k) => [k * 2 - 1, 0] };

// What did he draw? pts: [[x, y], ...], y up. { shape: 'circle' | 'up' | 'down' | 'side' | null, dir: 1 | -1 }, or null when it is too small to be anything. A child draws it, so it is forgiving
export function readShape(pts, small = 0.05) {
  if (pts.length < 2) return null; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys); if (Math.max(w, h) < small) return null;
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1])); const L = cum.at(-1), rough = []; // 25 points, evenly spaced: a shaky line gets smooth
  for (let i = 0, j = 1; i < 25; i++) { const d = L * i / 24; while (j < pts.length - 1 && cum[j] < d) j++; const k = clamp((d - cum[j - 1]) / (cum[j] - cum[j - 1] || 1), 0, 1); rough.push([xs[j - 1] + (xs[j] - xs[j - 1]) * k, ys[j - 1] + (ys[j] - ys[j - 1]) * k]); }
  const even = rough.map((_, i) => [0, 1].map(j => { const q = rough.slice(Math.max(0, i - 2), i + 3); return q.reduce((s, p) => s + p[j], 0) / q.length; })); let way = 0; for (let i = 1; i < 25; i++) way += Math.hypot(even[i][0] - even[i - 1][0], even[i][1] - even[i - 1][1]);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2; let round = 0; for (let i = 1; i < 25; i++) { const d = Math.atan2(even[i][1] - cy, even[i][0] - cx) - Math.atan2(even[i - 1][1] - cy, even[i - 1][0] - cx); round += Math.atan2(Math.sin(d), Math.cos(d)); }
  if (Math.abs(round) > 4.3 && Math.min(w, h) > Math.max(w, h) * 0.35) return { shape: 'circle', dir: round < 0 ? 1 : -1 }; // 1: clockwise
  const dx = xs.at(-1) - xs[0], dy = ys.at(-1) - ys[0]; if (Math.hypot(dx, dy) < way * 0.8) return { shape: null, dir: 1 };
  return Math.abs(dy) > Math.abs(dx) * 1.3 ? { shape: dy > 0 ? 'up' : 'down', dir: 1 } : Math.abs(dx) > Math.abs(dy) * 1.3 ? { shape: 'side', dir: Math.sign(dx) } : { shape: null, dir: 1 };
}

const CSS = `body.tricks #go { visibility: hidden; }
#tricks { position: fixed; z-index: 3; bottom: max(18px, env(safe-area-inset-bottom)); left: 50%; transform: translateX(-50%); display: flex; gap: 12px; } #tricks[hidden] { display: none; }
#tricks button { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; min-width: 104px; height: 78px; padding: 0 12px; border-radius: 20px; font-size: 21px; line-height: 1; background: var(--lilac); box-shadow: 0 3px 14px rgba(12,10,36,.45); } #tricks button::before { width: 34px; height: 34px; margin: 0; } #tricks button:active { background: var(--gold); } #tricks button:focus-visible { outline: 4px solid var(--gold); outline-offset: 3px; }
#tricks .new { color: var(--gold); background: var(--night); box-shadow: inset 0 0 0 3px rgba(255,207,135,.6); } #tricks .done { background: var(--teal); } #tricks .key { position: absolute; left: 10px; top: 8px; font-size: 15px; opacity: .6; } @media (pointer: coarse) { #tricks .key { display: none; } }
@media (max-width: 640px) { #go, #tricks { gap: 8px !important; } #go button, #go [data-icon], #tricks button { min-width: 0; padding: 0 9px; font-size: 16px; } #tricks button { height: 70px; } #tricks button::before { width: 28px; height: 28px; } #tricks { bottom: calc(max(8px, env(safe-area-inset-bottom)) + 32px); } }
@media (max-height: 480px) { #tricks button { flex-direction: row; gap: 8px; height: 54px; font-size: 18px; } #tricks button::before { width: 26px; height: 26px; } #tricks .key { display: none; } }`;

export function createTricks({ scene, camera, rig, snd, motes, buzz, hint, player, U, data, save, own, stroked, onGood, onOpen, clear = () => true }) {
  const a = V(), b = V(), c = V(), mid = V(), right = V(1), up = V(0, 1), at = V(), look = V(), tip = V(), want = rig.want;
  let on = false, clock = 0, idle = 0, drew = 0, phase = '', t = 0, now = null, dir = 1, k0 = 0, step = 0, love = 0, queue = null, pause = false, round = 0, shown = {}, asked = false, tumbling = false;
  let line = [], gap = 0.006, hand = null, drawing = false, self = null, end = 0, good = false, hum = 0, place = false, move = false, faint = null, faintT = 0, ghost = 0, grow = 1;
  const tries = (id) => data.tricks?.[id] || 0, knows = (id) => tries(id) >= TRIES, of = (id) => TRICKS.find(x => x.id === id), next = () => { const n = TRICKS.find(x => !knows(x.id)); return n && !(pause && !tries(n.id)) ? n : null; }; // after it learned one, he plays with that first

  // ---- light: his line and the faint shape, two strips in one mesh
  const geo = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array((N + G) * 6), 3).setUsage(THREE.DynamicDrawUsage), D = new Float32Array((N + G) * 6), ix = [];
  for (let i = 0; i < N + G; i++) { const g = i >= N, k = g ? (i - N) / (G - 1) : i / (N - 1); D.set([-1, k, g ? 1 : 0, 1, k, g ? 1 : 0], i * 6); if (i && i !== N) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
  geo.setAttribute('position', P); geo.setAttribute('info', new THREE.BufferAttribute(D, 3)); geo.setIndex(ix);
  const uni = { uGlow: U.uGlow, uTime: { value: 0 }, uLine: { value: 0 }, uGood: { value: 0 }, uGhost: { value: 0 }, uGrow: { value: 1 } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: uni,
    vertexShader: 'attribute vec3 info; varying vec3 vI; void main(){ vI = info; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vI; uniform vec3 uGlow; uniform float uTime, uLine, uGood, uGhost, uGrow; void main(){ float x = abs(vI.x), core = smoothstep(0.4, 0.15, x), halo = pow(1.0 - x, 2.0); vec3 g = mix(uGlow, vec3(1.0, 0.78, 0.4), uGood);
      if (vI.z < 0.5) { gl_FragColor = vec4((mix(g, vec3(1.0), 0.65) * core * 1.5 + g * halo * 0.9) * uLine, min(1.0, core + halo * 0.5) * uLine); return; }
      if (vI.y > uGrow) discard; float dash = smoothstep(0.32, 0.22, abs(fract(vI.y * 16.0) - 0.5)), run = fract(uTime * 0.45), q = vI.y - run, head = uGrow < 1.0 ? smoothstep(0.09, 0.0, uGrow - vI.y) : smoothstep(-0.14, 0.0, q) * step(q, 0.0); // a light runs along it, the way to draw
      float k = max(dash * 0.72, head); gl_FragColor = vec4((mix(uGlow, vec3(1.0), 0.35 + 0.4 * head) * core * (0.5 + 1.1 * head) + uGlow * halo * 0.6) * k * uGhost, core * k * 0.9 * uGhost); }` }));
  mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 7; scene.add(mesh); const eye = V(), s0 = V(), s1 = V();
  function strip(o, n, point, wide) { // turned to his eyes
    for (let i = 0; i < n; i++) { point(i, a); point(Math.max(0, i - 1), b); point(Math.min(n - 1, i + 1), c); s0.copy(c).sub(b); s1.copy(eye).sub(a); s0.cross(s1); if (s0.lengthSq() < 1e-12) s0.copy(right); s0.setLength(wide(i / (n - 1))); P.setXYZ((o + i) * 2, a.x - s0.x, a.y - s0.y, a.z - s0.z); P.setXYZ((o + i) * 2 + 1, a.x + s0.x, a.y + s0.y, a.z + s0.z); } P.needsUpdate = true;
  }
  const size = () => (player.vr ? 0.13 : 0.18 * Math.min(1, camera.aspect * 1.3)), spot = (shape, k, o) => { const [x, y] = SHAPE[shape](k), r = size(); return o.copy(mid).addScaledVector(right, x * r).addScaledVector(up, y * r); };
  function anchor(dt) { // where the faint shape floats: between him and Xeno, in the headset where a child's arm gets to all of it
    if (player.vr) { a.copy(rig.pos).sub(player.head).setY(0); if (a.lengthSq() < 0.01) a.set(0, 0, -1); a.normalize(); b.copy(player.head).addScaledVector(a, AHEAD); b.y -= 0.24; const d = b.distanceTo(mid); if (!place) mid.copy(b); else { if (d > 0.18) move = true; else if (d < 0.02) move = false; if (move && !drawing) mid.lerp(b, Math.min(1, dt * 3)); } right.set(-a.z, 0, a.x); up.set(0, 1, 0); } // it stays put while his head moves a little
    else { right.set(1, 0, 0).applyQuaternion(camera.quaternion); up.set(0, 1, 0).applyQuaternion(camera.quaternion); a.copy(rig.pos); a.y += rig.size * 0.72; camera.getWorldPosition(b); a.sub(b).normalize(); b.addScaledVector(a, FAR); if (!place) mid.copy(b); else if (phase === 'wait' && !drawing) mid.lerp(b, Math.min(1, dt * 1.5)); } place = true;
  }

  // ---- drawing
  function begin(p, h) { line = [p.clone()]; gap = 0.006; hand = h; drawing = true; end = 0; idle = hum = 0; good = false; tip.copy(p); snd.play('grab', { at: p, vol: 0.4 }); if (h) buzz(h, 0.3, 25); }
  function add(p) {
    const l = line.at(-1), d = l.distanceTo(p); tip.copy(p); if (d < gap) return; line.push(p.clone()); if (line.length >= N) { line = line.filter((_, i) => i % 2 === 0); gap *= 2; } // a long one gets coarser, it never stops
    motes.puff(p, { n: 1, color: U.uGlow.value.getHex(), speed: 0.08, size: 0.014, life: 0.7 }); if ((hum += d) > 0.07) { hum = 0; snd.play('chime', { at: p, vol: 0.5, power: 0.2, pitch: clamp(1 + b.copy(p).sub(mid).dot(up) * 2, 0.6, 1.8) }); if (hand) buzz(hand, 0.12, 15); } // the higher the hand, the higher the note
  }
  function finish(given) { // he let go: what is it?
    drawing = false; self = null; hand = null; const flat = line.map(p => { b.copy(p).sub(line[0]); return [b.dot(right), b.dot(up)]; }), r = given ? { shape: given.shape, dir: 1 } : readShape(flat); end = 0.0001; idle = 0; if (!r) { line = []; return; }
    const x = TRICKS.find(x => x.shape === r.shape), it = x && (knows(x.id) || x === next()) ? x : null; good = !!it; if (it) { hint.done('trick'); faint = null; snd.play('glint', { at: tip, pitch: 1.2 }); } else { for (let i = 0; i < line.length; i += 3) motes.puff(line[i], { n: 1, color: U.uGlow.value.getHex(), speed: 0.15, size: 0.016, up: -0.2 }); }
    if (!on || !phase || phase === 'come') return; const free = ['wait', 'huh', 'show', 'glad', 'reward'].includes(phase); if (it) { if (free) start(it, r.dir); else queue = [it, r.dir]; } else if (free && phase !== 'reward') go('huh');
  }
  function light(dt) {
    clock += dt; uni.uTime.value = clock; if (on || line.length) anchor(dt); eye.copy(player.head);
    if (self) { self.k = Math.min(1, self.k + dt / 0.55); add(spot(self.it.shape, self.k, s0.clone())); if (self.k >= 1) finish(self.it); }
    if (end) { end += dt; const k = Math.min(1, end / (good ? 0.55 : 0.7)); if (good) for (const p of line) p.lerp(rig.head, Math.min(1, dt * (2 + 22 * k * k))); /* the light flies to Xeno's head: it understood */ uni.uLine.value = 1 - k ** 3; uni.uGood.value = good ? Math.min(1, k * 4) : 0; if (k >= 1) { if (good) motes.puff(rig.head, { n: 16, color: 0xffd37a, speed: 0.5, size: 0.02, spread: 0.06 }); line = []; end = 0; } } else { uni.uLine.value = 1; uni.uGood.value = 0; }
    const g = on && !drawing && !end ? (faintT > 0 ? faint : null) || (phase === 'show' || phase === 'wait' || phase === 'huh' ? next() : null) : null; if (g) { if (ghost < 0.02) faint = g; if (faint !== g) ghost = Math.max(0, ghost - dt * 6); else ghost = Math.min(1, ghost + dt * 3); } else if (!drawing || !next()) ghost = Math.max(0, ghost - dt * 5); else ghost += (0.5 - ghost) * Math.min(1, dt * 5); faintT -= dt; // while he draws it stays, a little fainter
    grow = phase === 'show' && !drawing && !(faintT > 0) ? ss(t, 0.7, 2.6) : 1; uni.uGhost.value = ghost; uni.uGrow.value = grow; mesh.visible = line.length > 1 || (ghost > 0.02 && !!faint); if (!mesh.visible) return; mesh.material.depthTest = player.vr;
    const n = line.length, w = player.vr ? 0.011 : 0.017; if (n > 1) strip(0, N, (i, o) => o.copy(line[Math.min(i, n - 1)]), (k) => { const q = k * (N - 1) / (n - 1); return q > 1 ? 0 : w * Math.min(1, 0.35 + q * 3, 0.45 + (1 - q) * 6); }); else for (let i = 0; i < N * 2; i++) P.setXYZ(i, 0, 0, 0);
    if (faint) strip(N, G, (i, o) => spot(faint.shape, i / (G - 1), o), () => w * 0.85); P.needsUpdate = true;
  }

  // ---- Xeno's side of it
  const go = (p) => { phase = p; t = step = k0 = 0; };
  function start(it, d) { if (phase === 'reward') hint.done('praise'); now = it; dir = d; love = 0; asked = false; go('think'); }
  const HOW = { // k: 0..1 through it, n: good tries so far. Half right, nearly, right; and what it knows it does with a flourish
    spin: { d: [2.4, 2.4, 1.5, 1.7], run(k, n, dt, kit) {
      const turn = n === 0 ? Math.PI * 0.9 * (ss(k, 0.05, 0.4) - ss(k, 0.62, 0.98)) : n === 1 ? TAU * (0.7 * ss(k, 0.02, 0.45) + 0.3 * ss(k, 0.6, 0.92)) : TAU * (n > 2 ? 2 : 1) * ss(k, 0.04, 0.92); rig.yaw -= (turn - k0) * dir; k0 = turn; want.wag = 0.8; want.fins = 0.9;
      if (n === 0 && k > 0.38 && k < 0.64) { want.headRoll = 0.35; if (!step) { step = 1; snd.say('curious'); } } else if (n === 1) { want.roll = Math.sin(t * 8) * 0.1; want.headRoll = Math.sin(t * 7) * 0.2; } else want.headRoll = 0; want.look = n === 0 && k > 0.35 && k < 0.7 ? look : null; } },
    jump: { d: [1.9, 1.5, 1.6, 1.6], run(k, n, dt, kit) {
      want.fins = 0.9; want.neck = -0.25; if (n === 0) { const q = Math.floor(t / 0.5); if (q > step - 1 && step < 3) { step = q + 1; rig.bump(step < 3 ? -2 : -1); snd.play('step', { at: rig.pos, power: 0.6 }); } want.pitch = -0.2 * Math.max(0, Math.sin(t / 0.5 * Math.PI)); if (k > 0.75) want.headRoll = 0.3; return; } // it bobs, and its paws stay on the floor
      if (!step) { step = 1; if (n > 1 && kit.floaty()) kit.float(1.1); else kit.leap(rig.pos, n === 1 ? 0.12 : kit.big() || !player.vr ? 0.45 : 0.6, 0.22); } } }, // full of blue light it sails up
    lie: { d: [2, 2.3, 2.6, 2.6], run(k, n, dt, kit) {
      if (n === 0) { if (kit.big()) want.pitch = 0.42 * ss(k, 0, 0.2); else want.sit = 1; want.headRoll = k > 0.5 ? 0.35 : 0; want.wag = 0.7; return; } // sits, or bows. Is this it?
      const down = n === 1 ? k > 0.08 && k < 0.5 : k < 0.86; want.lie = down ? 1 : 0; want.lids = down ? 0.7 : 1.05; want.fins = down ? 0 : 0.9; want.wag = 0.6; want.smile = down ? 0.4 : 0; if (n === 1 && k > 0.5 && !step) { step = 1; rig.bump(1.2); snd.say('excited'); } } }, // up again far too soon
    roll: { d: [2.7, 3.1, 2.2, 2.2], run(k, n, dt, kit) {
      const flat = k > 0.02 && k < 0.88, over = n === 0 ? 1.35 * (ss(k, 0.22, 0.4) - ss(k, 0.66, 0.84)) : n === 1 ? Math.PI * (ss(k, 0.2, 0.42) - ss(k, 0.66, 0.86)) : TAU * ss(k, 0.2, 0.8); want.lie = flat ? 1 : 0; want.wag = flat ? 0.3 : 1; want.fins = 0.3; want.look = null; want.neck = flat ? -0.55 + 2.3 * Math.sin(over / 2) ** 2 : 0; /* on its back it tucks its chin in, or its head would be in the floor */ want.grin = 0.7; want.lids = 0.85; const turn = 1.15 * (ss(k, 0, 0.2) - ss(k, 0.84, 1)); rig.yaw += (turn - k0) * dir; k0 = turn; // side on, so he sees all of it
      const wriggle = n === 1 && k > 0.42 && k < 0.66 ? Math.sin(t * 16) * 0.16 : 0; if (n < 2 && k > 0.42 && !step) { step = 1; snd.say(n ? 'happy' : 'curious'); } tip2(over ? -(over + wriggle) * dir : 0); } },
  };
  function tip2(v) { rig.tumble = v; if (!v === !tumbling) return; tumbling = !!v; rig.air = tumbling; rig.vy = 0; if (!v) snd.play('land', { at: rig.pos, power: 0.4 }); } // its paws let go of the floor while it rolls
  function shift(to, kit, dt) { a.copy(to).sub(rig.pos).setY(0); const d = a.length(); kit.faceTo(player.head, dt, 3); if (d < 0.05) { kit.slow(dt); return true; } a.setLength(clamp(d * 3, 0.15, 0.8)); rig.vel.lerp(a, Math.min(1, dt * 8)); return false; } // a few steps, still facing him
  function sweep(shape, k) { const [x, y] = SHAPE[shape](k), e = Math.min(1, t * 3, (3 - t) * 4); want.show = 1; want.sway = x * e; want.whip = y * e; }
  function tally(kit) { if (++round < ROUND) return; round = 0; pause = false; motes.puff(rig.head, { n: 50, color: 0xffd37a, speed: 1.2, size: 0.026, spread: 0.12, up: 0.4 }); kit.played('tricks'); } // so many good ones are a round, and a round counts like a fetch
  function thanks(kit) { // petted for trying
    const id = now.id, mission = own.job()?.id === 'tricks', n = tries(id) + 1; data.tricks = { ...data.tricks, [id]: n }; save(); hint.done('praise'); snd.play('glint', { at: rig.head, pitch: NOTES[(n - 1) % 3] }); motes.puff(rig.head, { n: 26, color: 0xffd37a, speed: 0.7, size: 0.022, spread: 0.1, up: 0.4 }); kit.happy(0.3); tally(kit);
    const done = n >= TRIES; if (done) pause = true; onGood({ mission, done, name: now.name }); if (done) { snd.say('proud'); go('learned'); } else { snd.say('happy'); go('glad'); }
  }
  function calm() { want.roll = want.pitch = want.sit = want.lie = want.neck = want.mouth = want.show = want.sway = want.whip = want.headRoll = want.smile = want.grin = 0; want.reach = null; want.paw = null; want.lids = 1; want.pupil = 0.9; want.fins = 0.6; want.wag = 0.5; want.wagSpeed = 9; want.look = look; }
  function run(dt, kit) {
    if (!on && !kit.jumping() && phase !== 'try') return false; t += dt; if (!drawing) idle += dt; if (idle > IDLE) close();
    const big = kit.big(), rest = kit.home(at); if (phase !== 'reward') rest.z -= big ? BACK : rig.size * (player.vr ? 0.65 : 0.45); /* room to draw, and to perform */ if (phase !== 'reward' || !stroked()) calm(); look.lerp(drawing ? tip : player.head, Math.min(1, dt * (drawing ? 9 : 5)));
    if (phase === 'come') { if ((kit.go(rest, 1.3 + rig.size * 1.4, dt, big ? 0.15 : 0.1) && kit.faceTo(player.head, dt, 5) < 0.2) || t > 9) go('wait'); return true; }
    if (phase === 'try') {
      const n = Math.min(3, tries(now.id)), k = Math.min(1, t / HOW[now.id].d[n]); if (!kit.jumping()) kit.slow(dt); HOW[now.id].run(k, n, dt, kit); if (k < 1 || kit.jumping()) return true;
      tip2(0); if (n >= TRIES) { snd.say(Math.random() < 0.5 ? 'happy' : 'proud'); snd.play('glint', { at: rig.head, pitch: NOTES[round] }); motes.puff(rig.head, { n: 20, color: U.uGlow.value.getHex(), speed: 0.7, size: 0.02, spread: 0.1 }); kit.happy(0.1); tally(kit); go('glad'); } else { snd.say('call'); go('reward'); hint.want('praise'); } return true;
    }
    if (phase === 'reward') { // was that right? It comes to be petted for it, for as long as it takes
      const there = shift(rest, kit, dt); if (big) kit.attend(); if (stroked()) { idle = 0; kit.pleased(dt); if ((love += dt) > 0.8) thanks(kit); return true; }
      if (!there) return true; want.headRoll = Math.sin(t * 1.3) * 0.22; want.fins = 0.8; want.wag = 0.9; want.sit = big ? 0 : 1; if (t > 6 * (step + 1)) { step++; snd.say('call'); if (!asked) asked = hint.flash('Good Try!', 'Pet Xeno As A Reward.'); } return true;
    }
    shift(rest, kit, dt); if (big) kit.attend();
    if (phase === 'think') { want.headRoll = tries(now.id) >= TRIES ? 0.1 : 0.4; want.fins = 1; want.pupil = 1; if (!step) { step = 1; if (tries(now.id) < TRIES) snd.say('curious'); } if (t > (tries(now.id) >= TRIES ? 0.4 : 0.85)) go('try'); return true; }
    if (phase === 'huh') { want.headRoll = 0.42; want.fins = 0.3; if (!step) { step = 1; snd.say('curious'); } if (t > 1.3) go('wait'); return true; }
    if (phase === 'glad' || phase === 'learned') { const long = phase === 'learned' ? 2.4 : 0.9, w = 1 - ss(t, long - 0.5, long); want.grin = 0.9; want.wag = 1.4; want.wagSpeed = 16; want.fins = 1; want.tap = w > 0.5 ? 1 : 0; want.headRoll = Math.sin(t * 13) * 0.16 * w; if (phase === 'learned' && !step) { step = 1; motes.puff(rig.head, { n: 70, color: 0xffd37a, speed: 1.4, size: 0.03, spread: 0.15, life: 1.6, up: 0.4 }); } if (t > long) { want.tap = 0; if (queue) { const q = queue; queue = null; start(...q); } else go('wait'); } return true; }
    if (phase === 'show') { const n = next(); if (!n || drawing || t > 3) { go('wait'); return true; } const k = ss(t, 0.7, 2.6); sweep(n.shape, k); want.fins = 0.9; if (!step) { step = 1; snd.say('call'); } if (t > 0.7 && k < 1) { spot(n.shape, k, b); motes.puff(b, { n: 1, color: U.uGlow.value.getHex(), speed: 0.1, size: 0.02 }); look.lerp(b, Math.min(1, dt * 8)); rig.bud?.pos(c); if (Math.random() < dt * 24) motes.puff(c, { n: 1, color: U.uGlow.value.getHex(), size: 0.018, to: b.clone(), life: 0.5 }); } return true; } // it draws the shape with its tail
    if (queue) { const q = queue; queue = null; start(...q); return true; } want.headRoll = drawing ? 0.12 : Math.sin(t * 0.9) * 0.08; want.fins = drawing ? 0.95 : 0.6; want.pupil = drawing ? 1 : 0.8; want.sit = big || drawing ? 0 : 1;
    const n = next(); if (n && !drawing && !end && t > (shown[n.id] ? AGAIN : 0.35) && !hint.busy) { shown[n.id] = true; faintT = 0; go('show'); if (n === TRICKS[0]) hint.want('trick'); } return true;
  }
  function drop() { tip2(0); phase = ''; queue = null; want.show = want.sway = want.whip = want.tap = 0; }

  // ---- opening and closing it, and the row of shapes on a screen
  const el = document.createElement('div'), css = document.createElement('style'); css.textContent = CSS; document.head.append(css); el.id = 'tricks'; el.hidden = true; document.body.append(el); let drawn = '';
  el.addEventListener('click', (e) => { const q = e.target.closest('button'); if (!q) return; if (q.dataset.id) tap(q.dataset.id); else { snd.play('button', { vol: 0.5 }); close(); } });
  const list = () => TRICKS.filter(x => knows(x.id) || x === next()).map(x => ({ id: x.id, name: x.name, icon: x.icon, n: Math.min(TRIES, tries(x.id)), of: TRIES, key: TRICKS.indexOf(x) + 1 }));
  function row() { el.hidden = !on || player.vr; document.body.classList.toggle('tricks', on && !player.vr); if (el.hidden) return; const html = list().map(x => `<button data-id="${x.id}" data-icon="${x.icon}"${x.n < x.of ? ' class="new"' : ''}><span class="key">${x.key}</span>${x.n < x.of ? `<span class="pips" role="img" aria-label="${x.name}, ${x.n} of ${x.of}">${Array.from({ length: x.of }, (_, i) => `<i${i < x.n ? ' class="on"' : ''}></i>`).join('')}</span>` : x.name}</button>`).join('') + '<button class="done" data-icon="done">Done</button>'; if (html !== drawn) { drawn = html; el.innerHTML = html; } }
  function open() { if (on || !api.ready_) return; on = true; idle = 0; pause = place = false; shown = {}; row(); onOpen(true); }
  function close() { if (!on) return; on = drawing = false; self = hand = queue = null; faintT = 0; if (!end) line = []; row(); onOpen(false); }
  function tap(id) { if (!on || drawing) return; const x = of(id); if (ghost > 0 && faint !== x) ghost = 0; faint = x; faintT = 5; idle = 0; snd.play('scan', { vol: 0.35 }); } // how did that one go?
  const onRay = (r) => { camera.getWorldDirection(b); camera.getWorldPosition(c); const d = b.dot(r.direction); return r.at(FAR / Math.max(0.2, d), V()); };
  const api = {
    get on() { return on; }, get ready_() { return !!data.born && own.hasToy('ribbon'); }, get petting() { return on && phase === 'reward'; }, get phase() { return phase; }, get drawing() { return drawing; }, mid, mesh, item: null, prey: null, open, close, toggle() { on ? close() : open(); }, list, tap, known: knows, next,
    down(r) { if (on) begin(onRay(r), null); }, trace(r) { if (drawing && !self && !player.vr) add(onRay(r)); }, lift() { if (drawing && !self) finish(); },
    key(n) { const x = TRICKS[n - 1]; if (!on || drawing || !x || !list().some(l => l.id === x.id)) return false; anchor(0); self = { it: x, k: 0 }; begin(spot(x.shape, 0, V()), null); return true; },
    update(dt, hands) {
      if (on) for (const h of hands) { if (h === hand) { if (!h.on || h.released || !h.closed) finish(); else add(h.tip); } else if (!drawing && h.on && h.pressed && !h.holding && !h.near && clear(h) && !(phase === 'reward' && rig.balls.some(B => h.tip.distanceTo(B.p) < B.r + 0.04))) begin(h.tip, h); }
      light(dt); if (on) row();
    },
    ready: () => on, begin() { queue = null; go('come'); snd.say('curious'); }, run, drop,
  };
  return api;
}
