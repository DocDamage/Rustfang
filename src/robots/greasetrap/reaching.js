import { RIG_GREASETRAP as RIG } from '../../config/rigs/greasetrap.js';
import { makeReaching } from '../reaching.js';

export const reaching = makeReaching(RIG);

// One mallet raised like a cleaver. Keep the other low enough to scrape the hotplate.
export const GUARD = reaching({
  hip: [0.05, -0.19, -0.3], hipRot: [0.21, -0.12, -0.04], chest: [0.27, -0.05, 0.03], head: [-0.06, 0.1],
  left: [1.8, 1.45, 2.0], right: [-1.69, 0.89, 0.93], elbowL: 0.62, elbowR: 0.5,
  footL: [0.94, 0, 0.19, 0], footR: [-0.9, 0, -0.4, 0], plant: 1,
});
