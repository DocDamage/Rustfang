import { pose } from '../pose.js';

// Stooped over whoever it is, one claw hanging loose, the scythe upright beside him.
export const GUARD = pose({
  hip: [0, -0.16, 0], hipRot: [0.08, -0.12, 0], chest: [0.36, -0.06, 0], head: [0.06, 0.05],
  handL: [0.98, -0.92, 0.98], handR: [-1.02, -0.3, 0.92], elbowL: 0.45, elbowR: -0.55,
  footL: [0.36, 0, 0.3, 0], footR: [-0.36, 0, -0.26, 0], plant: 1,
});
