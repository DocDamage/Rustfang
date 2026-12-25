// The drawn lean of a body on a curve. Sudden changes, such as touching down on a wall, are spread over a few frames.
import { Quaternion, Vector3 } from 'three';
import { damp } from '../core/maths.js';

const JUMP = 0.35; // radians in one frame that count as sudden
const SETTLE = 13;
const UP = new Vector3(0, 1, 0);
const aside = new Quaternion();
const old = new Quaternion();
const level = new Quaternion();

/** Keeps a tilt pointing the same way in the world when what "forward" means has changed by `turned`. */
export function keepFacing(q, turned) {
  if (turned !== 0) q.multiply(aside.setFromAxisAngle(UP, -turned));
}

export function createTilt() {
  const q = new Quaternion(); // what to draw
  const goal = new Quaternion();
  const lag = new Quaternion();
  return {
    q,
    update(f, alpha, dt, turned) {
      keepFacing(q, turned);
      old.copy(f.body.tilt);
      goal.copy(f.prev.tilt).slerp(old, alpha);
      old.copy(lag).multiply(goal);
      if (q.angleTo(old) > JUMP) lag.copy(q).multiply(old.copy(goal).invert());
      lag.slerp(level, damp(SETTLE, dt));
      q.copy(lag).multiply(goal);
    },
  };
}
