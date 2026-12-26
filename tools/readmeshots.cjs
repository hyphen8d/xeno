// The README's pictures, written to docs/pictures/ by: node tools/helpcards.cjs --readme [name,...]
// Same helpers as the Help cards (see helpcards.cjs). Only the Hatchling is shown, and no toy or thing that has to be earned, so the README gives nothing away.
// A shot can return { title(g, W, H) } to draw over the picture, or { frames, fps, each } to film it.
module.exports = {
  hero: ['?stage=1', () => {
    home(); X.data.fav = 'top'; run(1.2); const h = X.rig.head; cam(V(h.x - 0.62, h.y + 0.12, h.z + 1.25), V(h.x - 0.42, h.y + 0.1, h.z), 40);
    return { title(g, W, H) {
      const f = g.createLinearGradient(0, 0, W * 0.62, 0); f.addColorStop(0, 'rgba(8,6,30,.86)'); f.addColorStop(0.55, 'rgba(8,6,30,.45)'); f.addColorStop(1, 'rgba(8,6,30,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H);
      g.textBaseline = 'alphabetic'; g.font = '250px "Lilita One"'; g.fillStyle = '#4dffd2'; g.shadowColor = 'rgba(77,255,210,.5)'; g.shadowBlur = 60; g.fillText('Xeno', 84, 370);
      g.shadowBlur = 0; g.font = '50px "Lilita One"'; g.fillStyle = '#d8d2ff'; g.fillText('An alien pet that chose you.', 92, 455);
    } };
  }, , { W: 1600, H: 640 }],
  egg: ['?egg=1', () => { const m = X.egg.mid; hand(0, V(m.x - 0.14, m.y + 0.02, m.z + 0.12)); hand(1, V(m.x + 0.15, m.y + 0.02, m.z + 0.1)); run(1.6); cam(V(0.25, m.y + 0.28, m.z + 0.85), m, 38); }],
  petting: ['?stage=1', () => {
    home(); X.data.fav = 'chin'; const p = V(), each = () => { p.copy(X.rig.head); p.y += X.rig.size * 0.3; p.x += 0.02 + Math.sin(X.t * 5) * 0.03; p.z += 0.02; hand(0, p); };
    run(3, each); face(0.95, 0.35, 0.12, 40, 0.06); return { frames: 60, fps: 15, each };
  }],
  feed: ['?stage=1', () => { home(); const o = X.things.items.find(o => o.food === 'gold'), a = X.rig.yaw + 0.5, p = X.rig.mouth.clone().add(V(Math.sin(a) * 0.2, -0.02, Math.cos(a) * 0.2)); X.rig.want.mouth = 0.5; hand(0, p, 0.7); run(0.5); const t = X.hands.list[0].tip; put(o, t, 1); face(0.95, -0.45, 0.12, 40, 0); }],
  play: ['?stage=1', () => { home(); near('play'); const o = X.things.orb; hand(0, o.pos.clone()); run(0.3); sq(0, 1); run(0.3); run(0.7, () => hand(0, X.hands.list[0].tip.clone().lerp(V(0.22, 1.0, -0.55), 0.12), 1)); cam(V(-0.42, 1.12, 0.05), X.rig.head.clone().lerp(o.pos, 0.5), 48); }],
  crystal: ['?stage=1', () => { home(); const m = X.rig.bones[X.rig.I.tail5].children.find(c => c.isMesh), t = V(), r = X.rig; X.data.light = { food: 'blue', left: 0.34 }; run(1); m.visible = true; m.scale.setScalar(r.anatomy.R * 0.55); m.material.color.set(0x4db8ff); m.material.emissiveIntensity = 0.9; m.getWorldPosition(t); t.lerp(r.head, 0.45); cam(V(t.x - 0.95, t.y + 0.3, t.z - 0.12), V(t.x, t.y - 0.06, t.z), 44); }],
  bunk: ['?stage=1&maker=1', () => { X.own.s.items.push('quilt'); X.bunk.s.in[X.bunk.slotOf('quilt')] = 'quilt'; home(); X.visit.ask('quilt'); run(9, () => X.visit.phase === 'there'); run(1.5); const M = X.bunk.group.matrixWorld; cam(V(0.5, 1.35, 2.1).applyMatrix4(M), V(0.02, 0.85, 0).applyMatrix4(M), 44); }],
  nap: ['?stage=1&days=6', () => { home(); X.mind.set('doze'); run(4); face(0.8, 0.45, 0.45, 42, -0.03); }],
};
