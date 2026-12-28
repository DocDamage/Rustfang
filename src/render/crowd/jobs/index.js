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
import { L, R, hand, tool } from '../pose.js';
import { idle, sway } from '../moves.js';

export const JOBS = { ...STREETS, ...TRANSIT, ...CARE, ...LEISURE, ...HARBOR, ...NIGHTLIFE, ...SERVICE, ...CALLERS,
  ...SPORT, ...SCENES, ...UNIFORM, ...LAW, ...NEIGHBORS, ...ERRANDS, ...OUTINGS, ...STAGE };
for (const { name, routine, rate } of ROLES) {
  if (!routine) continue;
  const source = JOBS[routine];
  JOBS[name] = { ...source, work(p, t) { source.work(p, t * rate); } };
}
// Check the chart and record a temperature with the free hand.
JOBS['School Nurse'] = {
  walk: CARE['ER Nurse'].walk,
  work(p, t) {
    idle(p, t);
    hand(p, L, .08, 1.17, .3);
    tool(p, 'clipboard', L, -.25);
    hand(p, R, -.04 + sway(t, 1.4) * .06, 1.25 + sway(t, 2.8) * .04, .32);
    p.nod = .28 + sway(t, 5) * .1;
  },
};
const LIST = ROLES.map(({ name }) => JOBS[name]);

/** `who` is a number in the list of people. */
export const jobOf = (who) => LIST[roleIndex(who)];
