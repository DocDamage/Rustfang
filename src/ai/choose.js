// What a bot wants: who to go after, and whether something lying around is worth more right now.
import { recovery } from '../combat/mending.js';
import { allied } from '../core/teams.js';
import { BOTS } from '../config/bots.js';
import { BOUT } from '../config/bout.js';
import { hidden } from '../combat/smoke.js';
import { taste } from './mood.js';
import { findSpare } from './repairs.js';

const gapOf = (a, b) => Math.hypot(a.body.x - b.body.x, (a.body.y - b.body.y) * 1.5, a.body.z - b.body.z);

/** How many other bots are after this fighter. */
function hunters(brains, me, target) {
  let n = 0;
  for (const b of brains) if (b !== me && b.f.alive && b.target === target) n += 1;
  return n;
}

export function pickTarget(brain, brains, world) {
  const { f } = brain;
  let best = null;
  let bestScore = Infinity;
  for (const t of world.fighters) {
    if (t === f || !t.alive) continue;
    if (allied(world, f, t)) continue;
    const busy = hunters(brains, brain, t);
    // Nobody gang-beats the player, as long as there is somebody else left to fight.
    if (t === world.hero && busy >= BOTS.onPlayer && world.bout.left > 2 && !world.bout.mode?.rules.teams) continue;
    let score = gapOf(f, t) + busy * 14 + (t.armor / t.def.armor) * 16
      + (BOUT.lives - t.lives) * BOTS.mercy;
    for (const ally of world.fighters) {
      const zone = ally.sign.zone;
      if (zone?.kind !== 'banner' || ally === t || !ally.alive) continue;
      if (Math.hypot(zone.x - t.body.x, zone.z - t.body.z) < zone.reach) score -= 10;
    }
    if (hidden(world, t, f.body.x, f.body.z)) score += BOTS.lostSight;
    else if (t === brain.target) score -= 22;
    if (t === f.credit.by && world.time - f.credit.at < 4) score -= 18;
    score -= taste(brain, t, world);
    if (world.time < t.hurt.safe) score += 10;
    if (f.gasp.on) score = gapOf(f, t) + (world.time < t.hurt.safe || t.gasp.on ? 40 : 0); // whoever is nearest
    else if (t.gasp.on) score += 26;
    if (world.sinking && !world.sinking.isSafe(t.body.x, t.body.z)) score += 45;
    if (t.swims) score += 30;
    if (score >= bestScore) continue;
    bestScore = score;
    best = t;
  }
  if (best !== brain.target) brain.targetAt = world.time;
  brain.target = best;
}

/** Long finite bouts should finish without repeated sightseeing or supply runs. */
export const pressing = (world) => world.bout.clock >= (world.bout.left === 2 ? BOTS.lastPair : BOTS.longDuel)
  && !world.place.endless && world.show?.mode !== 'Endless survival';

/** The nearest pickup worth having, or null. */
export function pickErrand(brain, world) {
  const { f } = brain;
  const urgent = pressing(world);
  const spare = !urgent && findSpare(brain, world);
  if (spare) return spare;
  const threshold = urgent ? BOTS.critical : brain.mood.nature.repair ?? BOTS.hurt;
  const weak = f.armor / f.def.armor < threshold;
  const unarmed = !urgent && f.arms.slots.length === 0;
  if (!weak && !unarmed) return null;
  let best = null;
  let bestGap = weak ? 150 * recovery(world) : BOTS.forage;
  for (const p of world.pickups) {
    if (p.wait > 0 || (p.health ? !weak : !unarmed) || brain.shunned === p) continue;
    if (world.sinking && !world.sinking.isSafe(p.x, p.z)) continue;
    const gap = Math.hypot(p.x - f.body.x, (p.y - f.body.y) * 1.6, p.z - f.body.z) * (p.health ? 0.55 : 1);
    if (gap >= bestGap) continue;
    bestGap = gap;
    best = p;
  }
  return best;
}
