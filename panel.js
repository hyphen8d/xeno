// Xeno: the menu in the headset, a small standing panel on his left: who Xeno is now, what makes today count, buttons that bring
// over the plant, the toys and the Maker or take him to his bunk, so he never has to aim, Help and Sound.
// On a screen menu.js shows the same things.
//   const panel = createPanel({ scene, snd, buzz, onSound, onCall, cards })     onCall('feed' | 'play' | 'tricks' | 'make' | 'bunk'), onShape(id of a trick), cards() = the Help cards for right now
//   It stands at the front left, where he sees it while he looks at Xeno, and slides back beside him while the plant is there: panel.aside(0..1)
//   panel.setEye(y)   panel.show(on)   panel.set(info)   panel.open('home' | 'help')   panel.at(button id, out)   panel.update(dt, hands)
import * as THREE from 'three';
import { COLORS as C, LIVE, bar, button, createBoard, gem, grow, lights, live, pips, text, wrap } from './ui.js';
import { glyph } from './icons.js';
import { picture } from './help.js';

const FRONT = new THREE.Vector3(-0.5, 0, -0.3), ASIDE = new THREE.Vector3(-0.58, 0, 0.13); // where it stands, and where it makes room for the plant
const CALLS = [['feed', 'Feed'], ['play', 'Play'], ['tricks', 'Tricks'], ['make', 'Make'], ['bunk', 'Bunk']];
export function createPanel({ scene, snd, buzz, onSound, onCall, onShape, cards }) {
  const board = createBoard({ scene, snd, buzz, spot: FRONT, w: 0.3, h: 0.38, drop: 0.37 }); let was = '', S = null, page = 'home', list = [], i = 0, eye = 1.32, gone = 0;
  const home = (c, W, H, near) => {
    text(c, S.name, 48, 112, 92, C.teal, 'left', S.lights ? 400 : 540); text(c, S.day, 48, 176, 48, C.gold); if (S.crystals !== undefined) { text(c, String(S.crystals), W - 48, 104, 64, '#bff6ff', 'right'); gem(c, W - 78 - c.measureText(String(S.crystals)).width, 82, 58); if (S.lights) lights(c, S.lights, W - 138 - c.measureText(String(S.crystals)).width, 80, 58); }
    grow(c, S.grow, 48, 204, W - 96);
    S.tasks.forEach(([s, done, got, of], n) => { const y = 304 + n * 66; c.strokeStyle = c.fillStyle = done ? C.teal : '#8d86c8'; c.lineWidth = 6; c.beginPath(); c.arc(70, y - 15, 20, 0, 7); done ? c.fill() : c.stroke(); if (done) { c.strokeStyle = C.ink; c.beginPath(); c.moveTo(60, y - 15); c.lineTo(68, y - 7); c.lineTo(81, y - 23); c.stroke(); } text(c, s, 110, y, 46, done ? C.white : C.lilac, 'left', W - 158 - (done ? 0 : of ? of * 38 : 124)); if (!done) of ? pips(c, got, of, W - 88, y - 15) : bar(c, got, W - 88, y - 15); });
    if (S.live) live(c, S.live, 48, 404, W - 96, near === 'live');
    const top = S.live ? 404 + LIVE + 28 : 430, h = (H - 52 - top - 24) / 2, w = (W - 96 - 24) / 2, calls = CALLS.filter(([id]) => id !== 'tricks' || S.tricks), k = (W - 96 - 16 * (calls.length - 1)) / calls.length, low = top + h + 24;
    const b = S.places ? [...calls.map(([id, label], n) => ({ id, x: 48 + n * (k + 16), y: top, w: k, h, label, icon: id, stack: true, look: S.here === id ? 'teal' : 'lilac', press: () => onCall(id) })), { id: 'help', x: 48, y: low, w, h, label: 'Help', icon: 'help', look: 'teal', press: () => open('help') }, { id: 'sound', x: 72 + w, y: low, w, h, label: 'Sound', icon: S.muted ? 'mute' : 'sound', look: S.muted ? 'off' : 'lilac', press: onSound }]
      : [{ id: 'help', x: 48, y: top, w: W - 96, h, label: 'Help', icon: 'help', look: 'teal', press: () => open('help') }, { id: 'sound', x: 48, y: low, w: W - 96, h, label: S.muted ? 'Sound Off' : 'Sound On', icon: S.muted ? 'mute' : 'sound', look: S.muted ? 'off' : 'lilac', press: onSound }];
    for (const o of b) button(c, o, near === o.id); if (S.live) b.push({ id: 'live', x: 48, y: 404, w: W - 96, h: LIVE, press: () => open('help', S.live.card) }); return b; // the Mission opens its card
  };
  const tricks = (c, W, H, near) => { // the shapes Xeno knows, and the one it is learning. A press shows one again
    text(c, 'Tricks', 48, 112, 92, C.teal); const h = 186, b = S.tricks.list.map((l, n) => ({ id: l.id, x: 48, y: 152 + n * (h + 16), w: W - 96, h, press: () => onShape(l.id) }));
    S.tricks.list.forEach((l, n) => { const q = b[n], fresh = l.n < l.of; c.beginPath(); c.roundRect(q.x, q.y, q.w, q.h, 40); c.fillStyle = near === l.id ? C.gold : fresh ? 'rgba(255,207,135,.13)' : C.lilac; c.fill(); if (fresh) { c.strokeStyle = 'rgba(255,207,135,.5)'; c.lineWidth = 4; c.stroke(); } const ink = fresh && near !== l.id ? C.gold : C.ink; glyph(c, l.icon, q.x + 100, q.y + h / 2, 112, ink); if (fresh) { text(c, `${l.n} Of ${l.of} Good Tries`, q.x + 200, q.y + h / 2 + 20, 56, ink, 'left', q.w - 230); } else text(c, l.name, q.x + 200, q.y + h / 2 + 26, 76, ink, 'left', q.w - 230); });
    const done = { id: 'done', x: 48, y: H - 184, w: W - 96, h: 148, label: 'Done', icon: 'done', look: 'teal', press: () => onCall('tricks') }; button(c, done, near === 'done'); return [...b, done];
  };
  const help = (c, W, H, near) => {
    const k = list[i], p = picture(k.id, () => page === 'help' && draw()), w = W - 60, full = Math.round(w * 0.6), h = full; c.save(); c.beginPath(); c.roundRect(30, 30, w, h, 40); c.fillStyle = '#1b1745'; c.fill(); c.clip(); if (p.complete && p.naturalWidth) c.drawImage(p, 30, 30 - (full - h) / 2, w, full); c.restore();
    if (k.tag) { c.font = '38px "Lilita One", system-ui, sans-serif'; const tw = c.measureText(k.tag).width; c.fillStyle = k.done ? C.teal : C.gold; c.beginPath(); c.roundRect(52, 52, tw + 48, 60, 30); c.fill(); text(c, k.tag, 76, 95, 38, C.ink); }
    text(c, k.title, W / 2, h + 110, 72, C.white, 'center'); wrap(c, k.text, W / 2, h + 168, 42, C.lilac, W - 100, 2); if (k.live) live(c, k.live, 48, h + 244, W - 96);
    const go = (d) => () => { i = (i + d + list.length) % list.length; draw(); }, one = list.length < 2, y = H - 178, b = [{ id: 'back', x: 230, y, w: W - 460, h: 150, label: 'Back', icon: 'back', look: 'lilac', press: () => open('home') }]; if (!one) b.push({ id: 'prev', x: 30, y, w: 176, h: 150, label: '', icon: 'prev', look: 'teal', press: go(-1) }, { id: 'next', x: W - 206, y, w: 176, h: 150, label: '', icon: 'next', look: 'teal', press: go(1) }); for (const o of b) button(c, o, near === o.id);
    return b;
  };
  function draw() { if (S) board.draw(page === 'help' ? help : S.tricks?.on ? tricks : home); }
  function open(p, card) { page = p; if (p === 'help') { list = cards(); i = Math.max(0, list.findIndex(k => k.id === card)); list.forEach(k => picture(k.id)); } draw(); }
  return { group: board.group, setEye(y) { eye = y; board.setEye(y); }, aside(k) { k = Math.min(1, k * 1.5); if (k === gone) return; gone = k; board.group.position.lerpVectors(FRONT, ASIDE, k); board.setEye(eye); }, // gone before the plant arrives
    at: board.at, update: board.update, open, get page() { return page; }, get card() { return page === 'help' ? list[i].id : null; }, show(on) { board.show(on); if (on) open('home'); }, set(o) { const k = JSON.stringify(o); if (k === was) return; was = k; S = o; if (page === 'home') draw(); } };
}
