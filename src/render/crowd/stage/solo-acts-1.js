// Mile Marker, Cherry Toll and Fog Index, who each need the whole stage.
import { L, R, hand, tool } from '../pose.js';
import { idle, mix, round, sway } from '../moves.js';
import { FIRST, LATER, TAP, between } from '../jobs/common.js';
import { during, hit, salutes, sings, swings } from './common.js';
import { dance } from './phrases.js';

import { fogIndex } from './fog-index.js';
import { MILE_MARKER } from './mile-marker.js';

export const SOLO_ACTS_1 = {
  'mu-mile-marker': MILE_MARKER,
  // You had sixty seconds. You used nine of them.
  'mu-cherry-toll': {
    stage(p, q) {
      const { reach, up, arc } = dance(p, q);
      const [point, clock] = [hit(q, 2), during(q, 12, 16)];
      p.lean += 0.12;
      sings(p, 'cherry-mic', { tilt: -0.50 });
      p.hands[R].x += 0.039 - 0.27 * p.sway;
      p.hands[R].z -= 0.047;
      if (clock > 0.02) {
        hand(p, L, 0.26, mix(1.3, 1.68, clock), 0.36, 0.3);
        tool(p, 'cherry-watch', L, 0.04, 0.08, swings(q, 1) * 0.29).size = 0.99;
      } else {
        hand(p, L, mix(reach, 0.06, point), mix(up + arc, 1.42, point) - p.drop, mix(0.26, 0.6, point), 0.4);
      }
      p.nod += 0.06 + point * 0.1;
      salutes(p, q);
    },
    work(p, t) {
      // Times an opponent who is not here yet, and is not impressed so far.
      idle(p, t);
      const u = round(t, 10);
      const [wait, go] = [FIRST(u), LATER(u)];
      const jab = Math.max(0, Math.sin(t * 7)) ** 2 * go;
      hand(p, L, mix(0.3, 0.16, wait), mix(1.1, 1.36, wait), 0.34, 0.3);
      tool(p, 'cherry-watch', L, 0, 0, sway(t, 1) * 0.2 * (1 - wait));
      between(p, R, go, [-0.26, 1.0, 0.12], [-0.06, 1.37, 0.25], 0.1);
      tool(p, 'cherry-mic', R, mix(0.9, -0.4, go));
      if (go > 0.3) hand(p, L, 0.12, 1.3 + jab * 0.14, 0.42 + jab * 0.16, 0.4);
      Object.assign(p, { nod: mix(0.26 * wait, 0.02, go), tilt: 0.16 * wait, lean: 0.16 * go, twist: go * sway(t,
        0.9) * 0.2 });
      p.feet[R].y = 0.04 * TAP(round(t, 0.6)) * wait;
    },
    walk(p, t, beat) {
      hand(p, R, -0.3, 1.04, 0.2, 0.2);
      tool(p, 'cherry-watch', R, Math.sin(beat) * 0.5, 0, t * 9);
      Object.assign(p, { sway: Math.cos(beat) * 0.1, twist: Math.sin(beat) * 0.12, nod: -0.06 });
    },
  },
  'mu-fog-index': fogIndex,
};
