// Nailed into a coffin. What did not fit is on the ground outside it.
import { Matrix4, Vector3 } from 'three';

const LEFT = 5; // pieces that were still sticking out when the lid went on
const LIE = 6.5;
const none = new Matrix4().makeScale(0, 0, 0);
const m = new Matrix4();
const at = new Vector3();

export function boxed({ bits, bones, own, rng, drop }) {
  const out = new Set();
  while (out.size < LEFT) out.add(Math.floor(rng.next() * own));
  for (const i of out) bits[i].v.multiplyScalar(0.5);
  return {
    update(dt, time) {
      const sink = Math.max(0, time - LIE) * 0.5;
      bones.forEach((bone, i) => {
        if (!out.has(i)) {
          bone.matrixWorld.copy(none);
          return;
        }
        drop(bits[i], dt);
        at.copy(bits[i].p).y -= sink;
        bone.matrixWorld.copy(m.compose(at, bits[i].q, bits[i].s));
      });
    },
    gone: (time) => time > LIE + 3,
  };
}
