// Xeno: where the start screen looks from. Whoever is there, the egg or Xeno at any size, fills the free space beside the words.
//   cover(camera, stage, t, left)   stage: 0 for the egg;  t: seconds, for a slow sway;  left: how much of the width the words take (0..1)
// On an upright screen the words are below, so it looks from the front and a little higher up.
const SHOTS = [ // the middle of it and how high it is, in metres
  { x: 0, y: 0.79, z: -0.85, high: 0.58 },
  { x: 0.05, y: 0.8, z: -0.74, high: 0.55 },
  { x: 0.08, y: 0.76, z: -0.68, high: 0.86 },
  { x: 0.12, y: 0.74, z: -1.2, high: 1.42 },
  { x: 0.15, y: 1.15, z: -1.9, high: 2.4 },
];
const FILL = 0.62; // how much of the height it takes
export function cover(camera, stage, t, left) {
  const sway = Math.sin(t * 0.12);
  if (camera.aspect < 1) { camera.position.set(sway * 0.35, 1.25, 0.75); camera.lookAt(0, stage > 2 ? 0.4 : 0.3, -1); return; }
  const s = SHOTS[stage], tan = Math.tan(camera.fov * Math.PI / 360), far = s.high / (2 * tan * FILL);
  camera.position.set(s.x + sway * far * 0.16, s.y + far * 0.3, s.z + far);
  camera.lookAt(s.x - left * tan * camera.aspect * far, s.y + 0.02, s.z); // looking past it on the left puts it in the middle of what is free on the right
}
