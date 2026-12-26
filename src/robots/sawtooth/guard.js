import { pose } from '../pose.js';

// Side-on, visor low, saw out in front. The free hand balances the long reach.
export const GUARD = pose({
  hip: [0.04, -0.34, 0.06], hipRot: [0.16, 0.48, 0], chest: [0.17, 0.24, -0.12], head: [-0.06, -0.24],
  handL: [1.28, 0.72, -0.38], handR: [-1.35, 0.16, 1.12], elbowL: 0.46, elbowR: -0.2,
  footL: [0.36, 0, -0.68, 0], footR: [-0.29, 0, 0.72, 0], plant: 1,
});
