// The stage, the bar, the salon and the kitchen that stays open late.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, mix, round, sway, track } from '../moves.js';
import { FIRST, LATER, TAU, akimbo, between, folded, strike } from './common.js';

const HIGH = track(0, 0, 0.24, 0, 0.3, 1, 0.36, 0, 0.42, 1, 0.48, 0, 1, 0);
const AROUND = track(0, 0, 0.56, 0, 0.7, 1, 1, 1);
const MILL = track(0, 0, 0.6, 0, 0.95, 1, 1, 1);
const FLIP = track(0, 0, 0.3, -0.1, 0.42, 0.25, 0.5, 0, 1, 0);
const VOGUE = [[0.12, 1.82, 0.12, -0.3, 1.5, 0.22, 0.2, 0.08, 0.5, 0.1], [0.42, 1.36, 0.2, -0.16, 1.8, 0.1, -0.25,
  -0.08,
  -0.4, -0.1], [0.14, 1.52, 0.27, -0.14, 1.62, 0.27, 0, 0.05, 0, 0.15], [0.62, 1.5, 0.12, -0.62, 1.42, 0.12, 0.15, -0.1,
  0.8, 0], [0.24, 1.0, 0.1, -0.1, 1.9, 0.08, -0.3, 0.12, -0.2, -0.16]];
const POSES = [[0.24, 1.0, 0.08, -0.27, 0.88, 0.05, 0.3, 0.09, -0.45, 0.05], [0.24, 1.0, 0.08, -0.24, 1.0, 0.08, -0.35,
  -0.09, 0.5, -0.05], [0.28, 0.88, 0.05, -0.1, 1.72, 0.1, 0.2, 0.1, 0.2, 0.12], [0.1, 1.3, 0.22, -0.24, 1.0, 0.08, 0,
  -0.08, -0.6, -0.08]];
const NECK = [0.42, 1.3, 0.3];

function slung(p) {
  along(p, 'guitar', -0.13, 1.0, 0.27, 0.62, 1.4, 0.31);
  hand(p, L, ...NECK, 0.3);
}

function platter(p, t) {
  const a = t * 1.1;
  hand(p, L, 0.3, 1.55, 0.18, 0.2);
  tool(p, 'salver', L, 0, a * 0.1, 0, 0, 0.05);
}

