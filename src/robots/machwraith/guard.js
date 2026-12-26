import { RIG_MACHWRAITH as RIG } from '../../config/rigs/machwraith.js';
import { makeReaching } from '../reaching.js';

export const reaching = makeReaching(RIG);

/** Side on, spear couched low along the hip, the other hand out in front asking whether you are ready yet. */
export const GUARD = reaching({
  hip: [0, -0.24, 0], hipRot: [0.12, 0.42, 0], chest: [0.1, 0.22, 0], head: [0, -0.1],
  left: [0.55, 3.0, 1.35], right: [-0.95, 2.5, 0.42], elbowL: 0.4, elbowR: 0.5,
  footL: [0.24, 0, 0.62, 0.02], footR: [-0.28, 0.03, -0.6, 0.3], plant: 1,
});
