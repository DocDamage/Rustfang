// What a bot does while it is locked to somebody: contests clashes, kicks its way out of a grab, and makes use of a
// car it has got hold of.
import { BOTS } from '../config/bots.js';
import { yawOf } from '../core/maths.js';
import { push, tap } from './hands.js';
import { waterNear } from './shore.js';

/** The nearest other fighter to throw somebody at. */
function nextVictim(f, held, world) {
  let best = null;
  let bestGap = 40;
  for (const t of world.fighters) {
    if (t === f || t === held || !t.alive) continue;
    const gap = Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z);
    if (gap < bestGap) [best, bestGap] = [t, gap];
  }
  return [best, bestGap];
}

/** With water in reach, whoever it has hold of is carried to the edge and thrown over it. */
function toWater(brain, world) {
  const { f, hands } = brain;
  const water = waterNear(world, f.body.x, f.body.z, brain.mood.nature.shove);
  if (!water) return false;
  const yaw = yawOf(water.nx, water.nz);
  hands.cmd.aimYaw = yaw;
  push(hands.cmd, yaw, water.gap > 5 ? 1 : 0);
  if (water.gap < 12 || f.tie.until - world.time < 0.45) tap(hands, 'heavy');
  return true;
}

function begin(brain, world) {
  const { f, level, grip } = brain;
  const { kind, at, cue, lead } = f.tie;
  grip.at = at;
  const { rng } = world;
  if (kind !== 'clash') {
    // Whoever is holding a car takes a moment with it, which is the moment to break free in.
    grip.next = world.time + level.react * rng.range(0.8, 1.3) + (lead ? BOTS.savour : 0);
  }
  // Now and then nerves get the better of the slower ones.
  if (kind !== 'clash') return;
  if (rng.next() > level.wits + 0.45) grip.next = cue - rng.range(0.04, 0.16);
  else grip.next = cue + level.react * rng.range(0.5, 1.3);
}

/** Returns true while it is tied to somebody, when nothing else is worth thinking about. */
export function answerTie(brain, world) {
  const { f, hands, grip, level } = brain;
  const { tie } = f;
  if (!tie.kind || tie.kind === 'plunge') return false;
  brain.string = '';
  if (grip.at !== tie.at) begin(brain, world);
  if (world.time < grip.next) return true;
  if (tie.kind === 'clash') {
    tap(hands, 'heavy');
    grip.next = world.time < tie.cue ? tie.cue + level.react * 0.6 : Infinity;
  } else if (tie.kind === 'grab' && !tie.lead) {
    tap(hands, 'transform');
    grip.next = world.time + 0.1 + level.react * world.rng.range(0.2, 0.45);
  } else if (tie.kind === 'grab') {
    if (toWater(brain, world)) return true;
    const [other, gap] = nextVictim(f, tie.with, world);
    if (other) hands.cmd.aimYaw = yawOf(other.body.x - f.body.x, other.body.z - f.body.z);
    tap(hands, other && gap < 6 && !tie.harmed ? 'light' : 'heavy');
    grip.next = world.time + 0.45;
  }
  return true;
}
