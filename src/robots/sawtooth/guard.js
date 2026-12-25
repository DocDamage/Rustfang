import { pose } from '../pose.js';

// On guard. The body is turned left so the sword shoulder leads.
export const GUARD = pose({
  hip: [0, -0.24, 0], hipRot: [0.04, 0.5, 0], chest: [0.1, 0.28, 0], head: [0.02, -0.12],
  handL: [1.42, 0.98, -0.2], handR: [-1.55, -0.08, 0.92], elbowL: 0.3, elbowR: -0.4,
  footL: [0.3, 0, -0.62, 0], footR: [-0.26, 0, 0.62, 0], plant: 1,
});
