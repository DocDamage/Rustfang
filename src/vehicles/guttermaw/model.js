// Guttermaw's full part list.
import { assemble } from '../../parts/assemble.js';
import { BRUSH_PARTS } from './brushes.js';
import { CAB_PARTS } from './cab.js';
import { DECALS } from './decals.js';
import { FLANK_PARTS } from './flanks.js';
import { FRAME_PARTS } from './frame.js';
import { HEAD_PARTS } from './head.js';
import { HOPPER_PARTS } from './hopper.js';
import { GUTTERMAW_COLORS } from './palette.js';
import { REAR_PARTS } from './rear.js';
import { RUNNING_PARTS } from './running-gear.js';
import { thrifty } from './thrift.js';
import { TRASH_PARTS } from './trash.js';
import { TRUNK_PARTS } from './trunk.js';
import { ARMOR } from './samurai.js';

export const MODEL = {
  colors: GUTTERMAW_COLORS,
  decals: DECALS,
  parts: assemble([CAB_PARTS, HEAD_PARTS, TRUNK_PARTS, BRUSH_PARTS, HOPPER_PARTS, FLANK_PARTS, REAR_PARTS,
    RUNNING_PARTS, TRASH_PARTS, FRAME_PARTS, ARMOR]).map(thrifty),
};
