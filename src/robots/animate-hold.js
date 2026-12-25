// Arms full: the legs keep doing what they were doing.
import { holdOf } from '../combat/grip.js';
import { AT } from './pose.js';

const ARMS = [[AT.handL, 3], [AT.handR, 3], [AT.elbowL, 1], [AT.elbowR, 1], [AT.chest, 3], [AT.head, 2]];

/** Lays the arms of a carrying robot over whatever its legs are up to. */
export function carryArms(out, s, f, BASE) {
  const hold = holdOf(f);
  if (!hold) return;
  const from = hold === 'club' ? BASE.CLUB : BASE.LIFT;
  for (const [at, count] of ARMS) for (let i = 0; i < count; i++) out[at + i] = from[at + i];
  // The load rocks a little with every step.
  const sway = Math.sin(s.stride * Math.PI * 2) * Math.min(1, s.speed / 8);
  out[AT.chest + 2] += sway * 0.07;
  out[AT.handL + 1] += Math.abs(sway) * 0.08;
  out[AT.handR + 1] += Math.abs(sway) * 0.08;
}
