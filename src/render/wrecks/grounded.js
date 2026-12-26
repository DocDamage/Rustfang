// A pile of concentric ripples, made entirely out of the aircraft's last passenger.
import { Matrix4, Vector3 } from 'three';

const at = new Vector3();
const scale = new Vector3();
const m = new Matrix4();

export function grounded({ bits, bones, floor }) {
  return {
    update(dt, time) {
      const k = Math.min(1, time * 6) ** 2;
      const sink = Math.max(0, time - 5);
      bones.forEach((bone, i) => {
        const { p, q, s } = bits[i];
        at.copy(p);
        at.x += Math.cos(i * 2.4) * k * (i % 9) * 0.36;
        at.z += Math.sin(i * 2.4) * k * (i % 9) * 0.36;
        at.y += (floor + 0.2 + (i % 7) * 0.05 - p.y) * k - sink;
        scale.copy(s).multiplyScalar(1 - 0.56 * k);
        bone.matrixWorld.copy(m.compose(at, q, scale));
      });
    },
    gone: (time) => time > 7,
  };
}
