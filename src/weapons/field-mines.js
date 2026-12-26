// The mines Warbringer leaves on the road. Anybody can see them, and anybody can shoot them. This file knows what
// sets them off; what they do then is in supers/flyers/landmine.js.
import { CAR_MOVES } from '../config/car-moves.js';

const spec = CAR_MOVES.warbringer.back;
const FAT = 0.9; // how close a bullet has to pass

const live = (s) => s.life > 0 && s.kind === 'landmine';

/** Everything he has out there, oldest first. */
export const minesOf = (f, world) => world.flyers.filter((s) => live(s) && s.by === f).sort((a, b) => b.age - a.age);

/** Something of `by`'s went off here. Whoever's mines these are, they go with it, unless they are his own. */
export function blowMines(world, by, x, y, z, radius) {
  for (const s of world.flyers) {
    if (!live(s) || s.by === by || Math.hypot(s.x - x, s.y - y, s.z - z) > radius + FAT) continue;
    s.bounces = 1;
  }
}

/** The same for everything along the way of a bullet. */
export function shootMines(world, by, from, to) {
  const [dx, dy, dz] = [to.x - from.x, to.y - from.y, to.z - from.z];
  const long = dx * dx + dy * dy + dz * dz || 1;
  for (const s of world.flyers) {
    if (!live(s) || s.by === by) continue;
    const k = Math.max(0, Math.min(1, ((s.x - from.x) * dx + (s.y - from.y) * dy + (s.z - from.z) * dz) / long));
    if (Math.hypot(from.x + dx * k - s.x, from.y + dy * k - s.y, from.z + dz * k - s.z) < FAT) s.bounces = 1;
  }
}

/** Whether somebody has set foot on it, or swung something at it. */
export function trodden(s, world) {
  for (const t of world.targets) {
    if (t === s.by || !t.canBeHit()) continue;
    const { x, y, z, radius } = t.body;
    if (y - s.y > spec.high || s.y - y > 3) continue;
    const far = Math.hypot(x - s.x, z - s.z) - radius;
    if (far < spec.trip - 0.9 || (far < spec.trip + 1 && t.attack?.phase === 'active' &&
      t.attack.move?.heavy)) return t;
  }
  return null;
}
