// Somebody is about to use an ultimate, and a bot has noticed. Each ultimate says in its `warn` what sort of danger it
// is: a `spot` on the ground, a `lane` ahead of whoever uses it, or everything within `reach` of them.
import { ULTIMATES } from '../config/ultimates.js';
import { isUltimate } from '../config/kits.js';
import { CAR } from '../core/fighter.js';
import { allied } from '../core/teams.js';
import { yawOf } from '../core/maths.js';
import { push, tap } from './hands.js';

const marked = (s, f) => s.target === f || (Array.isArray(s.hits) && s.hits.includes(f));

/** Whether `f` is where this ultimate will land. */
function inTheWay(f, by) {
  const s = by.super;
  const { warn } = ULTIMATES[s.on];
  const b = f.body;
  if (warn.spot) {
    if (s.wind <= 0 && !warn.falls) return false;
    return Math.hypot(b.x - s.x, b.z - s.z) < warn.reach + 0.6 && Math.abs(b.y - s.y) < (warn.high ?? 6);
  }
  const [dx, dz] = [b.x - by.body.x, b.z - by.body.z];
  const gap = Math.hypot(dx, dz);
  if (Math.abs(b.y - by.body.y) > 6) return false;
  if (warn.lane) {
    const ahead = (dx * Math.sin(by.yaw) + dz * Math.cos(by.yaw)) / (gap || 1);
    return gap < warn.lane && ahead > 0.9;
  }
  return s.wind > 0 && (gap < (warn.reach ?? 0) || (warn.marks && marked(s, f)));
}

function menace(f, world) {
  for (const by of world.fighters) {
    if (by === f || !by.alive || !isUltimate(by.super.on) || allied(world, by, f)) continue;
    if (inTheWay(f, by)) return by;
  }
  return null;
}

/** Straight out of a circle, or away from whoever is in the middle of it. */
function getOut(brain, by) {
  const { f, hands, dread } = brain;
  const { cmd } = hands;
  const s = by.super;
  const { spot } = ULTIMATES[s.on].warn;
  const [dx, dz] = spot ? [f.body.x - s.x, f.body.z - s.z] : [0, 0];
  const yaw = Math.hypot(dx, dz) > 0.8 ? yawOf(dx, dz) : yawOf(f.body.x - by.body.x || 0.01, f.body.z - by.body.z);
  if (f.form === CAR) {
    cmd.throttle = 1;
    tap(hands, 'jump');
    return true;
  }
  push(cmd, yaw, 1);
  if (!dread.rolled) tap(hands, 'dash');
  dread.rolled = true;
  return true;
}

/** Rolls aside at the last moment. */
function stepAside(brain, by) {
  const { f, hands, dread } = brain;
  const { cmd } = hands;
  const pace = Math.hypot(by.body.vx, by.body.vz);
  if (pace < 12) { // whatever is coming, it is not them: off the road, and stay off it
    if (f.form === CAR) Object.assign(cmd, { throttle: 1, moveX: brain.side });
    else push(cmd, by.yaw + (Math.PI / 2) * brain.side, 1);
    return true;
  }
  if (by.super.wind > 0 || Math.hypot(f.body.x - by.body.x, f.body.z - by.body.z) / pace > 0.32) return false;
  if (dread.rolled) return true;
  dread.rolled = true;
  push(cmd, by.yaw + (Math.PI / 2) * brain.side, 1);
  if (f.form === CAR) Object.assign(cmd, { moveX: brain.side, moveY: 0 });
  tap(hands, 'shield');
  return true;
}

/** Returns true when it is getting out of somebody's way. */
export function dodgeUltimate(brain, world) {
  const { f, hands, dread, level } = brain;
  const by = menace(f, world);
  if (!by) {
    dread.by = null;
    return false;
  }
  if (dread.by !== by) {
    dread.by = by;
    dread.at = world.rng.next() < level.wits + 0.15 ? world.time + level.react * world.rng.range(0.6, 1.1) : Infinity;
    dread.rolled = false;
  }
  if (world.time < dread.at) return false;
  const { warn } = ULTIMATES[by.super.on];
  if (warn.lane) return stepAside(brain, by);
  if (!warn.marks) return getOut(brain, by);
  // Marked from afar: only a dodge at the right moment helps.
  if (by.super.wind > 0.16 || dread.rolled) return false;
  dread.rolled = true;
  push(hands.cmd, by.yaw + (Math.PI / 2) * brain.side, 1);
  tap(hands, 'shield');
  return true;
}
