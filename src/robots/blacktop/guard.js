import { RIG_BLACKTOP as RIG } from '../../config/rigs/blacktop.js';
import { makeReaching } from '../reaching.js';

export const reaching = makeReaching(RIG);

/** Side on, one hand on the scabbard and the other a short way from the hilt. He is not going to draw it. */
export const GUARD = reaching({
  hip: [0, -0.24, 0], hipRot: [0.08, -0.42, 0], chest: [0.07, -0.12, 0], head: [0.02, 0.48],
  left: [0.78, 2.42, 0.42], right: [-0.02, 2.62, 1.0], elbowL: 0.75, elbowR: 0.5,
  footL: [0.34, 0, 0.62, 0], footR: [-0.4, 0, -0.52, 0.1], plant: 1,
});
