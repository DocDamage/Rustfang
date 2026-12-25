// And back the other way.
import { MOVES } from '../../config/moves.js';
import { strikeHeld } from '../held.js';

export default {
  id: 'swingBack', input: 'gLL', label: 'Batter Up', kind: 'swing', ...MOVES.swingBack, ownHits: true,
  onStrike(f, world) { strikeHeld(f, this, world); },
};
