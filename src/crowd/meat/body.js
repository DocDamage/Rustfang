// Somebody in flight, head first. They stop at the first thing they meet.
import { MEAT } from '../../config/crowd.js';
import { burst, fly, strikeWith } from '../../supers/flyers.js';
import { splash } from './splash.js';
import { specOf } from './spec.js';

export default function body(s, dt, world) {
  const { id } = s.by.def;
  const { gravity, radius, wall, blast } = MEAT[id];
  s.vy -= gravity * dt;
  const stopped = fly(s, dt, world);
  const hit = strikeWith(s, specOf(id), radius, world);
  if (!stopped && !hit && s.life > 0) return;
  splash(s, hit, wall, world);
  if (blast) burst(s, blast, 0, 'meat', world);
}
