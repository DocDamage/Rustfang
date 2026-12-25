// The Rage meter. It fills by fighting, whichever side of the blow you are on, and stays through every flip.
import { isUltimate } from '../config/kits.js';
import { RAGE } from '../config/ultimates.js';

/** An ultimate does not pay for the next one. */
export function gainRage(f, amount) {
  if (f?.rage === undefined || isUltimate(f.super.on)) return;
  const before = f.rage;
  f.rage = Math.min(RAGE.full, f.rage + amount);
  return before < RAGE.full && f.rage >= RAGE.full;
}

export function watchRage(world) {
  const add = (f, amount) => { if (gainRage(f, amount)) world.events.emit('rageFull', f); };
  world.events.on('armorLost', ({ target, by, damage }) => {
    if (by && by !== target) add(by, damage * RAGE.dealt);
    add(target, damage * RAGE.taken);
  });
  world.events.on('hit', ({ attacker, target, damage }) => { if (target.isDummy) add(attacker, damage * RAGE.dealt); });
  world.events.on('perfect', (f) => add(f, RAGE.perfect));
  world.events.on('clashEnd', ({ by }) => add(by, RAGE.clash));
}
