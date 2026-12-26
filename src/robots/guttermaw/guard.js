import { pose } from '../pose.js';

// Low enough to bite. Separate the grinders to leave a clear path to the intake.
export const GUARD = pose({
  hip: [0, -0.23, -0.05], hipRot: [0.37, -0.18, 0.08], chest: [0.38, 0.08, -0.025], head: [-0.14, 0.08],
  handL: [1.7, -0.24, 1.41], handR: [-1.61, -0.72, 1.125], elbowL: 1.08, elbowR: 1.03,
  footL: [0.94, 0, 0.45, 0], footR: [-0.82, 0, -0.22, 0], plant: 1,
});
