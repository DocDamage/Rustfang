// The model of every signature part, by its name. Each is a function of where its owner wears things, like the ones in
// models.js, and returns a list of pieces. `breaks` marks what is gone once the part is broken, and `when: 'lost'`
// what can only be seen then.
import { SIGN_FORGES } from './signature/mounts.js';
import { HELLBLOCK_SIGNS } from './signature/hellblock.js';

export const SIGN_MODELS = { ...HELLBLOCK_SIGNS, ...SIGN_FORGES };
