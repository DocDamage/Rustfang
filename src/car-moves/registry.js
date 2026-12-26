// What each car move does: `start` when it is asked for, `wind` every tick of the warning, `go` once when that is
// over,
// `run` every tick after that until it returns true or its time is up.
import { SKYREAVER_MOVES } from './skyreaver/moves.js';
import { TOMBHAUL_MOVES } from './tombhaul/moves.js';

export const TACTICS = { ...TOMBHAUL_MOVES, ...SKYREAVER_MOVES };
