// Grease Trap's full part list.
import { assemble } from '../../parts/assemble.js';
import { DECALS } from './decals.js';
import { FACE_PARTS } from './face.js';
import { HATCH_PARTS } from './hatch.js';
import { KITCHEN_PARTS } from './kitchen.js';
import { LIMB_PARTS } from './limbs.js';
import { GREASETRAP_COLORS } from './palette.js';
import { ROOF_PARTS } from './roof.js';
import { RUNNING_PARTS } from './running.js';
import { SIDE_PARTS } from './sides.js';
import { SIGN_PARTS } from './sign.js';
import { TAIL_PARTS } from './tail.js';
import { TORSO_PARTS } from './torso.js';
import { ARMOR } from './samurai.js';

export const MODEL = {
  colors: GREASETRAP_COLORS,
  decals: DECALS,
  parts: assemble([FACE_PARTS, SIDE_PARTS, HATCH_PARTS, ROOF_PARTS, SIGN_PARTS, TAIL_PARTS, KITCHEN_PARTS, LIMB_PARTS,
    TORSO_PARTS, RUNNING_PARTS, ARMOR]),
};
