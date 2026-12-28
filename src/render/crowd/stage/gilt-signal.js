// Gilt Signal: a singer with all the time in the world, an MC with none, and somebody to hold it together.
import { BODY, L, R, hand, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { FIRST, LATER, akimbo, between } from '../jobs/common.js';
import { busk, during, groove, hit, salutes, sings, swings } from './common.js';
import { dance } from './phrases.js';

export const GILT_SIGNAL = {
  // The long note at the end of every other line, with the microphone at arm's length and still too loud.
  'mu-gilt-vesper': {
    stage(p, q) {
      const { reach, up, arc, ahead } = dance(p, q);
      const long = during(q, 11, 15.5);
      p.nod -= 0.26 * long;
      p.lean -= 0.1 * long;
      sings(p, 'gilt-mic', { away: long * 0.75 });
      hand(p, L, mix(reach, 0.4, long), mix(up + arc, 1.76, long) - p.drop * 0.5, ahead, 0.45);
      salutes(p, q);
    },
    work(p, t) {
      const q = busk(t, 84, ['sway', 'sway', 'sway', 'sway']);
      const long = during(q, 10, 15);
      groove(p, q, 1, 0.7);
      p.nod = mix(0.05, -0.24, long);
      sings(p, 'gilt-mic', { away: long * 0.6 });
      // Snaps her own two and four until the note, and then draws it out in the air.
      const snap = hit(q, 2, 1);
      hand(p, L, mix(0.34, 0.46, long), mix(1.22 + snap * 0.12, 1.5 + swings(q, 2, -0.1, 0.1), long), 0.3, 0.3);
    },
    walk(p, t, beat) {
      hand(p, R, -0.24, 1.0, 0.18);
      tool(p, 'gilt-mic', R, 0.9);
      akimbo(p, L);
      Object.assign(p, { sway: Math.cos(beat) * 0.09, twist: Math.sin(beat) * 0.1, nod: -0.05 });
    },
  },
  // Every line gets a hand to go with it, and the last word goes to the people in the back.
  'mu-gilt-knox': {
    stage(p, q) {
      groove(p, q, -1, 0.5);
      const [jab, out] = [hit(q, 1), during(q, 12, 16)];
      p.drop += 0.05 + jab * 0.05;
      p.nod = 0.06 + jab * 0.16;
      sings(p, 'gilt-knox-mic', { away: out, tilt: -0.2 });
      const chop = swings(q, 2);
      hand(p, L, mix(0.3 + chop * 0.12, 0.42, out), mix(1.24 + jab * 0.16, 1.78 + jab * 0.1, out) - p.drop,
        mix(0.5, 0.16, out), 0.4);
      p.twist += chop * 0.12;
      salutes(p, q);
    },
    work(p, t) {
      // All mouth: a beat with both hands round the microphone, and then a verse over the memory of it.
      const u = round(t, 12);
      const [box, rap] = [FIRST(u), LATER(u)];
      const kick = Math.max(0, Math.sin(t * 9.4)) ** 2;
      brace(p, 0.05 + kick * 0.04 * box, 0.1, 0.05);
      Object.assign(p, { nod: 0.12 + kick * 0.16, look: sway(t, 3.1) * 0.3 * rap, twist: sway(t, 1.3) * 0.12 * rap });
      sings(p, 'gilt-knox-mic', { tilt: -0.25 });
      between(p, L, box, [0.34 + sway(t, 0.66) * 0.1, 1.28 + sway(t, 1.32) * 0.14, 0.46], [0.04, 1.4 - p.drop, 0.27],
        0.5);
    },
    walk(p, t, beat) {
      hand(p, R, -0.34, 1.02 + Math.sin(beat) * 0.05, 0.16, 0.3);
      tool(p, 'gilt-knox-mic', R, 1.1);
      Object.assign(p, { out: 0.24, elbowL: 0.6, sway: Math.cos(beat) * 0.08, nod: 0.08 + Math.sin(beat * 2) * 0.07 });
    },
  },
  // One ear on this record and one on the next.
  'mu-gilt-relay': {
    stage(p, q) {
      const [cue, drop] = [during(q, 4, 7.5), during(q, 13, 16)];
      const down = hit(q);
      brace(p, 0.03 + down * 0.04, 0.05, 0.04);
      tool(p, 'gilt-decks', BODY, 0, 0, 0, 0, 0, 0.6);
      const scratch = swings(q, 0.5) * (q.beat % 8 > 4 ? 1 : 0.25);
      hand(p, L, 0.4 + scratch * 0.05, 1.09, 0.52 + scratch * 0.08, 0.3);
      hand(p, R, mix(-0.4, -0.12, cue), mix(1.09, 1.6, cue), mix(0.54, 0.05, cue), 0.35);
      if (cue < 0.05) between(p, R, drop, [-0.05, 1.08, 0.5], [-0.3, 1.94 + down * 0.08, 0.14], 0.4);
      Object.assign(p, { nod: 0.24 + down * 0.12 - 0.3 * drop, tilt: -0.28 * cue, twist: swings(q, 4) * 0.12,
        lean: 0.08 });
      salutes(p, q);
    },
    work(p, t) {
      // Through the crate, a sleeve at a time, until there is one worth holding up to the light.
      idle(p, t);
      const u = round(t, 9);
      const [flick, found] = [FIRST(u), LATER(u)];
      const f = Math.sin(t * 8) * 0.03 * flick;
      tool(p, 'gilt-crate', BODY, 0, 0, 0, 0, 0, 0.52);
      hand(p, L, 0.12, 1.02 + f, 0.46 + f, 0.2);
      between(p, R, found, [-0.1, 1.02 - f, 0.5 - f], [-0.12, 1.6, 0.4], 0.2);
      if (found > 0.1) tool(p, 'gilt-record', R, 1.35, 0, 0.2 * Math.sin(t * 2), 0, 0.08, 0.02);
      Object.assign(p, { lean: 0.26 * (1 - found), nod: mix(0.36, 0, found), look: sway(t, 6) * 0.1 });
    },
    walk(p, t) {
      hand(p, L, 0.29, 0.98, 0.08);
      tool(p, 'gilt-record', L, 0, 0, 1.5, 0.02, 0.06);
      hand(p, R, -0.13, 1.56, 0.05, 0.5);
      Object.assign(p, { nod: 0.1 + sway(t, 0.5) * 0.1, tilt: -0.16 });
    },
  },
};