import { pose } from '../pose.js';

export const GUARD = pose({
  hip: [0, -0.12, 0], hipRot: [0.3, -0.16, 0], chest: [0.45, 0.06, 0], head: [-0.05, 0.06],
  handL: [1.5, -0.39, 1.28], handR: [-1.46, -0.52, 1.08], elbowL: 0.9, elbowR: 0.9,
  footL: [0.82, 0, 0.3, 0], footR: [-0.82, 0, -0.2, 0], plant: 1,
});
