// Machwraith's full part list.
import { assemble } from '../../parts/assemble.js';
import { thrifty } from '../../parts/fittings.js';
import { DECALS } from './decals.js';
import { FRAME_PARTS } from './frame.js';
import { HEAD_PARTS } from './head.js';
import { LANCE_PARTS } from './lance.js';
import { LIMB_PARTS } from './limbs.js';
import { NOSE_PARTS } from './nose.js';
import { MACHWRAITH_COLORS } from './palette.js';
import { RUNNING_PARTS } from './running.js';
import { TURBINE_PARTS } from './turbines.js';

export const MODEL = {
  colors: MACHWRAITH_COLORS,
  decals: DECALS,
  parts: assemble([NOSE_PARTS, FRAME_PARTS, LIMB_PARTS, HEAD_PARTS, TURBINE_PARTS, LANCE_PARTS, RUNNING_PARTS])
    .map(thrifty),
};
