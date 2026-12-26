import { Matrix4, Vector3 } from 'three';

const m = new Matrix4();
const at = new Vector3();

export function buckshot({ bits, bones, drop }) {
  const center = bits[0].p;
  for (const bit of bits) {
    // Two separate plumes of shrapnel, one for each barrel.
    bit.v.x = (bit.p.x > center.x ? 1 : -1) * (5 + Math.abs(bit.v.x) * 0.6);
    bit.v.y = 8 + Math.abs(bit.v.y) * 0.65;
    bit.v.z *= 0.6;
  }
  return {
    update(dt, time) {
      bones.forEach((bone, i) => {
        const b = bits[i];
        drop(b, dt);
        at.copy(b.p).y -= Math.max(0, time - 5);
        bone.matrixWorld.copy(m.compose(at, b.q, b.s));
      });
    },
    gone: (time) => time > 8,
  };
}
