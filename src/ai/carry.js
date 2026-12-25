// Bots and things to hit people with: spotting something handy, fetching it, and swinging or throwing it.
import { BOTS } from '../config/bots.js';
import { PROP } from '../config/props.js';
import { wrapAngle, yawOf } from '../core/maths.js';
import { push, tap } from './hands.js';

const gapTo = (f, o) => Math.hypot(o.x - f.body.x, o.z - f.body.z);

/** Something close by, on this floor, that is worth the walk and light enough to use. */
function spot(f, world) {
  let best = null;
  let bestGap = BOTS.fetch;
  for (const item of world.props.items) {
    if (item.state !== 'home' && item.state !== 'lying') continue;
    if (item.spec.swing < BOTS.worth || item.spec.size > f.def.lift + 1) continue;
    if (Math.abs(item.x - f.body.x) > BOTS.fetch || Math.abs(item.y - f.body.y) > PROP.high * 0.6) continue;
    const gap = gapTo(f, item);
    if (gap < bestGap) [best, bestGap] = [item, gap];
  }
  return best;
}

/** Goes and gets something between combos. Returns true while it is on the way. */
export function fetch(brain, world, target) {
  const { f, hands, tool } = brain;
  if (f.grab.item || f.climb.active) return false;
  if (!tool.item) {
    if (world.time < tool.look) return false;
    tool.look = world.time + world.rng.range(0.6, 1.4);
    if (world.rng.next() > BOTS.armed) return false;
    tool.item = spot(f, world);
    tool.until = world.time + 1.6;
  }
  const { item } = tool;
  const lost = !item || (item.state !== 'home' && item.state !== 'lying');
  if (lost || world.time > tool.until || target.state === 'down') {
    tool.item = null;
    tool.look = world.time + 1.5;
    return false;
  }
  const yaw = yawOf(item.x - f.body.x, item.z - f.body.z);
  hands.cmd.aimYaw = yaw;
  push(hands.cmd, yaw, 1);
  const edge = item.shape ? item.spec.solid[2] * 0.9 : 0.4;
  if (gapTo(f, item) - edge < PROP.reach * 0.8 && Math.abs(wrapAngle(yaw - f.yaw)) < 1) {
    tap(hands, 'grab');
    tool.item = null;
    tool.look = world.time + 4;
    tool.use = world.time + brain.level.react;
  }
  return true;
}

/** Uses whatever is in hand. Returns true while there is something. */
export function wield(brain, world, target) {
  const { f, hands, tool } = brain;
  const { item, at } = f.grab;
  if (!item) return false;
  const { cmd } = hands;
  const b = f.body;
  const gap = gapTo(f, target.body);
  const yaw = yawOf(target.body.x - b.x, target.body.z - b.z);
  const level = Math.abs(target.body.y - b.y) < 4;
  const { spec } = item;
  cmd.aimYaw = yaw;
  cmd.aimPitch = 0;
  push(cmd, yaw, gap > spec.reach * 0.8 ? 1 : 0.2);
  if (world.time < tool.use) return true;
  const facing = Math.abs(wrapAngle(yaw - f.yaw)) < 0.35;
  const open = target.state !== 'down' && world.time >= target.hurt.safe;
  if (gap < spec.reach + 1.4 && level && open) {
    tap(hands, item.left <= 1 ? 'heavy' : 'light');
    tool.use = world.time + 0.42 + brain.level.react * world.rng.range(0.3, 1);
  } else if ((gap > 9 && gap < PROP.tossRange * 0.7 && facing && open) || world.time - at > BOTS.lug) {
    tap(hands, 'heavy');
    tool.use = world.time + 0.8;
  }
  return true;
}
