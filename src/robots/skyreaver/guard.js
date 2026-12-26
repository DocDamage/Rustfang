import { RIG_SKYREAVER as RIG } from '../../config/rigs/skyreaver.js';
import { makeReaching } from '../reaching.js';

export const reaching = makeReaching(RIG);

/** Side on, one palm held out as if to keep a servant at a distance, and the spear low behind it. */
export const GUARD = reaching({
  hip: [0, -0.06, -0.08], hipRot: [0.05, -0.3, 0], chest: [0.04, -0.22, 0.02], head: [0.02, 0.5],
  left: [0.55, 3.45, 1.35], right: [-1.0, 2.7, 0.5], elbowL: 0.35, elbowR: 0.5,
  footL: [0.3, 0, 0.42, 0], footR: [-0.34, 0, -0.4, 0], plant: 1,
});
