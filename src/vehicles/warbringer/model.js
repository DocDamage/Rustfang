// Warbringer's full part list. The mast, the cannon and the track units are parts of their own on purpose: what goes on
// a crest, a relic or a track can be bolted to them by name.
import { assemble } from '../../parts/assemble.js';
import { thrifty } from '../../parts/fittings.js';
import { DECALS } from './decals.js';
import { FRAME_PARTS } from './frame.js';
import { HULL_PARTS } from './hull.js';
import { WARBRINGER_COLORS } from './palette.js';
import { TRACK_PARTS } from './tracks.js';
import { TURRET_PARTS } from './turret.js';

export const MODEL = {
  colors: WARBRINGER_COLORS,
  decals: DECALS,
  parts: assemble([HULL_PARTS, TURRET_PARTS, FRAME_PARTS, TRACK_PARTS]).map(thrifty),
};
