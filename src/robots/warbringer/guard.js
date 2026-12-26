import { RIG_WARBRINGER as RIG } from '../../config/rigs/warbringer.js';
import { makeReaching } from '../reaching.js';

export const reaching = makeReaching(RIG);

/** Side plates to the front, gun at the port, chin level. It is page four of the manual, and he wrote it. */
export const GUARD = reaching({
  hip: [0, -0.16, -0.08], hipRot: [0.06, -0.14, 0], chest: [0.1, -0.08, 0], head: [0.02, 0.2],
  left: [1.15, 2.0, 1.35], right: [-1.35, 1.7, 0.75], elbowL: 0.5, elbowR: 0.5,
  footL: [0.8, 0, 0.36, 0], footR: [-0.82, 0, -0.34, 0], plant: 1,
});
