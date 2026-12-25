// Skidrift's full part list.
import { assemble } from '../../parts/assemble.js';
import { thrifty } from '../../parts/fittings.js';
import { ARMOR_PARTS } from './armor.js';
import { DECALS } from './decals.js';
import { ENGINE_PARTS } from './engine.js';
import { HEAD_PARTS } from './head.js';
import { LIMB_PARTS } from './limbs.js';
import { NOSE_PARTS } from './nose.js';
import { SKIDRIFT_COLORS } from './palette.js';
import { RUNNING_PARTS } from './running.js';
import { TAIL_PARTS } from './tail.js';

export const MODEL = {
  colors: SKIDRIFT_COLORS,
  decals: DECALS,
  parts: assemble([NOSE_PARTS, ENGINE_PARTS, TAIL_PARTS, LIMB_PARTS, HEAD_PARTS, RUNNING_PARTS,
    ARMOR_PARTS]).map(thrifty),
};
