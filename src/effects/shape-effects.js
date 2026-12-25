// Changing shape: speed lines rushing in, then a burst of ink as the last parts lock.
import { BACKDROP } from '../config/effects.js';

export function createShapeEffects(world, { backdrops, feel }, viewOf) {
  const changing = new Set();

  world.events.on('flip', (f) => {
    if (world.calm) return;
    if (feel.near(f.body.x, f.body.z) > 0.25) {
      backdrops.lines((out) => {
        const view = viewOf(f);
        if (view) Object.assign(out, { x: view.motion.x, y: view.motion.y + 1.9, z: view.motion.z });
      }, BACKDROP.lines, f.def.flipTime + 0.05, f.def.signature);
    }
    changing.add(f);
  });

  /** The drawn-out change in menus and intros: `moment` is start, or the form it has just locked into. */
  function showcase(view, moment) {
    const { x, y, z } = view.motion;
    const { signature } = view.fighter.def;
    if (moment === 'start') {
      backdrops.lines((out) => Object.assign(out, { x, y: y + 1.9, z }), BACKDROP.lines, 1.5, signature);
      return;
    }
    backdrops.burst(x, y + (moment === 'robot' ? 2.4 : 1.1), z, BACKDROP.lock, signature, world.time * 7);
    view.flash(0.35);
  }

  return { showcase, update() {
    for (const f of changing) {
      const { p } = f.flip;
      if (f.alive && p > 0 && p < 1) continue;
      changing.delete(f);
      if (!f.alive || feel.near(f.body.x, f.body.z) < 0.25) continue;
      const tall = p === 1;
      backdrops.burst(f.body.x, f.body.y + (tall ? 2.4 : 1.1), f.body.z, BACKDROP.lock * (tall ? 1 : 0.8),
        f.def.signature, world.time * 7);
      viewOf(f)?.flash(0.35);
    }
  } };
}
