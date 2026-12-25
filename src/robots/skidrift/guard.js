import { RIG_SKIDRIFT as RIG } from '../../config/rigs/skidrift.js';
import { makeReaching } from '../reaching.js';

export const reaching = makeReaching(RIG);

/** Side on, up on his toes, one hand out in front as if it were already bored. */
export const GUARD = reaching({
  hip: [0, -0.26, 0], hipRot: [0.12, -0.5, 0], chest: [0.12, -0.2, 0], head: [0.0, 0.55],
  left: [0.75, 2.75, 1.3], right: [-0.95, 2.35, 0.2], elbowL: 0.3, elbowR: 0.5,
  footL: [0.2, 0, 0.62, 0.05], footR: [-0.22, 0.04, -0.62, 0.35], plant: 1,
});
