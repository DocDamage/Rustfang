import { Matrix4, Quaternion, Vector3 } from 'three';

const m = new Matrix4();
const at = new Vector3();
const q = new Quaternion();
const axis = new Vector3(1, 0, 0);

export function lawndart({ bits, bones, floor, middle }) {
  return {
    update(dt, time) {
      const k = Math.min(1, time * 4);
      bones.forEach((bone, i) => {
        const part = bits[i];
        at.copy(part.p).sub(middle).applyAxisAngle(axis, k * Math.PI).add(middle);
        at.y += (floor + 0.33 - middle.y) * k - Math.max(0, time - 4);
        q.setFromAxisAngle(axis, k * Math.PI).multiply(part.q);
        bone.matrixWorld.copy(m.compose(at, q, part.s));
      });
    },
    gone: (time) => time > 8,
  };
}
