import { Matrix4, Vector3 } from 'three';

const m = new Matrix4();
const at = new Vector3();

export function inspected({ bits, bones, floor, drop }) {
  const center = bits[0].p;
  for (const bit of bits) {
    // A flat ring of wreckage spreading out from under the gun.
    const angle = Math.atan2(bit.p.x - center.x, bit.p.z - center.z);
    bit.v.set(14 * Math.sin(angle), Math.abs(bit.v.y) * 0.6, 14 * Math.cos(angle));
    bit.p.y = floor + 0.4;
    bit.s.y *= 0.62;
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
