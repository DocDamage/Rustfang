// Something big, brought down on somebody's head.
import { MOVES } from '../../config/moves.js';
import { strikeHeld } from '../held.js';

export default {
  id: 'smash', input: 'gS', label: 'Heavy Delivery', kind: 'swing', ...MOVES.smash, ownHits: true,
  onStrike(f, world) { strikeHeld(f, this, world); },
};
