// Vent pressure on the way through, throw sparks when the latches engage.
import { BACKDROP } from '../config/effects.js';

export function createShapeEffects(world, { backdrops, feel }, viewOf) {
  const changing = new Set();

  world.events.on('flip', (f) => {
    if (world.calm) return;
    if (feel.near(f.body.x, f.body.z) > 0.25) {
      backdrops.vent(() => viewOf(f)?.motion, f.def.flipTime + 0.05);
    }
    changing.add(f);
  });

  /** The drawn-out change in menus and intros: `moment` is start, or the form it has just locked into. */
  function showcase(view, moment) {
    const { x, y, z } = view.motion;
    if (moment === 'start') {
      backdrops.vent(() => view.motion, 1.5);
      return;
    }
    backdrops.burst(x, y + (moment === 'robot' ? 2.4 : 1.1), z, BACKDROP.lock);
    view.flash(0.05);
  }

  return { showcase, update() {
    for (const f of changing) {
      const { p } = f.flip;
      if (f.alive && p > 0 && p < 1) continue;
      changing.delete(f);
      if (!f.alive || feel.near(f.body.x, f.body.z) < 0.25) continue;
      const tall = p === 1;
      backdrops.burst(f.body.x, f.body.y + (tall ? 2.4 : 1.1), f.body.z, BACKDROP.lock * (tall ? 1 : 0.8));
      viewOf(f)?.flash(0.05);
    }
  } };
}
