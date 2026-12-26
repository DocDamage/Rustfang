// Gallows' full part list.
import { assemble } from '../../parts/assemble.js';
import { BED_PARTS } from './bed.js';
import { CAB_PARTS } from './cab.js';
import { CARGO_PARTS } from './cargo.js';
import { CRANE_PARTS } from './crane.js';
import { DECALS } from './decals.js';
import { DOOR_PARTS } from './doors.js';
import { thrifty } from '../../parts/fittings.js';
import { LIMB_PARTS } from './limbs.js';
import { NOSE_PARTS } from './nose.js';
import { GALLOWS_COLORS } from './palette.js';
import { RUNNING_PARTS } from './running.js';
import { TORSO_PARTS } from './torso.js';
import { ARMOR } from './samurai.js';

export const MODEL = {
  colors: GALLOWS_COLORS,
  decals: DECALS,
  parts: assemble([NOSE_PARTS, CAB_PARTS, DOOR_PARTS, BED_PARTS, CARGO_PARTS, RUNNING_PARTS, CRANE_PARTS, LIMB_PARTS,
    TORSO_PARTS, ARMOR]).map(thrifty),
};
