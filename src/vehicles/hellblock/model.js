// Hellblock's full part list.
import { assemble } from '../../parts/assemble.js';
import { CABIN_PARTS } from './cabin.js';
import { ENGINE_PARTS } from './engine.js';
import { EXTRA_PARTS } from './extras.js';
import { FRONT_PARTS } from './front.js';
import { LIMB_PARTS } from './limbs.js';
import { HELLBLOCK_COLORS } from './palette.js';
import { REAR_PARTS } from './rear.js';
import { RUNNING_PARTS } from './running-gear.js';
import { TORSO_PARTS } from './torso.js';

export const MODEL = {
  colors: HELLBLOCK_COLORS,
  parts: assemble([FRONT_PARTS, CABIN_PARTS, REAR_PARTS, ENGINE_PARTS, RUNNING_PARTS, LIMB_PARTS, TORSO_PARTS,
    EXTRA_PARTS]),
};
