// Gallows does not dash. He throws the hook at the nearest thing in that direction and goes to see what he caught.
import { castSegment } from '../physics/queries.js';
import { castLine } from './line.js';

const CHEST = 2.6;

/** Called as a dash begins. Anything solid within range takes him all the way there. */
export function reelIn(f, kind, world) {
  const { body: b, dash: d } = f;
  const { range, speed, time, rise } = kind.reels;
  const y = b.y + CHEST;
  const to = [b.x + d.x * range, y + rise * range, b.z + d.z * range];
  const k = castSegment(world.colliders, b.x, y, b.z, ...to);
  if (k >= 1) {
    const far = speed * kind.time + 4;
    castLine(f, b.x + d.x * far, b.y + 0.2, b.z + d.z * far, world, kind.time);
    return;
  }
  const far = range * k;
  d.time = Math.min(time, far / speed + 0.05);
  d.speed = speed;
  if (far > 6) b.vy = Math.max(b.vy, rise * speed + 4);
  castLine(f, b.x + d.x * far, y + rise * far + 1, b.z + d.z * far, world, d.time + 0.08);
  world.events.emit('reelIn', { by: f, far });
}
