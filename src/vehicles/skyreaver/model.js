// Skyreaver's full part list.
import { assemble } from '../../parts/assemble.js';
import { thrifty } from '../../parts/fittings.js';
import { DECALS } from './decals.js';
import { HELMET_PARTS } from './helmet.js';
import { HULL_PARTS } from './hull.js';
import { LIMB_PARTS } from './limbs.js';
import { NOSE_PARTS } from './nose.js';
import { SKYREAVER_COLORS } from './palette.js';
import { WING_PARTS } from './wings.js';

export const MODEL = {
  colors: SKYREAVER_COLORS,
  decals: DECALS,
  parts: assemble([NOSE_PARTS, HULL_PARTS, HELMET_PARTS, LIMB_PARTS, WING_PARTS]).map(thrifty),
};
