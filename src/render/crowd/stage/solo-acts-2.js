// Indigo Quill, Gravel Jack and Mothbyte: a book, an engine and a fault.
import { BODY, L, R, hand, step, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { FIRST, LATER, TAU, between } from '../jobs/common.js';
import { busk, during, glides, groove, hit, salutes, sings, stays, swings } from './common.js';
import { dance } from './phrases.js';
import { MOTH_RIG_MARK, padStroke } from './moth-pad.js';

function mothPad(p,q,playing) {
  const pad = tool(p,'moth-pad',BODY);
  pad.size = .78;
  if (playing) pad.pick = padStroke(q);
}

export const SOLO_ACTS_2 = {
  // Reads the first eight bars, and has the other eight by heart.
  'mu-indigo-quill': {
    stage(p, q) {
      const { reach, up, arc } = dance(p, q);
      for (const key of ['lean', 'twist', 'sway', 'aside']) p[key] *= 0.5;
      p.turn *= 0.32;
      p.drop *= 0.38;
      p.aside *= 0.3;
      glides(p);
      const [read, flourish] = [during(q, 0, 8.1), during(q, 11.75, 16)];
      stays(p, 'quill-stand', -0.073, 0.282);
      if (read > 0.4) {
        hand(p, L, 0.20, 1.21 - p.drop, 0.35, 0.17, -0.65);
        tool(p, 'quill-book', L, 0.56, -0.24, -0.08, 0.007, 0.028, 0.047).size = 0.9;
      } else {
        const cue = swings(q, 4);
        hand(p, L, mix(reach*0.81, 0.45, flourish), mix(up + arc*0.64, 1.43 + cue*0.09, flourish)
          - p.drop, 0.27 + cue*0.06, 0.32);
      }
      // Writes the last word of every line in the air, and signs it.
      const a = q.beat * Math.PI;
      hand(p, R, mix(-0.32, -0.36 + Math.cos(a) * 0.12, flourish), mix(1.3 + hit(q, 2, 1) * 0.12,
        1.57 + Math.sin(a * 2) * 0.08, flourish) - p.drop, mix(0.38, 0.36, flourish), 0.31);
      tool(p, 'quill-pen', R, -0.58 + flourish*Math.sin(a)*0.45, 0, 0.22 + flourish*0.35).size = 1.15;
      Object.assign(p, { nod: mix(-0.02, 0.18, read) + hit(q, 2, 1) * 0.09,
        look: -0.12*read + swings(q, 8)*0.11*(1-read), tilt: swings(q, 4) * 0.075 });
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
      box.size = 1;
      if (boot > 0.02) {
        // Raise the tread clear of the cabinet edge before moving it forward.
        const forward = Math.min(1, Math.max(0, (boot - 0.48) / 0.43));
        const lift = Math.min(1, boot / 0.53);
        step(p, L, 0.18 * forward, 0.503 * lift + 0.08 * Math.sin(forward * Math.PI) - p.rise,
          0.54 * forward);
        step(p, R, -0.04 * boot, -p.rise, -0.05 * boot);
        p.ankleL = 0;
        p.ankleR = 0;
        p.lean += 0.14 * boot;
      }
      p.drop += kick * 0.05;
      hand(p, R, mix(-0.052, -0.33, laugh), 1.43 - p.drop - 0.09 * laugh,
        mix(0.195 + 0.5 * p.lean, 0.36, laugh), 0.04);
      tool(p, 'jack-mic', R, mix(-0.48, -0.14, laugh), 0, 0.20 * laugh);
      const roll = swings(q, 4);
      hand(p, L, mix(0.44 + roll * 0.12, 0.34, boot), mix(1.3 + kick * 0.14, 1.12 + kick * 0.14, boot) - p.drop,
        mix(0.4, 0.6,
        boot), 0.4);
      Object.assign(p, { nod: 0.1 + kick * 0.14 - laugh * 0.4, sway: roll * 0.07 });
      p.lean -= laugh * 0.2;
      salutes(p, q);
    },
    work(p, t) {
      // Turns it up until the shop windows join in, and laughs at them.
      const q = busk(t, 70, ['sway', 'sway', 'sway', 'sway']);
      const laugh = during(q, 11, 15);
      const kick = hit(q, 2);
      const cabinet = tool(p, 'jack-box', BODY, 0, -0.25, 0, 0.5, 0, 0.36);
      cabinet.size = 0.94 + kick * 0.03;
      brace(p, 0.04 + kick * 0.05, 0.05, 0.04);
      step(p, L, 0.18, .503 * cabinet.size, 0.3);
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
      stays(p, 'moth-rig', ...MOTH_RIG_MARK);
      const tap = 1 - hit(q, 0.5);
      if (glitch > 0.5) {
        // Both hands on the forearm: eight pads, and none of them does what it did a minute ago.
        hand(p, L, 0.02, 1.2 - p.drop, 0.42, 0.5);
        mothPad(p,q,true);
        hand(p, R, 0.06 + (n % 2) * 0.04, 1.28 + tap * 0.08 - p.drop, 0.36, 0.5);
        for (let i = 0; i < 3; i++) {
          const f = ((q.beat / 4 + i / 3) % 1);
          tool(p, 'moth-moth', BODY, 0.5 + swings(q, 0.5) * 0.5, i * 2, 0, 0.3 * Math.sin(i * 2.6 + f * 4),
            1.3 + f * 0.9, 0.4
            + 0.12 * Math.cos(i * 1.9)).size = 1.7 * Math.sin(f * Math.PI);
        }
      } else {
        hand(p, R, -.074, 1.355 - p.drop - .1*p.lean, .201 + .29*p.lean, .14, -.36);
        tool(p,'moth-mic',R,-.4);
        hand(p, L, reach, up + arc - p.drop * 0.5, ahead, 0.45);
        mothPad(p,q,false);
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
      mothPad(p,q,make>.55);
      hand(p, R, mix(-reach, 0.08, make), mix(up - arc, 1.3 + (1 - hit(q)) * 0.07, make) - p.drop, mix(0.26, 0.36,
        make), 0.5);
      Object.assign(p, { nod: mix(0.06, 0.36, make) + hit(q) * 0.1, tilt: mix(p.tilt, 0.1, make) });
    },
    walk(p, t, beat) {
      hand(p, L, 0.06, 1.2, 0.4, 0.4);
      mothPad(p,busk(t,128,['tick','cross','tick','snap']),true);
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
