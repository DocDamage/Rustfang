// What he does with somebody else's mistake.
import { COMBAT } from '../../../config/combat.js';
import { deliver, gapTo } from '../../hits.js';

/** Guard, and then heavy. `G` is written into the string by whatever just bounced off him, and by nothing else. */
export const counterpunch = { id: 'counterpunch', input: 'GH', label: 'Counterpunch', kind: 'knock', startup: 0.09,
  active: 0.1, recovery: 0.26, chain: 0.3, damage: COMBAT.heavy + 2, reach: 2.7, radius: 2.1, knock: [38, 13],
  stop: 0.2, heavy: true };

/** In low. Whoever was busy winding something up loses it; whoever is in the air has nothing to lose down there. */
export const lowBlow = { id: 'low_blow', input: 'DL', label: 'Low Blow', kind: '', startup: 0.07, active: 0.1,
  recovery: 0.2, chain: 0.17, damage: COMBAT.light + 1, reach: 2.4, radius: 2, high: 1.3, knock: [2, 0], stop: 0.07,
  spoil: 1.7, ownHits: true,
  onStrike(f, world) {
    const { attack: a, body: b } = f;
    for (const t of world.targets) {
      if (t === f || !t.canBeHit() || Math.abs(t.body.y - b.y) > this.high) continue;
      const busy = t.tactic?.phase === 'go' || t.attack?.holding || (t.attack?.move?.heavy
        && t.attack.phase === 'startup');
      if (gapTo(t, b.x + a.dirX * this.reach, b.y + 0.8, b.z + a.dirZ * this.reach) > this.radius) continue;
      const answer = deliver(world, f, t, this, a.dirX, a.dirZ, busy ? this.spoil : 1);
      if (answer === 'parried' || answer === 'clash') return;
      if (busy && (answer === 'hit' || answer === 'broken')) t.halt?.();
    }
  } };
