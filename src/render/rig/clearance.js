// Keeps a tumbling robot on top of the road: finds the lowest point of its body and lifts the whole of it clear.
import { damp } from '../../core/maths.js';

const DIRECTIONS = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => [x, y, z])))
  .filter((d) => d.some(Boolean));
const ALLOWED = 0.05; // metres a sole or a fender may dip before anything is done about it

/** The few outermost points of every part, so the body's lowest point can be found without looking at every corner. */
function outline(geometry, count, vertices) {
  const { position, skinIndex } = geometry.attributes;
  const best = new Float32Array(count * DIRECTIONS.length).fill(-Infinity);
  const from = new Int32Array(best.length).fill(-1);
  for (let i = 0; i < vertices; i++) {
    const at = skinIndex.getX(i) * DIRECTIONS.length;
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    for (let d = 0; d < DIRECTIONS.length; d++) {
      const [a, b, c] = DIRECTIONS[d];
      const reach = x * a + y * b + z * c;
      if (reach <= best[at + d]) continue;
      best[at + d] = reach;
      from[at + d] = i;
    }
  }
  return Array.from({ length: count }, (_, bone) => {
    const own = new Set(from.slice(bone * DIRECTIONS.length, (bone + 1) * DIRECTIONS.length));
    own.delete(-1);
    return new Float32Array([...own].flatMap((i) => [position.getX(i), position.getY(i), position.getZ(i)]));
  });
}

/** Only the first `vertices` are looked at: the big pieces come first, and the small ones never stick out far. */
export function createClearance(geometry, bones, vertices = geometry.attributes.position.count) {
  const points = outline(geometry, bones.length, vertices);
  let lift = 0;

  function lowest() {
    let low = Infinity;
    for (let b = 0; b < bones.length; b++) {
      const m = bones[b].matrixWorld.elements;
      const own = points[b];
      for (let i = 0; i < own.length; i += 3) {
        low = Math.min(low, m[1] * own[i] + m[5] * own[i + 1] + m[9] * own[i + 2] + m[13]);
      }
    }
    return low;
  }

  /** Raises every part, and `base` with them, so nothing is below `floor`. Settles gently when `rolling` ends. */
  return (base, floor, rolling, dt) => {
    lift -= lift * damp(16, dt);
    if (rolling) lift = Math.max(lift, floor - ALLOWED - lowest());
    if (lift < 0.004) {
      lift = 0;
      return;
    }
    base.elements[13] += lift;
    for (const bone of bones) bone.matrixWorld.elements[13] += lift;
  };
}
