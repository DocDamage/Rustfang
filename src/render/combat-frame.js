import { clamp, damp } from '../core/maths.js';

// Translate the pivot and camera together so the view widens without steering the player's aim.
export function createCombatFrame(world, hero) {
  let rival, until, pull;
  const shift = { x: 0, y: 0, z: 0, distance: 0 };
  function reset() {
    rival = null;
    shift.x = shift.y = shift.z = shift.distance = 0;
    return shift;
  }
  world.events.on('fight', reset);
  world.events.on('hit', ({ attacker, target, shot, heavy, open, perfect, damage }) => {
    if (shot || !(damage > 0) || (attacker !== hero && target !== hero)) return;
    const other = attacker === hero ? target : attacker;
    if (!other?.body || other === hero) return;
    const hard = heavy || open || perfect;
    rival = other;
    until = world.time + (hard ? 0.6 : 0.36);
    pull = hard ? 1.2 : 0.65;
  });
  function update(dt, allow, reduced) {
    if (reduced || !hero.alive) return reset();
    if (!allow || world.time > until) rival = null;
    const finishing = allow && hero.tie?.kind === 'finish';
    if (finishing) {
      rival = hero.tie.with;
      until = world.time + 0.18;
      pull = hero.form === 'car' ? 1.15 : 0;
    }
    const b = rival?.body;
    const dx = b ? b.x - hero.body.x : 0;
    const dz = b ? b.z - hero.body.z : 0;
    const near = b && Math.hypot(dx, dz) < 10;
    const gain = damp(near ? 12 : 7, dt);
    const weight = finishing ? 0.47 : near ? Math.min(0.2, 0.85 / Math.max(1, Math.hypot(dx, dz))) : 0;
    const up = finishing ? clamp((b.y - hero.body.y) * 0.39, -1.8, 1.8) - (hero.form === 'car' ? 1.7 : 0.64)
      : near ? clamp((b.y - hero.body.y) * 0.21, 0, 0.8) : 0;
    shift.x += (dx * weight - shift.x) * gain;
    shift.y += (up - shift.y) * gain;
    shift.z += (dz * weight - shift.z) * gain;
    shift.distance += ((near ? pull : 0) - shift.distance) * gain;
    return shift;
  }
  return { update, reset };
}
