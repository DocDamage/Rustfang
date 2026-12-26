import { pose } from '../pose.js';

// Wide base against the crane's pull. Present the shield edge first, leaving the hook room to swing.
export const GUARD = pose({
  hip: [0.12, -0.29, 0.04], hipRot: [0.06, -0.34, -0.12], chest: [0.13, -0.1, -0.11], head: [-0.03, 0.21],
  handL: [0.96, -0.093, 1.3], handR: [-2.04, -1.1, 0.62], elbowL: 0.49, elbowR: 1.19,
  footL: [0.71, 0, 0.49, 0], footR: [-0.73, 0, -0.51, 0], plant: 1,
});
