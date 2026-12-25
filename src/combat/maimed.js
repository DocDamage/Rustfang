// Fighting with an arm missing. Every press still works: attacks that needed the arm become headbutts, shoulder
// charges and kicks.
import { CARRYING, KEEPS, LOSS, STAND_INS, STAND_IN_NAMES } from '../config/loss.js';

const known = new WeakMap(); // attack to what stands in for it

export const needsArm = (f, move) => !CARRYING.includes(move.id) && !KEEPS[f.def.id].includes(move.id);

/** The attack as this fighter throws it right now. */
export function asThrown(f, move) {
  if (!f.loss.arm || !needsArm(f, move)) return move;
  let other = known.get(move);
  if (!other) {
    const standIn = STAND_INS[move.id] ?? (move.heavy ? 'shoulder' : 'headbutt');
    other = { ...move, standIn, label: STAND_IN_NAMES[standIn], damage: move.damage * LOSS.weaker };
    known.set(move, other);
  }
  return other;
}
