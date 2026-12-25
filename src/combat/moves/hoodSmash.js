// Car ram, FLIP, H: the scooped target goes from the hood into the ground.
import { MOVES } from '../../config/moves.js';
import { deliver } from '../hits.js';
import { releaseHold } from '../hold.js';

export default {
  id: 'hoodSmash', input: 'FH', label: 'Hood Smash', kind: 'spike', ...MOVES.hoodSmash, ownHits: true,
  onStrike(f, world) {
    const target = f.hold.target;
    if (!target) return;
    releaseHold(f);
    f.attack.hits.push(target);
    deliver(world, f, target, this, Math.sin(f.yaw), Math.cos(f.yaw));
  },
};
