// Pallbearer's full part list.
import { assemble } from '../../parts/assemble.js';
import { CABIN_PARTS } from './cabin.js';
import { CLOAK_PARTS } from './cloak.js';
import { COFFIN_PARTS } from './coffin.js';
import { DECALS } from './decals.js';
import { FENDER_PARTS } from './fenders.js';
import { LIMB_PARTS } from './limbs.js';
import { NOSE_PARTS } from './nose.js';
import { PALLBEARER_COLORS } from './palette.js';
import { RUNNING_PARTS } from './running-gear.js';
import { ARMOR } from './samurai.js';

export const MODEL = {
  colors: PALLBEARER_COLORS,
  decals: DECALS,
  parts: assemble([NOSE_PARTS, FENDER_PARTS, CABIN_PARTS, CLOAK_PARTS, COFFIN_PARTS, LIMB_PARTS, RUNNING_PARTS,
    ARMOR]),
};
