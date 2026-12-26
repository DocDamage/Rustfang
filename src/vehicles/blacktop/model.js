// Blacktop's full part list.
import { assemble } from '../../parts/assemble.js';
import { thrifty } from '../../parts/fittings.js';
import { CABIN_PARTS } from './cabin.js';
import { DECALS } from './decals.js';
import { FLANK_PARTS } from './flanks.js';
import { LIMB_PARTS } from './limbs.js';
import { NOSE_PARTS } from './nose.js';
import { BLACKTOP_COLORS } from './palette.js';
import { RUNNING_PARTS } from './running.js';
import { TORSO_PARTS } from './torso.js';

export const MODEL = {
  colors: BLACKTOP_COLORS,
  decals: DECALS,
  parts: assemble([NOSE_PARTS, FLANK_PARTS, CABIN_PARTS, RUNNING_PARTS, LIMB_PARTS, TORSO_PARTS]).map(thrifty),
};
