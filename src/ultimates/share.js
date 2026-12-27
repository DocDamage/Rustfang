// How much of an ultimate one target may be given.
import { COMBAT } from '../config/combat.js';
import { DUMMY } from '../config/dummies.js';
import { ULTIMATES } from '../config/ultimates.js';
import { deliver } from '../combat/hits.js';

/** `part` of the most one ultimate may do to this target. */
export function shareOf(target, part) {
  const armor = target.isDummy ? DUMMY.armor : target.def.armor;
  return Math.min(ULTIMATES.most, armor * ULTIMATES.share) * part;
}

/** Lands a blow worth exactly that much. Shields do not stop it, but a dodge does. */
export function land(world, f, target, part, knock, stop, dirX, dirZ, contact) {
  return deliver(world, f, target, { damage: shareOf(target, part), knock, stop, heavy: true, exact: true, pierce: true,
    kind: 'ultimate' }, dirX, dirZ, 1, contact);
}

/** Every ultimate ends here. */
export function endUltimate(f, world) {
  const kind = f.super.on;
  f.super.on = '';
  world.events.emit('ultEnd', { by: f, kind });
}

/** Counts a punch in the running combo without any of its limits. */
export function countHit(f, damage, name) {
  Object.assign(f.combo, { hits: f.combo.hits + 1, damage: f.combo.damage + damage, timer: COMBAT.comboTimeout, name,
    log: 'ULTIMATE' });
  f.combo.best = Math.max(f.combo.best, f.combo.damage);
}
