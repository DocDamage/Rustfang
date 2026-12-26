import { RIG_TOMBHAUL as RIG } from '../../config/rigs/tombhaul.js';
import { makeReaching } from '../reaching.js';

export const reaching = makeReaching(RIG);

// Squat between the tyres, both headstones braced for a blow from below.
export const GUARD = reaching({
  hip: [0, -0.17, -0.21], hipRot: [0.18, -0.04, 0], chest: [0.24, 0, 0], head: [-0.14, 0],
  left: [1.27, 1.84, 1.87], right: [-1.3, 1.74, 1.73], elbowL: 0.91, elbowR: 0.94,
  footL: [0.94, 0, 0.311, 0], footR: [-0.91, 0, -0.3, 0], plant: 1,
});
