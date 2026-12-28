// Indigo Quill, Gravel Jack and Mothbyte: a book, an engine and a fault.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { FIRST, LATER, TAU, between } from '../jobs/common.js';
import { busk, during, glides, groove, hit, salutes, sings, stand, stays, swings } from './common.js';
import { dance } from './phrases.js';

/** On the left forearm, wherever that is just now. */
function wears(p, name) {
  const from = [0.2, 1.42 - p.drop, 0];
  const { x, y, z } = p.hands[L];
  let to = [x - from[0], y - from[1], z];
  const far = Math.hypot(...to);
  const long = Math.min(0.5, far);
  to = to.map((v) => (v * long) / far);
  const bend = Math.sqrt(0.0676 - (long * long) / 4 + 0.0001);
  const elbow = [0.5, -0.85, -0.15].map((v, i) => from[i] + to[i] / 2 + v * bend * 0.6);
  const wrist = to.map((v, i) => from[i] + v);
  const [dx, dy, dz] = wrist.map((v, i) => v - elbow[i]);
  const up = dy > dz * 0.4 || Math.abs(dx) > dz * 0.4;
  const at = wrist.map((v, i) => mix(v, elbow[i], 0.62));
  const end = up ? wrist : elbow;
  // On the outside of the arm: in front of one that is up, and on top of one that is level.
  along(p, name, at[0], at[1] + (up ? 0 : 0.045), at[2] + 0.045, end[0], end[1] + (up ? 0 : 0.045),
    end[2] + 0.045).size = 0.8;
}

