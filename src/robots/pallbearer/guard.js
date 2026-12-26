import { pose } from '../pose.js';

// Scythe arm held high to spare the blade, left palm out for the last rites.
export const GUARD = pose({
  hip: [0, -0.19, 0.04], hipRot: [0.05, -0.13, 0], chest: [0.2, -0.1, 0.02], head: [0.1, 0.05],
  handL: [0.77, -0.46, 1.24], handR: [-1.16, 0.14, 0.72], elbowL: 0.3, elbowR: -0.26,
  footL: [0.4, 0, 0.44, 0], footR: [-0.31, 0, -0.37, 0], plant: 1,
});
