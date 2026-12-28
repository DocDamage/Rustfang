// Tennis and pickleball. Right-handed; mirrored for the left-handers. See ../pose.js for how to read a key.
//
// With a racquet or paddle in one hand, `a` is the way it points out of that hand, in the chest's own space, and with
// `w` at 1 the other hand is on it too. `meets` is what strikes the ball at the first of `hits` (see ../meet.js). `a`
// never swings more than a quarter turn or so from one key to the next, or the head would cut the corner.
import { BASE, clip, pose } from '../pose.js';

export const TENNIS_KIT = { prop: 'racquet', meets: 'racquet' }, PICKLE_KIT = { prop: 'paddle', meets: 'racquet' };
export const home = { RF: [0.29, 0, -0.03, 0, 14], LF: [0.29, 0, 0.03, 0, 14] };
/** Stepped into it with the far foot. */
export const closed = { LF: [0.12, 0, 0.34, 0, 10], RF: [0.26, 0, -0.14, 12, 34] };
export const punch = (side) => ({ from: `${side * 0.8} 1.6 6`, to: `${-side * 0.8} .1 7 .5`, slow: 0.72, air: true });

// Knees bent, the head of the racquet up in front and the free hand on its throat.
BASE.court = pose(BASE.ready, { R: [0.62, -0.5, 0.56, 24], L: [0.3, -0.34, 0.74, 26], a: [0.3, 0.62, 0.6],
  h: [0, -0.15, -0.05],
  p: [13], c: [13] });
// Standing about, the racquet hanging from the hand.
BASE.courtside = pose(BASE.stand, { R: [1.16, -0.9, 0.18, 14], a: [-0.06, -0.62, 0.78] });
// Side on behind the line, weight back, ball and racquet together.
BASE.server = pose(BASE.stand, { p: [2, -58], c: [4, -16], RF: [0.19, 0, -0.2, 0, 44], LF: [0.05, 0, 0.24, 0, -30],
  R: [0.42, -0.52, 0.6, 24], L: [0.5, -0.46, 0.66, 24], a: [0.86, 0.3, 0.36], n: [2, 0], f: [0, 0.6] });
// Lower and closer to the net than tennis, the paddle straight out in front.
BASE.kitchen = pose(BASE.court, { h: [0, -0.2, -0.08], R: [0.5, -0.42, 0.7, 26], L: [1.1, -0.44, 0.6, 26],
  a: [0.1, 0.72, 0.55] });

/**
 * A stroke off the ground, or out of the air if `air` is set. `back`, `low`, `hit`, `past` and `wrap` are its own
 * in the backswing, the drop under the ball, the contact and the two halves of the follow-through.
 */
export function stroke(name, note, kit, { base = 'court', from = '1.2 1.1 9', to = '-.4 .1 15 .75', slow = 1, turn,
  back, low, near, hit, past, wrap,
  end = {}, air = false }) {
  const at = (t) => Math.round(t * slow * 1000) / 1000, hits = at(0.58);
  return clip(name, { ...kit, base, home: true, time: at(1.4), hits: [hits], note,
    ball: [[0, `meet ${air ? '' : 'bounce '}${from} ${hits}`], [hits, 'fly ' + to]] },
  [at(0.1), { h: [0, -0.12, 0], RF: [0.29, 0.02, 0, 10], LF: [0.29, 0.02, 0.05, 10], ...turn }], [at(0.26), back],
    [at(0.42), low],
  [at(0.51), near], [hits, { f: [0.6, 1], ...hit }], [at(0.67), past], [at(0.82), wrap],
  [at(1.04), { R: [0.3, -0.4, 0.62, 26], L: [0.5, -0.4, 0.66, 26], a: [0.4, 0.6, 0.5], p: [13, 0, 0], c: [13, 6, 0],
    w: 0, rise: 0, n: [0, 0],
    h: [0, -0.14, 0], RF: [0.26, 0.03, 0.06, 10], LF: [0.28, 0, 0.06, 0], turn: 0, go: 0, slip: 0, ...end }],
      [at(1.2), { ...home }]);
}
