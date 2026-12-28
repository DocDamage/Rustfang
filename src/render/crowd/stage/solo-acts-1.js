// Mile Marker, Cherry Toll and Fog Index, who each need the whole stage.
import { BODY, L, R, along, hand, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { FIRST, LATER, TAP, between, folded } from '../jobs/common.js';
import { busk, during, groove, hit, salutes, sings, stays, swings } from './common.js';
import { dance } from './phrases.js';

export const SOLO_ACTS_1 = {
  // Makes the beat, lets it run, and tells you which exit it is about.
  'mu-mile-marker': {
    stage(p, q) {
      groove(p, q, 1, 0.45);
      // Eight on the pads at the start of every sixteen, and the rest out front.
      const make = 1 - during(q, 4, 15.6);
      p.aside *= 1 - make;
      if (Math.abs(p.turn) > 1) p.turn *= 0.3;
      p.turn += 0.3 * make;
      stays(p, 'mile-rig', 0.5, 0.4);
      sings(p, 'mile-mic', { tilt: -0.35 });
      const [chop, jab] = [swings(q, 2), hit(q)];
      const tap = hit(q, 0.5);
      hand(p, L, mix(0.34 + chop * 0.14, 0.5 + swings(q, 1.5) * 0.06, make), mix(1.26 + jab * 0.14,
        1.06 + (1 - tap) * 0.07,
        make), mix(0.46, 0.44, make), 0.35);
      Object.assign(p, { nod: 0.1 + jab * 0.14, look: mix(p.look, 0.4, make) });
      p.drop += jab * 0.03;
      if (make < 0.3) salutes(p, q);
    },
    work(p, t) {
      // On one arm, like a tray, with the other hand for the drums.
      idle(p, t);
      const beat = (t * 88) / 60;
      const [kick, hat] = [Math.max(0, Math.cos(beat * Math.PI * 2)) ** 3, Math.max(0,
        Math.cos(beat * Math.PI * 4)) ** 3];
      const far = LATER(round(t, 11));
      hand(p, L, 0.12, 1.1, 0.34, 0.1);
      tool(p, 'mile-sampler', BODY, 0.2, 0, 0, 0.02, 1.13, 0.4);
      hand(p, R, -0.1 + Math.floor(beat % 4) * 0.045, 1.21 + (1 - hat) * 0.07, 0.42, 0.35);
      p.drop = 0.03 + kick * 0.03;
      Object.assign(p, { nod: mix(0.34, 0.04, far) + kick * 0.12, look: mix(0, sway(t, 5) * 0.5, far), sway: sway(beat,
        4)
        * 0.05 });
    },
    walk(p, t, beat) {
      hand(p, L, 0.28, 0.98, 0.1);
      tool(p, 'mile-record', L, 0, 1.45, 0.1, 0.03, 0.08);
      Object.assign(p, { nod: 0.1 + Math.sin(beat * 2) * 0.07, sway: Math.cos(beat) * 0.07 });
    },
  },
  // You had sixty seconds. You used nine of them.
  'mu-cherry-toll': {
    stage(p, q) {
      const { reach, up, arc } = dance(p, q);
      const [point, clock] = [hit(q, 2), during(q, 12, 16)];
      p.lean += 0.12;
      sings(p, 'cherry-mic', { tilt: -0.3 });
      if (clock > 0.02) {
        hand(p, L, 0.26, mix(1.3, 1.68, clock), 0.36, 0.3);
        tool(p, 'cherry-watch', L, 0, 0, swings(q, 1) * 0.35).size = 1.25;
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
  // Every word goes through the box, and comes out larger.
  'mu-fog-index': {
    stage(p, q) {
      groove(p, q, -1, 0.5);
      if (Math.abs(p.turn) > 1) p.turn *= 0.25;
      const [warp, burst] = [during(q, 8, 13), during(q, 13.5, 16)];
      p.aside *= 0.4;
      const { x, z } = stays(p, 'fog-rig', 0.48, 0.42);
      sings(p, 'fog-mic', { tilt: -0.2, away: 0 });
      const { x: hx, y: hy, z: hz } = p.hands[R];
      along(p, 'fog-cord', hx, hy - 0.08, hz + 0.02, x - 0.1, 1.0, z);
      hand(p, L, mix(0.42, 0.46, warp), mix(mix(1.3 + hit(q) * 0.12, 1.1, warp), 1.86, burst), mix(0.36, 0.48, warp),
        0.4);
      const jerk = Math.tanh(4 * swings(q, 1)) * 0.06;
      Object.assign(p, { nod: 0.22 + hit(q) * 0.12 - burst * 0.4, lean: mix(0.24, -0.14, burst), tilt: jerk * 1.6,
        twist: p.twist + jerk });
    },
    work(p, t) {
      // Records the street, turns it down a fifth, and plays it back to it.
      const q = busk(t, 74, ['tick', 'tick', 'tick', 'tick']);
      const u = round(t, 12);
      const [listen, speak] = [FIRST(u), LATER(u)];
      brace(p, 0.04, 0.06, 0.05);
      tool(p, 'fog-vocoder', BODY, 0.35, 0, 0, 0.16, 1.02, 0.34);
      hand(p, L, 0.14 + swings(q, 4) * 0.05, 1.13, 0.4, 0.3);
      between(p, R, speak, [-0.42, 1.44, 0.4], [-0.06, 1.35, 0.24], 0.1);
      if (listen < 0.05 && speak < 0.05) hand(p, R, -0.2, 1.16, 0.36, 0.3);
      tool(p, 'fog-mic', R, mix(1.2, -0.3, speak));
      const { x, y, z } = p.hands[R];
      along(p, 'fog-cord', x, y - 0.07, z, 0.04, 1.05, 0.38);
      Object.assign(p, { nod: mix(0.3, 0.12, listen), tilt: -0.2 * listen + swings(q, 1) * 0.05 * speak,
        look: -0.4 * listen,
        lean: 0.1 * speak });
    },
    walk(p) {
      folded(p);
      hand(p, L, 0.22, 0.98, 0.2);
      tool(p, 'fog-vocoder', BODY, 0, 0, 1.5, 0.36, 0.98, 0.06).size = 0.8;
      hand(p, R, -0.26, 0.94, 0.12);
      tool(p, 'fog-mic', R, 2.6);
      p.nod = 0.16;
    },
  },
};