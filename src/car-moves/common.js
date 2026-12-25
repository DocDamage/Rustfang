// Small things most car moves need.
import { deliver, gapTo } from '../combat/hits.js';
import { turnToward, yawOf } from '../core/maths.js';

const LIGHT = 2; // largest thing a tremor moves

export const landed = (answer) => answer === 'hit' || answer === 'broken';

/** Turns the nose toward somebody ahead, a little. */
export function bend(f, t, rate, dt) {
  if (!t?.canBeHit()) return;
  const [dx, dz] = [t.body.x - f.body.x, t.body.z - f.body.z];
  if (dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw) > 1.5) f.yaw = turnToward(f.yaw, yawOf(dx, dz), rate * dt);
}

/** Hits everybody around a point whom this move has not hit yet. Returns how many it hurt. */
export function strikeRound(f, spec, x, y, z, radius, world, way = null) {
  let count = 0;
  for (const t of world.targets) {
    if (t === f || f.tactic.hits.includes(t) || !t.canBeHit() || gapTo(t, x, y, z) > radius) continue;
    f.tactic.hits.push(t);
    const [dx, dz] = [t.body.x - x, t.body.z - z];
    const far = Math.hypot(dx, dz);
    const [ax, az] = way ?? (far < 0.4 ? [Math.sin(f.yaw), Math.cos(f.yaw)] : [dx / far, dz / far]);
    const answer = deliver(world, f, t, spec, ax, az);
    if (landed(answer)) count += 1;
    if (answer === 'parried' || answer === 'clash') break;
  }
  if (count) Object.assign(f.combo, { name: spec.name, log: 'CAR' });
  return count;
}

/** Slows to a stop. */
export function brake(f, keep = 0.86) {
  f.body.vx *= keep;
  f.body.vz *= keep;
}

/** Everything small around a point jumps. */
export function rattle(world, x, z, radius) {
  world.props.shake((px, pz) => Math.hypot(px - x, pz - z) < radius, LIGHT);
}

export const blow = (spec, damage = spec.damage) => ({ name: spec.name, damage, knock: spec.knock, stop: spec.stop,
  heavy: true, kind: 'tactic' });
