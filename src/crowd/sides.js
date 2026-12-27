// The pavement round a block: which side somebody is on, and where it ends.
import { middleOf } from '../city/grid.js';

/** Which of the four sides of their block somebody is on: 0 south, 1 east, 2 north, 3 west. */
export function sideOf(p, m = middleOf(p.block)) {
  const [dx, dz] = [p.x - m.x, p.z - m.z];
  if (Math.abs(dz) >= Math.abs(dx)) return dz < 0 ? 0 : 2;
  return dx > 0 ? 1 : 3;
}

/** The corner at which side `side` ends when walking `way` (1 is anticlockwise seen from above). */
export function cornerOf(side, way, lane, m, out) {
  const i = (side + (way > 0 ? 1 : 0)) % 4; // corners in order: south-west, south-east, north-east, north-west
  out.x = m.x + (i === 1 || i === 2 ? lane : -lane);
  out.z = m.z + (i >= 2 ? lane : -lane);
  return out;
}
