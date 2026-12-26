// How far each signature part is unfolded, eased from one moment to the next.
import { SIGN, SOCKETS } from '../../config/signature.js';
import { damp } from '../../core/maths.js';

const QUICK = 24;
const CALM = 9; // for picking something up between rounds

/**
 * A part opens while it is at work, for a moment after it was chosen in the garage, and as far as its owner's style
 * `wields` it when nothing is going on.
 */
export function createUnfold({ wields }) {
  const work = Object.fromEntries(SOCKETS.map((socket) => [socket, 0]));
  return {
    work,
    update(f, s, time, dt) {
      if (!f.signed) return;
      for (const socket of SOCKETS) {
        const chosen = socket === f.signed;
        const busy = chosen && f.sign.on ? f.sign.out : 0;
        const shown = chosen && time - f.marks.signed < SIGN.show ? 1 : 0;
        const goal = Math.max(busy, shown, f.loss.sign[socket] ? 0 : wields?.(s, f, socket) ?? 0);
        work[socket] += (goal - work[socket]) * damp(busy || shown || s.idleTime === 0 ? QUICK : CALM, dt);
        if (work[socket] < 0.004) work[socket] = 0;
      }
    },
  };
}
