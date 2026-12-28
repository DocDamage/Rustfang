// What each role does all day, by its number in the list of roles.
import { ROLES, roleIndex } from '../../../config/folk.js';
import { CALLERS } from './callers.js';
import { CARE } from './care.js';
import { STAGE } from '../stage/index.js';
import { ERRANDS } from './errands.js';
import { HARBOR } from './harbor.js';
import { LAW } from './law.js';
import { LEISURE } from './leisure.js';
import { NEIGHBORS } from './neighbors.js';
import { NIGHTLIFE } from './nightlife.js';
import { OUTINGS } from './outings.js';
import { SCENES } from './scenes.js';
import { SERVICE } from './service.js';
import { SPORT } from './sport.js';
import { STREETS } from './streets.js';
import { TRANSIT } from './transit.js';
import { UNIFORM } from './uniform.js';

export const JOBS = { ...STREETS, ...TRANSIT, ...CARE, ...LEISURE, ...HARBOR, ...NIGHTLIFE, ...SERVICE, ...CALLERS,
  ...SPORT, ...SCENES, ...UNIFORM, ...LAW, ...NEIGHBORS, ...ERRANDS, ...OUTINGS, ...STAGE };
const LIST = ROLES.map(({ name }) => JOBS[name]);

/** `who` is a number in the list of people. */
export const jobOf = (who) => LIST[roleIndex(who)];
