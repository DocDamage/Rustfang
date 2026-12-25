// Cuts that go on hurting for a while.
import { BLEED } from '../config/loss.js';

export function cut(t, damage, by, world) {
  if (t.isDummy) return;
  if (t.bleed.left <= 0) world.events.emit('bleeding', t);
  Object.assign(t.bleed, { left: BLEED.time, rate: damage / BLEED.time, by });
}

export function tickBleed(f, dt) {
  const b = f.bleed;
  if (b.left <= 0 || !f.alive) return;
  b.left -= dt;
  f.suffer(b.rate * dt, b.by);
}
