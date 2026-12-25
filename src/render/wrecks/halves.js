// Sawn in half, lengthwise. For a moment nothing happens. Then each side finds out about the other.
import { Matrix4, Vector3 } from 'three';
import { clamp01 } from '../../core/maths.js';

const HUSH = 0.32; // seconds before they part
const FALL = 0.75;
const LIE = 6;
const lean = new Matrix4();
const shift = new Matrix4();
const step = new Matrix4();
const pos = new Vector3();

export function halves({ bones, middle, floor }) {
  const side = new Vector3(Math.cos(middle.yaw), 0, -Math.sin(middle.yaw)); // to the left
  const ahead = new Vector3(Math.sin(middle.yaw), 0, Math.cos(middle.yaw));
  const start = bones.map((bone) => bone.matrixWorld.clone());
  const which = start.map((m) => {
    pos.setFromMatrixPosition(m);
    const across = (pos.x - middle.x) * side.x + (pos.z - middle.z) * side.z;
    return across >= 0 ? 1 : -1;
  });
  return {
    update(dt, time) {
      const k = clamp01((time - HUSH) / FALL);
      const fall = k * k;
      const settle = k >= 1 ? Math.max(0, 0.05 - (time - HUSH - FALL) * 0.2) * Math.sin(time * 30) : 0;
      const sink = Math.max(0, time - LIE) * 0.5;
      const slip = clamp01(time / HUSH) * 0.12; // the two sides slide a hand's breadth first
      bones.forEach((bone, i) => {
        const way = which[i];
        const apart = way * (0.05 + fall * 0.9);
        // Each half goes over sideways about the outside of its own foot.
        const [px, pz] = [middle.x + side.x * way * 0.6, middle.z + side.z * way * 0.6];
        lean.makeRotationAxis(ahead, -way * (fall * 1.45 + settle));
        shift.makeTranslation(px + side.x * apart, floor - sink - (way > 0 ? slip * (1 - k) : 0) + fall * 0.25,
          pz + side.z * apart);
        step.makeTranslation(-px, -floor, -pz);
        bone.matrixWorld.copy(shift).multiply(lean).multiply(step).multiply(start[i]);
      });
    },
    gone: (time) => time > LIE + 4,
  };
}
