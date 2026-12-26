// What each car move does: `start` when it is asked for, `wind` every tick of the warning, `go` once when that is
// over,
// `run` every tick after that until it returns true or its time is up.
import { WARBRINGER_MOVES } from './warbringer/moves.js';
import { MACH_MOVES } from './machwraith/moves.js';
import { BLACKTOP_MOVES } from './blacktop/moves.js';
import { SKYREAVER_MOVES } from './skyreaver/moves.js';
import { SKIDRIFT_MOVES } from './skidrift/moves.js';
import { TOMBHAUL_MOVES } from './tombhaul/moves.js';

import { TOUR_TACTICS } from './tour.js';

export const TACTICS = { ...TOUR_TACTICS, ...TOMBHAUL_MOVES, ...SKIDRIFT_MOVES, ...SKYREAVER_MOVES,
  ...BLACKTOP_MOVES,
  ...MACH_MOVES,
  ...WARBRINGER_MOVES };