export const SOLO_ACTS_2 = {
  // Reads the first eight bars, and has the other eight by heart.
  'mu-indigo-quill': {
    stage(p, q) {
      const { reach, up, arc } = dance(p, q);
      for (const key of ['lean', 'twist', 'sway', 'aside']) p[key] *= 0.5;
      if (Math.abs(p.turn) > 1) p.turn *= 0.3;
      p.aside *= 0.3;
      glides(p);
      const [read, flourish] = [during(q, 0.2, 7.5), during(q, 12, 16)];
      stand(p, 'quill-stand', 0.46);
      if (read > 0.4) {
        hand(p, L, 0.24, 1.16 - p.drop, 0.38, 0.2);
        tool(p, 'quill-book', L, 0.5, -0.3, 0, 0, 0.03, 0.03);
      } else {
        hand(p, L, mix(reach, 0.5, flourish), mix(up + arc, 1.5, flourish) - p.drop, 0.3, 0.45);
      }
      // Writes the last word of every line in the air, and signs it.
      const a = q.beat * Math.PI;
      hand(p, R, mix(-0.32, -0.36 + Math.cos(a) * 0.12, flourish), mix(1.3 + hit(q, 2, 1) * 0.12,
        1.66 + Math.sin(a * 2)
        * 0.08, flourish) - p.drop, mix(0.44, 0.42, flourish), 0.35);
      tool(p, 'quill-pen', R, -0.7, 0, 0.3).size = 1.5;
      Object.assign(p, { nod: mix(-0.03, 0.2, read) + hit(q, 2, 1) * 0.08, tilt: swings(q, 4) * 0.08 });
      salutes(p, q);
    },
    work(p, t) {
      // Three words, one of them crossed out. Then a look at whoever is passing, and it all comes at once.
      idle(p, t);
      const u = round(t, 12);
      const [write, say] = [FIRST(u), LATER(u)];
      hand(p, L, 0.13, 1.14, 0.34, 0.2);
      tool(p, 'quill-book', L, 0.45, -0.15, 0, 0, 0.03, 0.04);
      const scribble = Math.sin(t * 11) * 0.02 * write;
      between(p, R, say, [mix(-0.12, 0.02, write) + scribble + (round(t, 1.6) - 0.5) * 0.09 * write, mix(1.44, 1.26,
        write),
        mix(0.24, 0.42, write)], [-0.38 + sway(t, 0.9) * 0.08, 1.42 + sway(t, 0.45) * 0.08, 0.42], 0.35);
      tool(p, 'quill-pen', R, -0.5, 0, 0.35).size = 1.3;
      Object.assign(p, { nod: mix(0.02, 0.4, write) - 0.08 * say, look: sway(t, 8) * 0.4 * (1 - write), tilt: 0.14
        * (1 - write - say), sway: sway(t, 1.8) * 0.05 * say });
    },
    walk(p, t, beat) {
      hand(p, L, 0.24, 1.06, 0.14, 0.2);
      tool(p, 'quill-tome', L, 0, 1.3, 0.12, 0.0, 0.04, 0);
      const snap = Math.max(0, Math.sin(beat)) ** 4;
      hand(p, R, -0.36, 1.12 + snap * 0.07, 0.24, 0.3);
      tool(p, 'quill-pen', R, -0.5, 0, 0.4).size = 1.3;
      Object.assign(p, { sway: Math.cos(beat) * 0.09, twist: Math.sin(beat) * 0.09, nod: 0.03 + snap * 0.06,
        tilt: sway(t,
        3.4) * 0.08 });
    },
  },
  // One boot on the box. The other three hundred people are standing in the bass.
  'mu-gravel-jack': {
    stage(p, q) {
      const boot = during(q, 5, 13);
      groove(p, q, 1, 0.45 * (1 - boot) + 0.1);
      if (Math.abs(p.turn) > 1) p.turn *= 0.2;
      p.aside *= (1 - boot) * 0.4;
      p.turn *= 1 - boot;
      const [kick, laugh] = [hit(q), during(q, 14, 16)];
      const box = stays(p, 'jack-box', 0.42, 0.62);
      box.size = 1 + hit(q, 2) * 0.025;
      if (boot > 0.02) {
        step(p, L, mix(0, 0.2, boot), 0.43 * boot, mix(0, 0.5, boot));
        p.lean += 0.14 * boot;
      }
      sings(p, 'jack-mic', { tilt: -0.3, away: laugh * 0.8 });
      const roll = swings(q, 4);
      hand(p, L, mix(0.44 + roll * 0.12, 0.34, boot), mix(1.3 + kick * 0.14, 1.12 + kick * 0.14, boot) - p.drop,
        mix(0.4, 0.6,
        boot), 0.4);
      p.drop += kick * 0.05;
      Object.assign(p, { nod: 0.1 + kick * 0.14 - laugh * 0.4, sway: roll * 0.07 });
      p.lean -= laugh * 0.2;
      salutes(p, q);
    },
    work(p, t) {
      // Turns it up until the shop windows join in, and laughs at them.
      const q = busk(t, 70, ['sway', 'sway', 'sway', 'sway']);
      const laugh = during(q, 11, 15);
      const kick = hit(q, 2);
      tool(p, 'jack-box', BODY, 0, -0.25, 0, 0.5, 0, 0.36).size = 0.94 + kick * 0.03;
      brace(p, 0.04 + kick * 0.05, 0.05, 0.04);
      step(p, L, 0.18, 0.4, 0.3);
      sings(p, 'jack-mic', { tilt: -0.3, away: laugh * 0.7 });
      hand(p, L, mix(0.36, 0.26, laugh), mix(1.0, 1.04, laugh) + hit(q) * 0.05, mix(0.4, 0.26, laugh), 0.4);
      const shake = Math.sin(t * 17) * 0.03 * laugh;
      Object.assign(p, { nod: 0.1 + kick * 0.18 - laugh * 0.44 + shake, lean: 0.1 - laugh * 0.26 + shake,
        look: swings(q, 16)
        * 0.35 * (1 - laugh) });
    },
    walk(p, t, beat) {
      const thump = Math.max(0, Math.sin(beat * 2)) ** 3;
      tool(p, 'jack-boom', BODY, 0, 1.45, 0.06, 0.32, 1.6, 0.02).size = 0.56 + thump * 0.012;
      hand(p, L, 0.36, 1.52, 0.2, 0.7);
      hand(p, R, -0.33, 0.96, 0.1 + Math.sin(beat) * 0.14, 0.2);
      tool(p, 'jack-mic', R, 1.8);
      Object.assign(p, { sway: Math.cos(beat) * 0.1, nod: 0.06 + thump * 0.08, tilt: -0.1, drop: 0.02 });
    },
  },
  // Some of the frames are missing. Those are the good ones.
  'mu-mothbyte': {
    stage(p, q) {
      const glitch = during(q, 8, 14);
      // Every half beat all at once, and a step back in time on the threes.
      const n = Math.floor(q.beat * 2) / 2;
      const held = { ...q, beat: glitch > 0.5 ? (n % 4 === 3 ? n - 1 : n) : q.beat };
      const { reach, up, arc, ahead } = dance(p, held);
      if (Math.abs(p.turn) > 1) p.turn *= 0.5;
      p.aside *= 0.3;
      const jerk = glitch > 0.5 ? Math.sign(Math.sin(n * 7.3)) : 0;
      stays(p, 'moth-rig', -0.56, 0.42);
      const tap = 1 - hit(q, 0.5);
      if (glitch > 0.5) {
        // Both hands on the forearm: eight pads, and none of them does what it did a minute ago.
        hand(p, L, 0.02, 1.2 - p.drop, 0.42, 0.5);
        wears(p, 'moth-pad');
        hand(p, R, 0.06 + (n % 2) * 0.04, 1.28 + tap * 0.08 - p.drop, 0.36, 0.5);
        for (let i = 0; i < 3; i++) {
          const f = ((q.beat / 4 + i / 3) % 1);
          tool(p, 'moth-moth', BODY, 0.5 + swings(q, 0.5) * 0.5, i * 2, 0, 0.3 * Math.sin(i * 2.6 + f * 4),
            1.3 + f * 0.9, 0.4
            + 0.12 * Math.cos(i * 1.9)).size = 1.7 * Math.sin(f * Math.PI);
        }
      } else {
        sings(p, 'moth-mic', { tilt: -0.4 });
        hand(p, L, reach, up + arc - p.drop * 0.5, ahead, 0.45);
        wears(p, 'moth-pad');
      }
      Object.assign(p, { tilt: p.tilt + jerk * 0.2, nod: 0.08 + hit(q) * 0.14, twist: p.twist + jerk * 0.12 });
      if (glitch < 0.3) salutes(p, q);
    },
    work(p, t) {
      // Four taps, and then dances to them until something in there goes wrong in a way worth keeping.
      const q = busk(t, 128, ['tick', 'cross', 'tick', 'snap']);
      const make = 1 - during(q, 5, 15.8);
      const n = Math.floor(q.beat * 2) / 2;
      const { reach, up, arc } = dance(p, { ...q, beat: n });
      p.aside *= 0.3;
      p.turn *= 0.4;
      hand(p, L, mix(reach, 0.04, make), mix(up + arc, 1.2, make) - p.drop, mix(0.26, 0.42, make), 0.5);
      wears(p, 'moth-pad');
      hand(p, R, mix(-reach, 0.08, make), mix(up - arc, 1.3 + (1 - hit(q)) * 0.07, make) - p.drop, mix(0.26, 0.36,
        make), 0.5);
      Object.assign(p, { nod: mix(0.06, 0.36, make) + hit(q) * 0.1, tilt: mix(p.tilt, 0.1, make) });
    },
    walk(p, t, beat) {
      hand(p, L, 0.06, 1.2, 0.4, 0.4);
      wears(p, 'moth-pad');
      const tap = Math.max(0, Math.sin(t * 9)) ** 2;
      hand(p, R, 0.08 + sway(t, 1.3) * 0.03, 1.27 + (1 - tap) * 0.06, 0.36, 0.5);
      const a = (t * 0.42) * TAU;
      tool(p, 'moth-moth', BODY, 0.4 + Math.sin(t * 20) * 0.6, a, 0, Math.cos(a) * 0.34,
        1.86 + Math.sin(t * 2.3) * 0.1, Math.sin(a)
        * 0.34).size = 0.7;
      Object.assign(p, { nod: 0.24, sway: Math.cos(beat) * 0.07, rise: Math.abs(Math.sin(beat)) * 0.02 });
    },
  },
};
