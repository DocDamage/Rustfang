import { pose } from '../pose.js';

// Leaning away from the crane, door up like a shield, hook knuckling the ground.
export const GUARD = pose({
  hip: [0.1, -0.2, 0], hipRot: [0.06, -0.24, -0.08], chest: [0.16, -0.08, -0.17], head: [0.0, 0.1],
  handL: [0.8, 0.04, 1.14], handR: [-1.86, -1.36, 0.3], elbowL: 0.25, elbowR: 1.5,
  footL: [0.62, 0, 0.36, 0], footR: [-0.66, 0, -0.4, 0], plant: 1,
});
