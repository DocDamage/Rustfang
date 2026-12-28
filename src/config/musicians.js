// The bands and rappers of the city. Drawn from docs/images/musicians and modelled by tools/musicians.
// An act has an id, a name and a style, and `dancers` when others may dance beside it on the widest stages. Of its
// members `place` is where they stand on stage: 'lead', 'left', 'right', or 'riser' for whoever has the drums. What
// follows that is for the days they are out in the street, the same as for any role in folk.js.
import { SOLO_1 } from './musicians/solo-1.js';
import { SOLO_2 } from './musicians/solo-2.js';
import { VOL_1 } from './musicians/vol-1.js';
import { VOL_2 } from './musicians/vol-2.js';

export const ACTS = [...VOL_1, ...VOL_2, ...SOLO_1, ...SOLO_2];
export const MUSICIANS = ACTS.flatMap(({ members }) => members);
const BY_ID = new Map(ACTS.map((act) => [act.id, act]));

/** Undefined for an act that is not in town. */
export const actOf = (id) => BY_ID.get(id);
/** Who plays show 0, 1 or 2 at club number `seed`. No club has the same act twice in one night. */
export const actAt = (seed, show) => ACTS[(seed * 3 + show) % ACTS.length];