// The Nightmares: fourteen guests, each with a monstrous alternate, from docs/images/drivers/nightmares. One row holds
// everything the other config files ask about a fighter, in their own terms. The clowns' rows show the same in place.
import { DAYLIGHT } from './nightmares/daylight.js';
import { MIDNIGHT } from './nightmares/midnight.js';

export const NIGHTMARES = { ...DAYLIGHT, ...MIDNIGHT };
export const NIGHTMARE_IDS = Object.keys(NIGHTMARES);
/** One entry of a config table for every Nightmare. */
export const nightly = (fn) => Object.fromEntries(NIGHTMARE_IDS.map((id) => [id, fn(NIGHTMARES[id], id)]));
/** Ranger and Bramble drive the machines of the two animals they were redrawn from. */
export const SHARED_MACHINE = { ranger: 'scent-trail', bramble: 'honey-run' };
export const machineOf = (id) => SHARED_MACHINE[id] ?? id;
