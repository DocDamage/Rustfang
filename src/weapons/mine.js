// Remote mine: dropped behind, set off by pressing fire again, and it catches missiles that fly over it.
import { gapTo } from '../combat/hits.js';
import { explode } from './blast.js';

export function restMine(s) {
  s.stuck = true;
  s.vx = 0;
  s.vy = 0;
  s.vz = 0;
}

/** Sets off the mine a fighter dropped last. Returns false when there is nothing to set off. */
export function setOff(f, world) {
  const mine = f.arms.mine;
  f.arms.mine = null;
  if (!mine || mine.life <= 0 || mine.id !== 'mine' || mine.by !== f || mine.age < mine.gear.arm) return false;
  explode(mine, null, world);
  return true;
}

const catches = (id) => id === 'homing' || id === 'fire' || id === 'power';

/** Missiles from other fighters that pass close by blow the mine, and it takes them with it. */
function intercept(mine, world) {
  for (const s of world.shots) {
    if (s.life <= 0 || s.by === mine.by || !catches(s.id)) continue;
    if (Math.hypot(s.x - mine.x, s.y - mine.y, s.z - mine.z) > mine.gear.trip) continue;
    s.life = 0;
    world.events.emit('blast', { x: s.x, y: s.y, z: s.z, size: 2.5, id: s.id, by: mine.by });
    world.events.emit('intercept', { by: mine.by, x: s.x, y: s.y, z: s.z });
    explode(mine, null, world);
    return true;
  }
  return false;
}

export function tripMines(world) {
  for (const mine of world.shots) {
    if (mine.life <= 0 || mine.id !== 'mine' || mine.age < mine.gear.arm) continue;
    if (intercept(mine, world)) continue;
    // Anyone who drives right over it does not need the button pressed.
    for (const t of world.targets) {
      if (t === mine.by || !t.canBeHit() || gapTo(t, mine.x, mine.y, mine.z) > mine.gear.radius) continue;
      explode(mine, t, world);
      break;
    }
  }
}
