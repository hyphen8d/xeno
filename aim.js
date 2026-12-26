// Xeno: pointing at things across the room in the headset. The ray is the headset's own: it is steadier than the hand's bones and follows the
// fingers. A few sparks run from his fingertips to what he points at, and a pinch that knocks the ray aside for a moment still counts.
//   aimRay(h, out)                  where hand h points (a THREE.Ray)
//   const aim = createAim({ motes, snd })
//   aim.keep(h, dt, target)         every frame, target = what it points at or null: returns what a pinch now would pick
//   aim.trail(dt, h, p)             it points at something at p (or null)
import * as THREE from 'three';

const LATE = 0.18, EVERY = 0.05; // seconds a target still counts after the ray left it; seconds between two sparks
export const aimRay = (h, out) => { if (h.ray) return out.copy(h.ray); out.origin.copy(h.palm); out.direction.copy(h.dir).normalize(); return out; };

export function createAim({ motes, snd }) {
  const S = [0, 1].map(() => ({ last: null, t: 9, to: new THREE.Vector3(), was: false, quiet: 9, spark: 0 }));
  return {
    keep(h, dt, target) { const s = S[h.i]; if (target) { s.last = target; s.t = 0; return target; } s.t += dt; return s.t < LATE ? s.last : (s.last = null); },
    trail(dt, h, p) {
      const s = S[h.i]; s.quiet += dt; if (!p) { s.was = false; return; } if (!s.was && s.quiet > 0.5) snd.play('glint', { at: h.tip, vol: 0.15 }); s.was = true; s.quiet = 0;
      s.to.copy(p); if ((s.spark -= dt) > 0) return; s.spark = EVERY; motes.puff(h.tip, { n: 1, color: 0x7dffe0, size: 0.035, life: 0.7, up: 0, speed: 0, spread: 0.004, to: s.to });
    },
  };
}