export const NIGHTLIFE = {
  // Five, six, seven, eight.
  'Stage Dancer': {
    work(p, t) {
      const u = round(t, 9);
      const [k, turn, hip] = [HIGH(u), AROUND(u), sway(t, 0.92)];
      Object.assign(p, { sway: hip * 0.1, twist: hip * 0.16, drop: 0.03 + sway(t, 0.46, 0, 0.03), turn: turn * TAU,
        look: hip * 0.2, lean: -0.1 * k });
      step(p, L, 0.02, 0, 0.04);
      step(p, R, 0.04 * k, 1.05 * k, 0.62 * k);
      const [open, up] = [sway(t, 3.7, 0.24, 0.5), sway(t, 1.84, 1.45, 1.72)];
      hand(p, L, open, up, 0.16, 0.4);
      hand(p, R, -open, 3.17 - up, 0.16, 0.4);
      tool(p, 'plume', L, 0.1, 0, -0.5 - open);
      tool(p, 'plume', R, 0.1, 0, 0.5 + open);
    },
    walk(p, t, beat) {
      akimbo(p, R);
      hand(p, L, 0.42, 1.2 + sway(t, 1.3) * 0.05, 0.16);
      p.sway = Math.cos(beat) * 0.07;
    },
  },
  // Shaken until the shaker frosts over.
  'Bartender': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [shake, pour] = [FIRST(u), LATER(u)];
      const rattle = Math.sin(t * 21) * 0.05 * shake;
      hand(p, R, mix(-0.12, -0.17, shake), mix(mix(1.14, 1.5, shake), 1.36, pour) + rattle, mix(0.34, 0.26, shake),
        0.4);
      hand(p, L, mix(0.14, -0.1, shake), mix(1.06, 1.44, shake) + rattle, mix(0.38, 0.32, shake), 0.3);
      tool(p, 'shaker', R, mix(0, 1.1, shake), 0, -1.95 * pour);
      if (shake < 0.5) tool(p, 'glass', L);
      if (pour > 0.96) along(p, 'trickle', 0.02, 1.34, 0.36, 0.12, 1.2, 0.38);
      Object.assign(p, { nod: 0.3 * pour, twist: -0.2 * shake });
    },
    walk(p) {
      hand(p, R, -0.2, 1.08, 0.24);
      tool(p, 'bottle', R);
    },
  },
  // One ear on this record and one on the next.
  'Club DJ': {
    work(p, t) {
      const u = round(t, 8);
      const [cue, fist, pulse] = [FIRST(u), LATER(u), sway(t, 0.5)];
      brace(p, 0.03 + pulse * 0.02, 0.04, 0.04);
      hand(p, L, 0.34, 1.07, 0.5 + sway(t, 0.34) * 0.09 * (1 - fist), 0.3);
      between(p, R, fist, [mix(-0.34, -0.11, cue), mix(1.07, 1.6, cue), mix(0.52, 0.04, cue)], [-0.28,
        1.92 + pulse * 0.12,
        0.12], 0.4);
      tool(p, 'decks', BODY, 0, 0, 0, 0, 0, 0.62);
      Object.assign(p, { nod: mix(0.28, -0.1, fist) + pulse * 0.1, tilt: -0.28 * cue, twist: pulse * 0.06 });
    },
    walk(p, t) {
      hand(p, L, 0.29, 0.98, 0.08);
      tool(p, 'record', L, 0, 0, 1.5, 0.02, 0.06);
      p.nod = 0.1 + sway(t, 0.5) * 0.08;
    },
  },
  // You, yes. You, no.
  'Bouncer': {
    work(p, t) {
      idle(p, t);
      const out = LATER(round(t, 8));
      folded(p);
      if (out > 0.02) between(p, R, out, [0.12, 1.27, 0.28], [-0.62, 1.42, 0.12]);
      tool(p, 'velvet', BODY, 0, 0, 0, 0, 0, 0.75);
      Object.assign(p, { look: mix(p.look, sway(t, 0.55) * 0.35, out), nod: 0.06, tilt: 0.06 });
    },
    walk(p) { Object.assign(p, { out: 0.26, elbowL: 0.5, elbowR: 0.5 }); },
  },
  // Not a drop, not once.
  'Cocktail Server': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 5);
      const [take, give] = [FIRST(u), LATER(u)];
      platter(p, t);
      hand(p, R, mix(mix(-0.2, 0.2, take), -0.14, give), mix(mix(1.02, 1.6, take), 1.2, give), mix(mix(0.2, 0.3,
        take), 0.6,
        give), 0.2);
      if (give > 0.05) tool(p, 'glass', R);
      Object.assign(p, { lean: 0.12 * give, nod: 0.1 * give, twist: 0.2 * take });
    },
    walk(p, t) { platter(p, t); },
  },
  // This one goes out to anybody who has ever missed the last train.
  'Lounge Singer': {
    work(p, t) {
      const u = round(t, 9);
      const belt = LATER(u);
      const slow = sway(t, 3.1);
      Object.assign(p, { sway: slow * 0.08, twist: slow * 0.1, nod: mix(0.02, -0.28, belt), tilt: slow * 0.12, lean:
        mix(0.08, -0.12, belt) });
      brace(p, 0.02, 0.02, 0.06);
      hand(p, L, 0.05, 1.42, 0.3, 0.4);
      between(p, R, belt, [-0.05, 1.3, 0.32], [-0.62, 1.62, 0.2], 0.3);
      tool(p, 'micstand', BODY, 0, 0, 0, 0, 0, 0.34);
      if (belt > 0.6) tool(p, 'note', BODY, 0, 0, sway(t, 0.7) * 0.4, 0.3, 1.8 + round(t, 1.2) * 0.3, 0.4).size = 0.5;
    },
    walk(p) {
      hand(p, R, -0.08, 1.36, 0.24, 0.3);
      tool(p, 'mic', R, -0.5);
    },
  },
  // Three chords and all of them loud.
  'Rock Guitarist': {
    work(p, t) {
      const u = round(t, 4.4);
      const spin = MILL(u) * TAU * 2;
      const wild = Math.min(1, spin * 2) * Math.min(1, (TAU * 2 - spin) * 2);
      brace(p, 0.12, 0.1, 0.16);
      slung(p);
      const strum = sway(t, 0.28) * 0.09;
      hand(p, R, mix(-0.12, -0.24 - Math.sin(spin) * 0.36, wild), mix(1.05 + strum, 1.35 - Math.cos(spin) * 0.48, wild),
        mix(0.36, 0.24, wild), 0.3);
      Object.assign(p, { nod: 0.1 + sway(t, 0.56) * 0.35 * (1 - wild), lean: mix(0.1, -0.2, wild), sway: sway(t, 1.1)
        * 0.05 });
    },
    walk(p) { along(p, 'guitar', 0.16, 1.0, -0.26, -0.26, 1.7, -0.24, Math.PI); },
  },
  // Every one of these is a magazine cover.
  'Drag Artist': {
    work(p, t) {
      brace(p, 0.03, 0, 0.06);
      strike(p, t, 1.3, VOGUE);
      tool(p, 'fan', R, 0, 0, 0.3, 0, 0.02).size = 1.2;
    },
    walk(p, t, beat) {
      hand(p, R, -0.14, 1.42, 0.28, 0.3);
      tool(p, 'fan', R, -0.1, 0, sway(t, 0.4) * 0.35);
      akimbo(p, L);
      p.sway = Math.cos(beat) * 0.08;
    },
  },
  // Do not move. I mean it.
  'Tattoo Artist': {
    work(p, t) {
      const rest = LATER(round(t, 9));
      brace(p, 0.1, 0.08, 0.12);
      const buzz = Math.sin(t * 60) * 0.004;
      hand(p, L, 0.14, 1.06, 0.5, 0.2);
      hand(p, R, mix(-0.03 + sway(t, 2.7) * 0.03, -0.22, rest), mix(1.12 + buzz, 1.3, rest), mix(0.5, 0.32, rest), 0.4);
      tool(p, 'needle', R, mix(2.3, 0.3, rest), 0, -0.3);
      tool(p, 'armrest', BODY, 0, 0, 0, 0.02, 0, 0.56);
      Object.assign(p, { lean: mix(0.42, 0.08, rest), nod: mix(0.4, 0.3, rest), tilt: 0.2 * rest });
    },
    walk(p) {
      hand(p, L, 0.16, 1.1, 0.26);
      tool(p, 'sketchpad', L, -0.2);
    },
  },
  // Just a little off the ends. The ends are up here, right?
  'Hair Stylist': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 9);
      const [blow, a] = [LATER(u), t * 0.9];
      const snip = Math.abs(Math.sin(t * 7)) * 0.05;
      hand(p, L, 0.16 + Math.sin(a) * 0.05, 1.46 + snip * 0.4, 0.46, 0.4);
      if (blow > 0.5) {
        hand(p, R, -0.26, 1.6 + sway(t, 1.1) * 0.1, 0.24, 0.5);
        tool(p, 'dryer', R, 0.35, 0.5);
      } else {
        hand(p, R, -0.15 + Math.sin(a) * 0.04, 1.4 + sway(t, 2.3) * 0.1 + snip, 0.4, 0.5);
        tool(p, 'scissors', R, 0.9, 0.3, -0.5).size = 1.3;
      }
      tool(p, 'wighead', BODY, 0, sway(t, 6) * 0.4, 0, 0, 0, 0.58);
      Object.assign(p, { nod: 0.16, tilt: sway(t, 3.3) * 0.16, lean: 0.08 });
    },
    walk(p, t) {
      hand(p, R, -0.24, 1.12, 0.24);
      tool(p, 'dryer', R, t * 7);
    },
  },
  // Stop, turn, and not a smile.
  'Runway Model': {
    work(p, t) {
      brace(p, 0.01, -0.02, 0.1);
      strike(p, t, 1.6, POSES);
    },
    walk(p, t, beat) {
      akimbo(p, L);
      Object.assign(p, { sway: Math.cos(beat) * 0.1, twist: Math.sin(beat) * 0.16, look: 0, nod: -0.06 });
    },
  },
  // Bring in the waist. No, more. No, less.
  'Fashion Designer': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 8);
      const back = LATER(u);
      const y = 1.24 + sway(t, 3.9) * 0.18;
      hand(p, L, mix(0.2, 0.02, back), mix(y, 1.1, back), mix(0.56, 0.26, back), 0.3);
      hand(p, R, mix(-0.2, -0.02, back), mix(y, 1.46, back), mix(0.56, 0.2, back), 0.4);
      if (back < 0.4) along(p, 'tape', -0.2, y, 0.52, 0.2, y + 0.02, 0.52);
      tool(p, 'dressform', BODY, 0, sway(t, 11) * 0.7, 0, 0, 0, 0.74);
      Object.assign(p, { nod: 0.2, tilt: 0.24 * back, lean: mix(0.16, -0.05, back) });
    },
    walk(p) {
      hand(p, L, 0.14, 1.12, 0.3);
      tool(p, 'sketchpad', L, -0.7);
      p.nod = 0.24;
    },
  },
  // Service!
  'Fine Dining Chef': {
    work(p, t) {
      const u = round(t, 1.9);
      const up = Math.max(0, Math.sin(((u - 0.4) / 0.5) * Math.PI)) * (u > 0.4 && u < 0.9 ? 1 : 0);
      const wrist = FLIP(u);
      const season = FIRST(round(t, 7.6));
      brace(p, 0.03, 0.05, 0.1);
      const [y, z] = [1.04 + wrist * 0.5, 0.36];
      hand(p, R, -0.12, y, z, 0.2);
      along(p, 'pan', -0.12, y, z, -0.06, y + wrist * 0.9, z + 1);
      between(p, L, season, [0.24, 1.0, 0.12], [0.1, 1.45 + Math.sin(t * 16) * 0.02 * season, 0.6], 0.6);
      tool(p, 'egg', BODY, up * 3.1, 0, 0, -0.08, y + 0.04 + up * 0.55, z + 0.34);
      Object.assign(p, { nod: 0.3 - up * 0.4, lean: 0.06 });
    },
    walk(p, t) {
      hand(p, R, -0.27, 0.98, 0.16);
      tool(p, 'pan', R, 1.9, sway(t, 2) * 0.3);
    },
  },
};
