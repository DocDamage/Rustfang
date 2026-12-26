// Rated mass is in units of Hellblock's chassis. Bound the extremes so a damaged heavyweight can still defend.
import { clamp } from '../core/maths.js';

export const loadOf = (f) => clamp((f.def.mass - 0.8) / 0.7, 0, 1);
export const wearOf = (f) => (f.loss?.frame ?? 0) / 3;
export const inertia = (f) => 1 + 0.24 * loadOf(f) + 0.16 * wearOf(f);

export function cadence(f, move, phase) {
  if (move.endsOnLanding || move.whileHeld || phase === 'active') return f.tune.pace;
  const load = loadOf(f);
  const heavy = move.heavy || move.holdInto;
  const wind = heavy ? 0.12 + 0.28 * load : 0.04 + 0.19 * load;
  const settle = heavy ? 0.14 + 0.36 * load : 0.03 + 0.21 * load;
  return f.tune.pace * (1 + (phase === 'startup' ? wind : settle) + 0.13 * wearOf(f));
}

// Use relative speed along the impact normal. Two vehicles travelling together do not ram at their road speed.
export function ramLoad(f, t, dx, dz) {
  const b = f.body, other = t.body;
  const closing = (b.vx - (other.vx ?? 0)) * dx + (b.vz - (other.vz ?? 0)) * dz;
  const mass = f.def.mass / (f.def.mass + (t.def?.mass ?? 1));
  return { speed: Math.max(0, closing), transfer: 0.48 + mass, retained: 0.5 + 0.59 * mass };
}

// Only ordinary strikes use this response. Launchers, spikes and throws retain their designed trajectories.
export function transmit(a, t, hit) {
  const load = loadOf(a);
  const brace = t.def?.mass ? loadOf(t) : 0;
  const low = Math.abs(hit.vy) < 5 && Math.hypot(hit.vx, hit.vz) < 26;
  const force = (hit.heavy ? 1.05 + load * 0.23 : low ? 0.62 + load * 0.27 : 1) * (1 - brace * 0.09);
  hit.vx *= force;
  hit.vz *= force;
  hit.strike = true;
  hit.stun = 1 + (hit.heavy ? 0.09 : 0.035) * load - (hit.heavy ? 0.08 : 0.23) * brace;
}

// Bent linkages stay bent through passive armor regeneration. A pit pickup or a fitted spare straightens them.
export function strainFrame(f, hit, world) {
  if (!f.alive || !(hit.damage > 0) || !f.loss) return;
  const b = f.body;
  const dx = hit.vx || b.x - (hit.from?.body?.x ?? b.x);
  const dz = hit.vz || b.z - (hit.from?.body?.z ?? b.z);
  const force = Math.hypot(dx, dz) || 1;
  const side = (dx * Math.cos(f.yaw) - dz * Math.sin(f.yaw)) / force;
  const along = (dz * Math.cos(f.yaw) + dx * Math.sin(f.yaw)) / force;
  if (!hit.shot || hit.damage >= 2) {
    f.reaction = { at: world.time, side, along, power: clamp((hit.heavy ? 0.65 : 0.18)
      + hit.damage / 55, 0.2, 1.25) / Math.sqrt(f.def.mass) };
  }
  const share = f.armor / f.def.armor;
  const frame = share < 0.19 ? 3 : share < 0.38 ? 2 : share < 0.65 ? 1 : 0;
  if (frame <= f.loss.frame) return;
  f.loss.frame = frame;
  f.loss.bent = side < 0 ? -1 : 1;
  world.events.emit('buckled', { target: f, frame, by: hit.from });
}
export function repairFrame(f) {
  f.loss.frame = f.loss.bent = 0;
}
