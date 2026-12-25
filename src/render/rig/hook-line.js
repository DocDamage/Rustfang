// A hook that leaves its owner's hand, bites something, and comes home again, with a cable behind it. Swinging,
// dashing,
// climbing and supers all throw the same one.
import { Vector3 } from 'three';
import { damp } from '../../core/maths.js';

const STRIDE = 6.5; // metres up a wall between one bite and the next
const point = new Vector3();

export function createHookLine(mesh, parts) {
  const flier = parts.findIndex((part) => part.flies);
  const tip = parts.findIndex((part) => part.name === 'boomTip');
  const cable = { on: false, from: new Vector3(), to: new Vector3() };
  const bite = new Vector3();
  let thrown = 0; // how far it has flown toward what it bit

  /** What it is in right now, if anything. */
  function find(f, reels, now) {
    if (f.line.until > now) bite.copy(f.line);
    else if (f.gear.hooked) bite.copy(f.gear);
    else if (reels && f.climb.active && f.climb.up > 1) {
      const { x, y, z } = f.body;
      bite.set(x - f.climb.nx, (Math.floor((y + 3) / STRIDE) + 1.35) * STRIDE, z - f.climb.nz);
    } else return false;
    return true;
  }

  return {
    cable,
    has: flier >= 0,
    /** After every part has been put in its own place. */
    update(f, reels, now, dt) {
      const out = find(f, reels, now);
      thrown += ((out ? 1 : 0) - thrown) * damp(out ? 30 : 13, dt);
      cable.on = thrown > 0.02 && tip >= 0;
      if (!cable.on) return;
      const m = mesh.bones[flier].matrixWorld;
      m.setPosition(point.setFromMatrixPosition(m).lerp(bite, thrown));
      cable.from.setFromMatrixPosition(mesh.bones[tip].matrixWorld);
      cable.to.copy(point);
    },
  };
}
