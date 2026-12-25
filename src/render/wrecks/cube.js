// Folded into a cube. The pieces go in; what comes out is drawn with the rest of Gallows' things.
import { Matrix4, Vector3 } from 'three';
import { clamp01 } from '../../core/maths.js';

export const CRUSH = 0.2; // seconds to become one
const none = new Matrix4().makeScale(0, 0, 0);
const m = new Matrix4();
const at = new Vector3();
const size = new Vector3();

export function cube({ bits, bones, middle, floor }) {
  const [cx, cy, cz] = [middle.x, floor + 2.2, middle.z];
  return {
    update(dt, time) {
      const k = clamp01(time / CRUSH);
      bones.forEach((bone, i) => {
        if (k >= 1) {
          bone.matrixWorld.copy(none);
          return;
        }
        const { p, q, s } = bits[i];
        const pull = (v, c) => c + (v - c) * (1 - k * 0.85);
        at.set(pull(p.x, cx), pull(p.y, cy), pull(p.z, cz));
        bone.matrixWorld.copy(m.compose(at, q, size.copy(s).multiplyScalar(1 - k * 0.55)));
      });
    },
    gone: (time) => time > CRUSH,
  };
}
