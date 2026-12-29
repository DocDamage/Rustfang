// Last Rites FM: two voices and a wind-up gramophone from the other side. Broadcasting nightly, wanted or not.
import { BODY, L, R, along, hand, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { FIRST, LATER, between } from '../jobs/common.js';
import { during, glides, groove, hit, salutes, sings, stays, swings } from './common.js';

const RECORDER_HIP = [0.252, 0.853, 0.122];

/** The recorder clipped at the left hip, with the cord to the right-hand microphone. */
function wired(p) {
  const [x0, y0, z0] = RECORDER_HIP;
  tool(p, 'rites-recorder', BODY, 0, 0.61, 0, x0, y0 - p.drop, z0).size = 0.82;
  tool(p, 'rites-belt-strap', BODY);
  const { x, y, z } = p.hands[R];
  along(p, 'rites-cord', x, y - 0.08, z, x0, y0 + 0.06 - p.drop, z0 + 0.05);
}

export const LAST_RITES_FM = {
  // Holds on to the stand as if it were a pulpit, until the part where nobody is forgiven.
  'mu-rites-dirge': {
    stage(p, q) {
      groove(p, q, 1, 0.3);
      p.aside = p.turn = p.rise = 0;
      glides(p);
      const [doom, down] = [during(q, 11, 16), hit(q, 2)];
      const stand = stays(p, 'rites-stand', 0.151, 0.289);
      const { x, z } = stand;
      const beckon = during(q, 4, 9);
      hand(p, R, mix(x, -0.53, doom), mix(1.25, 1.69 + down * 0.075, doom), mix(z, 0.17, doom), 0.3, 0.1);
      hand(p, L, mix(mix(x, 0.37, beckon), 0.53, doom), mix(mix(1.08, 1.39 + swings(q, 1) * 0.06, beckon),
        1.69 + down * 0.075, doom), mix(mix(z, 0.51, beckon), 0.17, doom), 0.3, 0.1);
      if (!doom) stand.right = 1.25;
      if (!doom && !beckon && !(q.flash && q.good)) stand.left = 1.08;
      Object.assign(p, { lean: mix(0.29 + down * 0.085, -0.16, doom), nod: mix(0.035 + down * 0.06, -0.1, doom),
        tilt: swings(q, 8) * 0.12 });
      salutes(p, q);
    },
    work(p, t) {
      // Has a few words for everybody who passes, and for some of them a date.
      idle(p, t);
      const u = round(t, 13);
      const [point, hush] = [FIRST(u), LATER(u)];
      sings(p, 'rites-mic', { tilt: -0.35 });
      hand(p, L, mix(0.36, 0.14, hush), 1.06 + 0.4 * point + 0.36 * hush, mix(0.24, 0.62, point), 0.3);
      Object.assign(p, { lean: 0.08 + 0.12 * point + 0.24 * hush, nod: 0.06 + 0.14 * hush, look: sway(t, 13) * 0.5,
        twist: sway(t, 6.5) * 0.12, tilt: 0.16 * hush });
    },
    walk(p, t, beat) {
      hand(p, R, -0.33, 0.86, 0.1 + Math.sin(beat) * 0.04);
      tool(p, 'rites-mic', R, 2.5);
      Object.assign(p, { sway: Math.cos(beat) * 0.08, lean: 0.1, nod: 0.26, drop: 0.03 });
    },
  },
  // Everything that goes in comes out louder and slightly wrong.
  'mu-rites-static': {
    stage(p, q) {
      groove(p, q, -1, 0.55);
      if (Math.abs(p.turn) > 1) p.turn *= 0.3;
      const [scream, jump] = [during(q, 12, 16), hit(q) * during(q, 4, 8)];
      p.rise += jump * 0.13;
      p.drop += 0.05 * (1 - jump) + scream * 0.1;
      sings(p, 'rites-spine-mic', { tilt: mix(-0.4, -1.2, scream) });
      const claw = swings(q, 1);
      hand(p, L, mix(0.4 + claw * 0.08, 0.1, scream), mix(1.36 + claw * 0.18, 1.42, scream) - p.drop, mix(0.42, 0.3,
        scream), 0.45);
      const jitter = Math.sin(q.beat * 25) * 0.03;
      Object.assign(p, { lean: mix(0.22, -0.3, scream), nod: mix(0.08 + hit(q) * 0.2, -0.36, scream), tilt: jitter
        + swings(q, 4) * 0.16 });
      wired(p);
    },
    work(p, t) {
      // Collects voices. Holds the microphone out, plays it back, and does not say what it is for.
      idle(p, t);
      const u = round(t, 11);
      const [ask, hear] = [FIRST(u), LATER(u)];
      between(p, R, ask, [-0.2, 1.12, 0.3], [-0.16, 1.44, 0.66], 0.2);
      tool(p, 'rites-spine-mic', R, mix(0.3, 1.05, ask));
      const { x, y, z } = p.hands[R];
      if (hear > 0.05) {
        hand(p, L, mix(0.24, 0.19, hear), mix(1.02, 1.34, hear), mix(0.3, 0.12, hear), 0.5);
        const [x0, y0, z0] = RECORDER_HIP;
        tool(p, 'rites-recorder', BODY, 0, mix(0.61, 1.35, hear), 0, mix(x0, 0.27, hear),
          mix(y0, 1.44, hear), mix(z0, 0.07, hear)).size = 0.82;
        along(p, 'rites-cord', x, y - 0.08, z, mix(0.26, 0.22, hear), mix(0.98, 1.36, hear), 0.14);
      } else {
        hand(p, L, 0.27, 0.99, 0.2, 0.3);
        wired(p);
      }
      Object.assign(p, { lean: 0.16 * ask, tilt: 0.18 * ask + 0.2 * hear + Math.sin(t * 19) * 0.015, nod: 0.12 * hear,
        look: sway(t, 7) * 0.3 * (1 - hear) });
    },
    walk(p, t, beat) {
      hand(p, R, -0.26, 1.02 + Math.sin(beat) * 0.05, 0.22, 0.2);
      tool(p, 'rites-spine-mic', R, 0.5);
      hand(p, L, 0.27, 0.99, 0.19, 0.3);
      wired(p);
      Object.assign(p, { sway: Math.cos(beat) * 0.07, tilt: sway(t, 2.6) * 0.14, nod: 0.1 });
    },
  },
  // Is there anybody there? There is now.
  'mu-rites-seance': {
    stage(p, q) {
      const [call, drop] = [during(q, 2, 8), during(q, 13, 16)];
      const down = hit(q);
      brace(p, 0.04 + down * 0.04, 0.07, 0.04);
      tool(p, 'rites-decks', BODY, 0, 0, 0, 0, 0, 0.52);
      const scratch = swings(q, 0.5) * (q.beat % 4 > 2 ? 1 : 0.2);
      const bodySway = swings(q, 8) * 0.06;
      const a = q.beat * 0.785;
      for (const [i, k] of [[L, 1], [R, -1]]) {
        const mixControl = i === R ? during(q, 8, 12) : 0;
        // Track the record surface as wrist pitch changes, then cross to the mixer fader.
        const slide = (i === L ? scratch : -scratch) * 0.069;
        const palmHeight = i === L
          ? 1.102 - slide * 0.18 - slide * slide * 4.65 - p.drop * 0.189 + bodySway * 0.024
          : 1.098 - slide * 0.016 - p.drop * 0.09 - bodySway * 0.051;
        const deck = [mix(k * 0.41 + (i === L ? scratch * 0.052 : 0), -0.145, mixControl),
          mix(palmHeight, 1.059, mixControl), mix(0.442 + slide, 0.412, mixControl)];
        // Round and round over the records, without touching them.
        const over = [k * (0.36 + Math.cos(a) * 0.1), 1.3 + Math.sin(a * 2 + i) * 0.05, 0.5 + Math.sin(a) * 0.08];
        const at = deck.map((v, n) => mix(mix(v, over[n], call), [k * 0.5, 1.8 + down * 0.08, 0.16][n], drop));
        hand(p, i, at[0], at[1], at[2], 0.4);
      }
      Object.assign(p, { nod: mix(mix(0.3 + down * 0.12, 0.42, call), -0.22, drop), tilt: swings(q, 8) * 0.14 * call,
        lean: 0.12 - 0.16 * drop, sway: bodySway });
    },
    work(p, t) {
      // Goes along the wall with a lamp, asking it things.
      idle(p, t);
      const u = round(t, 14);
      const [ask, wait] = [FIRST(u), LATER(u)];
      stays(p, 'rites-case', 0.52, 0.1).y = 0.52;
      hand(p, R, -0.42 + sway(t, 4) * 0.06, mix(1.3, 1.6, ask), 0.34, 0.3);
      tool(p, 'rites-lantern', R, sway(t, 1.7) * 0.12, t * 0.3, sway(t, 2.3) * 0.14);
      hand(p, L, mix(0.3, 0.16, wait), mix(1.12, 1.6, wait) + sway(t, 3) * 0.04, mix(0.44, 0.12, wait), 0.45);
      Object.assign(p, { look: -0.3 + sway(t, 9) * 0.3, tilt: -0.26 * wait, lean: 0.1 + 0.08 * wait, nod: -0.1 * ask });
    },
    walk(p, t, beat) {
      hand(p, R, -0.36, 1.3, 0.34, 0.3);
      tool(p, 'rites-lantern', R, Math.sin(beat) * 0.2, 0, Math.cos(beat) * 0.12);
      hand(p, L, 0.31, 0.88, 0.04);
      tool(p, 'rites-case', L, Math.sin(beat) * 0.08, Math.PI / 2);
      Object.assign(p, { nod: 0.14, look: sway(t, 6) * 0.35, sway: Math.cos(beat) * 0.03 });
    },
  },
};
