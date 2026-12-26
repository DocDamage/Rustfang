// Hellblock is the original: every pose is his own, and he stands as if there were a club in his hands. Often there is.
import { RIG_HELLBLOCK } from '../../config/rigs/hellblock.js';
import { brandish, SIGN_POSES, TWO_HANDED, TWO_HANDED_SHOW, wieldClub } from '../hellblock/signature-poses.js';
import { createStyle } from './style.js';

export const STYLE = createStyle('hellblock', RIG_HELLBLOCK, {
  base: { GUARD: TWO_HANDED, SHOW_OFF: TWO_HANDED_SHOW },
  idle: { pace: 4.2, beat: brandish },
  signs: SIGN_POSES, wields: wieldClub,
});
