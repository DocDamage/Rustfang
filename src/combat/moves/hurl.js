// Letting fly with whatever, or whoever, is in hand.
import { MOVES } from '../../config/moves.js';
import { hurl } from '../held.js';

export default {
  id: 'hurl', input: 'gH', label: 'Special Delivery', kind: 'hurl', ...MOVES.hurl, ownHits: true,
  onStrike(f, world) { hurl(f, world); },
};
