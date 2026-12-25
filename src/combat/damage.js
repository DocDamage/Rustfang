// Combo scaling, the damage cap and the bonus for a perfectly timed flip.
import { COMBAT } from '../config/combat.js';
import { FLIP } from '../config/flip.js';

/** Works out one hit's damage and adds it to the attacker's running combo. `free` blows ignore every limit. */
export function scoreHit(attacker, base, now, free = false) {
  const combo = attacker.combo;
  combo.hits += 1;
  combo.timer = COMBAT.comboTimeout;
  const extra = Math.max(0, combo.hits - COMBAT.fullHits);
  const factor = free ? 1 : Math.max(COMBAT.minFactor, 1 - extra * COMBAT.falloff);
  const perfect = now < attacker.flip.perfectUntil;
  const wanted = base * factor * (perfect ? FLIP.perfectBonus : 1);
  const dealt = free ? wanted : Math.max(0, Math.min(wanted, COMBAT.comboCap - combo.damage));
  if (perfect) attacker.flip.perfectUntil = -100;
  combo.damage += dealt;
  combo.best = Math.max(combo.best, combo.damage);
  return { dealt, perfect };
}

/** Damage from hitting scenery counts toward the combo cap but is never scaled. */
export function scoreWall(attacker, base) {
  const combo = attacker.combo;
  const dealt = Math.max(0, Math.min(base, COMBAT.comboCap - combo.damage));
  combo.damage += dealt;
  combo.timer = COMBAT.comboTimeout;
  combo.best = Math.max(combo.best, combo.damage);
  return dealt;
}

export function tickCombo(f, dt) {
  const combo = f.combo;
  if (combo.timer <= 0) return;
  // A target still in the air keeps the combo alive.
  const t = f.launched.target;
  if (t && !t.body.grounded && t.state === 'air' && combo.timer < 0.3) return;
  combo.timer -= dt;
  if (combo.timer > 0) return;
  combo.hits = 0;
  combo.damage = 0;
  combo.log = '';
  combo.name = '';
}
