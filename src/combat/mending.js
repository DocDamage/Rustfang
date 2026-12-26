// Getting out of a fight pays: armor grows back after a while without harm, and faster on wheels.
import { MEND } from '../config/mend.js';
import { CAR } from '../core/fighter.js';

export function recovery(world) {
  const s = world.show;
  if (!s || s.mode === 'Endless survival' || s.clock <= MEND.taperStart) return 1;
  const elapsed = (s.clock - MEND.taperStart) / (MEND.taperEnd - MEND.taperStart);
  return 1 - Math.min(elapsed, 1) * (1 - MEND.minimum);
}

export function tickMending(f, dt, world) {
  if (world.encounter?.boss === f) return;
  const may = world.bout?.phase === 'fight' && f.alive && f.state === 'ok' && !f.swims && !f.gasp.on
    && !(f.arms.burn > 0)
    && f.armor < f.def.armor && world.time - f.hurtAt > (MEND.quick[f.def.id] ?? MEND.after);
  if (may && !f.mending) world.events.emit('mending', f);
  f.mending = may;
  if (!may) return;
  const gain = (f.form === CAR ? MEND.car : MEND.robot) * dt * recovery(world);
  f.armor = Math.min(f.def.armor, f.armor + gain);
  if (f.armor === f.def.armor) world.events.emit('mended', f);
}
