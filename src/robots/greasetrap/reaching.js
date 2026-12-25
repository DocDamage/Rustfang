import { RIG_GREASETRAP as RIG } from '../../config/rigs/greasetrap.js';
import { makeReaching } from '../reaching.js';

export const reaching = makeReaching(RIG);

export const GUARD = reaching({
  hip: [0, -0.1, -0.3], hipRot: [0.3, 0, 0], chest: [0.26, 0, 0], head: [0.02, 0],
  left: [1.6, 0.78, 1.2], right: [-1.6, 0.78, 0.95], elbowL: 0.35, elbowR: 0.35,
  footL: [0.84, 0, -0.1, 0], footR: [-0.84, 0, -0.3, 0], plant: 1,
});
