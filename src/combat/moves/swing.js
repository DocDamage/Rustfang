// Whatever is in hand, swung like a bat.
import { MOVES } from '../../config/moves.js';
import { strikeHeld } from '../held.js';

export default {
  id: 'swing', input: 'gL', label: 'Batter Up', kind: 'swing', ...MOVES.swing, ownHits: true,
  onStrike(f, world) { strikeHeld(f, this, world); },
};
