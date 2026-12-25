// Eaten. Everything goes the same way, smallest pieces first.
import { Matrix4, Vector3 } from 'three';
import { clamp01 } from '../../core/maths.js';

const LAST = 0.62; // seconds until the longest piece is down
const none = new Matrix4().makeScale(0, 0, 0);
const m = new Matrix4();
const at = new Vector3();
const size = new Vector3();
const mouth = new Vector3();

export function eaten({ bits, bones, middle, killer, rng }) {
  const starts = bones.map(() => rng.next() * 0.34);
  return {
    update(dt, time) {
      if (!killer?.partAt('maw', mouth)) mouth.set(middle.x, middle.y, middle.z);
      bones.forEach((bone, i) => {
        const k = clamp01((time - starts[i]) / 0.24);
        if (k >= 1) {
          bone.matrixWorld.copy(none);
          return;
        }
        const { p, q, s } = bits[i];
        const wobble = Math.sin(k * 9 + i) * (1 - k) * k;
        at.copy(p).lerp(mouth, k * k);
        at.y += wobble * 0.8;
        bone.matrixWorld.copy(m.compose(at, q, size.copy(s).multiplyScalar(1 - k * 0.8)));
      });
    },
    gone: (time) => time > LAST,
  };
}
