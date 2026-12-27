// The README's pictures, written to docs/pictures/ by: node tools/helpcards.cjs --readme [name,...]
// Same helpers as the Help cards (see helpcards.cjs). Only the Hatchling is shown, and no toy or thing that has to be earned, so the README gives nothing away.
// A shot can return { title(g, W, H, logo) } to draw over the picture, or { frames, fps, each } to film it.
module.exports = {
  hero: ['?stage=1', () => {
    X.stop(); run(1.5); const h = X.rig.head; cam(V(h.x - 0.2, h.y + 0.14, h.z + 0.95), V(h.x - 0.36, h.y - 0.08, h.z), 40);
    return { title(g, W, H, logo) { shade(g, W, H); draw(g, logo, 84, 180, 210); line(g, 'An alien pet that chose you.', 88, 475, 50); } };
  }, , { W: 1600, H: 640 }],
  share: ['?stage=1', () => { // what a shared link shows (og:image in index.html), so it goes with the site
    X.stop(); run(1.5); const h = X.rig.head; cam(V(h.x - 0.12, h.y + 0.14, h.z + 0.98), V(h.x - 0.3, h.y - 0.1, h.z), 40);
    return { title(g, W, H, logo) { shade(g, W, H); draw(g, logo, 64, 185, 170); line(g, 'An alien pet that chose you.', 66, 430, 41); } };
  }, , { W: 1200, H: 630, file: 'assets/share.jpg' }],
  egg: ['?egg=1', () => { const m = X.egg.mid; hand(0, V(m.x - 0.14, m.y + 0.02, m.z + 0.12)); hand(1, V(m.x + 0.15, m.y + 0.02, m.z + 0.1)); run(1.6); cam(V(0.25, m.y + 0.28, m.z + 0.85), m, 38); }],
  petting: ['?stage=1', () => {
    home(); X.data.fav = 'chin'; const p = V(), each = () => { p.copy(X.rig.head); p.y += X.rig.size * 0.3; p.x += 0.02 + Math.sin(X.t * 5) * 0.03; p.z += 0.02; hand(0, p); };
    run(3, each); face(0.95, 0.35, 0.12, 40, 0.06); return { frames: 60, fps: 15, each };
  }],
  feed: ['?stage=1', () => { // really picked and held out, so Xeno looks at it and opens up
    home(); near('feed'); const o = X.things.items.find(o => o.food === 'gold'), q = o.pos.clone(), to = V(), a = X.rig.yaw + 0.6; hand(0, q); run(0.3); sq(0, 1); run(0.3);
    run(4, () => { to.copy(X.rig.mouth).add(V(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3)); q.lerp(to, 0.06); hand(0, q); return q.distanceTo(to) < 0.03 && X.rig.now.lids > 0.9; });
    face(0.95, -0.45, 0.12, 40, 0);
  }],
  play: ['?stage=1', () => { home(); near('play'); const o = X.things.orb; hand(0, o.pos.clone()); run(0.3); sq(0, 1); run(0.3); run(0.7, () => hand(0, X.hands.list[0].tip.clone().lerp(V(0.22, 1.0, -0.55), 0.12), 1)); cam(V(-0.42, 1.12, 0.05), X.rig.head.clone().lerp(o.pos, 0.5), 48); }],
  crystal: ['?stage=1', () => { home(); const m = X.rig.bones[X.rig.I.tail5].children.find(c => c.isMesh), t = V(), r = X.rig; X.data.light = { food: 'blue', left: 0.34 }; run(1); m.visible = true; m.scale.setScalar(r.anatomy.R * 0.55); m.material.color.set(0x4db8ff); m.material.emissiveIntensity = 0.9; m.getWorldPosition(t); t.lerp(r.head, 0.45); cam(V(t.x - 0.95, t.y + 0.3, t.z - 0.12), V(t.x, t.y - 0.06, t.z), 44); }],
  bunk: ['?stage=1&maker=1', () => { X.own.s.items.push('quilt'); X.bunk.s.in[X.bunk.slotOf('quilt')] = 'quilt'; home(); X.visit.ask('quilt'); run(9, () => X.visit.phase === 'there'); run(1.5); const M = X.bunk.group.matrixWorld; cam(V(0.5, 1.35, 2.1).applyMatrix4(M), V(0.02, 0.85, 0).applyMatrix4(M), 44); }],
  nap: ['?stage=1&days=6', () => { home(); X.mind.set('doze'); run(4); face(0.8, 0.45, 0.45, 42, -0.03); }],
};
