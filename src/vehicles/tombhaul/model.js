// Tombhaul's full part list.
import { assemble } from '../../parts/assemble.js';
import { thrifty } from '../../parts/fittings.js';
import { BED_PARTS } from './bed.js';
import { CAB_PARTS } from './cab.js';
import { DECALS } from './decals.js';
import { FRAME_PARTS } from './frame.js';
import { NOSE_PARTS } from './nose.js';
import { TOMBHAUL_COLORS } from './palette.js';
import { RUNNING_PARTS } from './running.js';
import { TORSO_PARTS } from './torso.js';
import { ARMOR } from './samurai.js';

export const MODEL = {
  colors: TOMBHAUL_COLORS,
  decals: DECALS,
  parts: assemble([NOSE_PARTS, CAB_PARTS, BED_PARTS, RUNNING_PARTS, FRAME_PARTS, TORSO_PARTS, ARMOR]).map(thrifty),
};
