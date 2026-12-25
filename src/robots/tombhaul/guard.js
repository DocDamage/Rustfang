import { RIG_TOMBHAUL as RIG } from '../../config/rigs/tombhaul.js';
import { makeReaching } from '../reaching.js';

export const reaching = makeReaching(RIG);

/** Shoulders forward, fists hanging where everybody can see them. */
export const GUARD = reaching({
  hip: [0, -0.12, -0.16], hipRot: [0.16, 0, 0], chest: [0.24, 0, 0], head: [-0.1, 0],
  left: [1.5, 1.5, 1.25], right: [-1.55, 1.35, 1.0], elbowL: 0.6, elbowR: 0.6,
  footL: [0.86, 0, 0.26, 0], footR: [-0.86, 0, -0.3, 0], plant: 1,
});
