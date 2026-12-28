// Clubs, walls, water, shows and hobbies: whatever people would rather be doing.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, kneel, mix, round, shoulder, sway, track } from '../moves.js';
import { FIRST, LATER, TAP, between, both } from './common.js';

const RISE = track(0, 0, 0.16, 0, 0.3, 1, 0.48, 1, 0.56, 0, 1, 0);
const CAST = track(0, 0, 0.08, -0.7, 0.15, -0.7, 0.22, 1, 0.34, 0.2, 1, 0.2);
const PLUCK = track(0, 0, 0.3, 0, 0.42, 1, 0.5, 1, 0.66, 2, 0.8, 0, 1, 0);

/** On their best behaviour, at the end of a lead. */
function poodle(p, x, z, hop, ry = 0) {
  tool(p, 'poodle', BODY, 0, ry, 0, x, hop, z);
  return [x + Math.sin(ry) * 0.2, 0.6 + hop, z + Math.cos(ry) * 0.2];
}

export const SCENES = {
  // Picking the cobwebs off a ceiling that is very far away.
  'Goth Clubber': {
    work(p, t) {
      const [a, b] = [sway(t, 3.4, 0, 1), sway(t, 3.4, 0, 1, 0.5)];
      const lean = sway(t, 3.4);
      brace(p, 0.05 + sway(t, 1.7, 0, 0.04), 0.03, 0.08);
      hand(p, L, mix(0.14, 0.36, a), mix(1.05, 1.86, a), mix(0.34, 0.2, a), 0.4);
      hand(p, R, mix(-0.14, -0.36, b), mix(1.05, 1.86, b), mix(0.34, 0.2, b), 0.4);
      tool(p, 'blackrose', L, 0.2, 0, -0.3 + a * 0.6);
      Object.assign(p, { sway: lean * 0.1, twist: lean * 0.24, nod: 0.22 - Math.max(a, b) * 0.4, tilt: lean * 0.14 });
    },
    walk(p) {
      both(p, 0.03, 1.2, 0.25, 0.4);
      tool(p, 'blackrose', BODY, 0.2, 0, 0, 0, 1.26, 0.28);
      p.nod = 0.2;
    },
  },
  // The good band is on after this one. It always is.
  'Festival Fan': {
    work(p, t) {
      const a = t * 6;
      brace(p, 0.05, 0.06, 0.06);
      Object.assign(p, { sway: Math.cos(a) * 0.07, shift: Math.sin(a) * 0.05, twist: Math.sin(a) * 0.1, nod: -0.12,
        look: sway(t, 4) * 0.4 });
      const wave = sway(t, 0.98);
      hand(p, L, 0.32 + wave * 0.12, 1.84, 0.14, 0.2);
      hand(p, R, -0.32 + wave * 0.12, 1.84, 0.14, 0.2);
      tool(p, 'glow', L, 0, 0, -wave * 0.5);
      tool(p, 'glow', R, 0, 0, -wave * 0.5);
      tool(p, 'hoop', BODY, Math.sin(a) * 0.12, a, Math.cos(a) * 0.12, Math.cos(a) * 0.24, 1.0, Math.sin(a) * 0.24);
    },
    walk(p, t) {
      hand(p, L, 0.33, 1.04, 0.14, 0.2);
      tool(p, 'hoop', L, 0, 0, 1.45, 0.02, 0.2);
      hand(p, R, -0.3, 1.74, 0.16, 0.2);
      tool(p, 'glow', R, 0, 0, sway(t, 0.7) * 0.5);
    },
  },
  // Four storeys of it, one can at a time.
  'Mural Painter': {
    work(p, t) {
      const far = LATER(round(t, 10));
      const [x, y] = [sway(t, 2.6) * 0.42, 1.42 + sway(t, 1.3) * 0.22];
      brace(p, 0.04, 0.06, 0.14);
      hand(p, R, mix(x - 0.1, -0.26, far), mix(y, 1.08, far), mix(0.52, 0.24, far), 0.3);
      tool(p, 'spraycan', R, far * 0.2);
      if (far < 0.3) along(p, 'paint', x - 0.1, y + 0.12, 0.56, x, y + 0.14, 1.2, t * 7).size = 0.8;
      else hand(p, L, 0.04, 1.5, 0.6, 0.2);
      Object.assign(p, { twist: x * 0.5 * (1 - far), look: x * 0.5 * (1 - far), lean: mix(0.1, -0.1, far),
        tilt: 0.2 * far,
        nod: -0.08 });
    },
    walk(p) {
      shoulder(p, 'roller', 1.0);
      tool(p, 'spraycan', L);
    },
  },
  // Nothing in the hat. Nothing in the hat. Who put this in the hat?
  'Street Magician': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 9);
      const [up, fan] = [RISE(u), LATER(u)];
      hand(p, L, 0.12, 1.02, 0.36, 0.2);
      tool(p, 'tophat', L, 0, 0, 0, -0.04, 0.04);
      if (up > 0.02) tool(p, 'rabbit', BODY, 0, sway(t, 1.1) * 0.3, 0, 0.08, 0.98 + up * 0.28, 0.36);
      between(p, R, fan, [mix(-0.16, -0.34, up), mix(1.3 + TAP(round(t, 0.7)) * -0.08, 1.58, up), mix(0.4, 0.26, up)],
        [-0.4, 1.3, 0.36], 0.3);
      if (fan > 0.5) tool(p, 'cards', R, 0, 0, 0, 0, 0.02).size = 1.3;
      else tool(p, 'magicwand', R, 0.9 - up * 0.8, 0, -0.7 + up * 1.2);
      Object.assign(p, { nod: 0.26 - up * 0.2, look: mix(0.1, sway(t, 3) * 0.6, fan), lean: 0.06 });
    },
    walk(p, t) {
      hand(p, R, -0.24, 1.14, 0.24);
      tool(p, 'magicwand', R, t * 6);
      hand(p, L, 0.24, 1.0, 0.24);
      tool(p, 'tophat', L, 0, 0, 0, 0, 0.02);
    },
  },
  // Head up. Tail up. Whose lead is this? Head up!
  'Dog Show Handler': {
    work(p, t) {
      const treat = FIRST(round(t, 6));
      kneel(p, 0.7);
      const [x, y, z] = poodle(p, 0.1, 0.72, 0, -1.5 + sway(t, 5) * 0.05);
      hand(p, R, -0.16, 1.1, 0.46, 0.3);
      along(p, 'lead', -0.16, 1.1, 0.46, x, y + 0.1, z);
      between(p, L, treat, [0.32, 0.78, 0.62], [0.04, 0.96, 0.62], 0.2);
      Object.assign(p, { lean: 0.2, nod: 0.2 - treat * 0.1, look: 0.2 - treat * 0.3 });
    },
    walk(p, t, beat) {
      const [x, y, z] = poodle(p, 0.48, 0.24, Math.abs(Math.sin(beat)) * 0.07);
      hand(p, L, 0.3, 1.22, 0.3, 0.3);
      along(p, 'lead', 0.3, 1.22, 0.3, x, y + 0.06, z);
      p.nod = -0.08;
    },
  },
  // Something bit. It was the kerb.
  'Urban Angler': {
    work(p, t) {
      const u = round(t, 9);
      const [flick, land] = [CAST(u), LATER(u)];
      brace(p, 0.06, 0.06, 0.12);
      const [x, y, z] = [-0.1, 1.08 + Math.max(0, -flick) * 0.24, 0.3];
      const [ty, tz] = [mix(1.72 - flick * 0.36, 2.1, land), mix(0.4 + flick * 0.7, 0.9, land)];
      const long = Math.hypot(ty - 1.08, tz) / 1.98;
      hand(p, R, x, y, z, 0.2);
      along(p, 'fishingrod', x, y, z, x * 0.5, y + (ty - 1.08), z + tz);
      const reel = t * 8 * (flick < 0.5 ? 1 : 0);
      hand(p, L, 0.06 + Math.cos(reel) * 0.04, y + 0.1 + Math.sin(reel) * 0.04, z + 0.1, 0.4);
      const tip = [x * 0.75, y + (ty - 1.08) / long, z + tz / long];
      if (flick > -0.1) {
        const jig = sway(t, 0.9) * 0.05;
        const [fy, fz] = [mix(0.04, 1.3, land) + jig, mix(tip[2] + 0.35, tip[2] + 0.02, land)];
        along(p, 'line', ...tip, x, fy, fz).size = 0.35;
        if (land > 0.05) tool(p, 'fish', BODY, 3.0 + Math.sin(t * 17) * 0.2, 0, Math.sin(t * 13) * 0.24, x, fy, fz);
      }
      Object.assign(p, { lean: mix(0.04, -0.16, land), nod: mix(0.02, -0.12, land), look: 0.06 });
    },
    walk(p) {
      hand(p, R, -0.2, 1.24, 0.24);
      along(p, 'fishingrod', -0.2, 1.24, 0.24, -0.26, 2.2, -0.86);
      tool(p, 'fish', L, 3.0);
    },
  },
  // They do not make them like this. There were reasons.
  'Vintage Collector': {
    work(p, t) {
      const dance = LATER(round(t, 9));
      const a = t * 5;
      brace(p, 0.04, 0.05, 0.06);
      hand(p, L, mix(0.42, 0.3 + sway(t, 0.7) * 0.16, dance), mix(0.72 + Math.sin(a) * 0.1, 1.16, dance), mix(0.62
        + Math.cos(a) * 0.1, 0.34, dance), 0.3);
      hand(p, R, mix(-0.26, -0.3 + sway(t, 0.7) * 0.16, dance), mix(0.98, 1.3, dance), mix(0.24, 0.34, dance), 0.4);
      tool(p, 'gramophone', BODY, 0, 0.3, 0, 0.06, 0, 0.74).size = 0.95;
      if (dance > 0.5) tool(p, 'note', BODY, 0, 0, sway(t, 0.8) * 0.4, -0.1, 1.5 + round(t, 1.3) * 0.4, 0.9).size = 0.5;
      const kick = sway(t, 0.7);
      if (dance > 0.02) step(p, kick > 0 ? L : R, kick > 0 ? 0.1 : -0.1, Math.abs(kick) * 0.16 * dance, 0.12 * dance);
      Object.assign(p, { lean: mix(0.26, 0.05, dance), nod: mix(0.2, 0, dance), twist: kick * 0.2 * dance, sway: kick
        * 0.05 * dance });
    },
    walk(p) {
      both(p, 0.13, 1.08, 0.3, 0.3);
      tool(p, 'vase', BODY, 0, 0.3, 0, 0, 0.98, 0.32);
      p.nod = 0.16;
    },
  },
  // North is up. Up is where?
  'Backpacker': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 8);
      const [turn, there] = [FIRST(u), LATER(u)];
      hand(p, L, 0.25, 1.2, 0.36, 0.2);
      between(p, R, there, [-0.25, 1.2, 0.36], [-0.6, 1.46, 0.34], 0.2);
      tool(p, 'map', BODY, -0.5, 0, turn * Math.PI, there * 0.04, 1.2, 0.4);
      Object.assign(p, { nod: mix(0.34, -0.1, there), look: mix(0, -0.6, there), tilt: 0.3 * turn });
    },
    walk(p, t, beat) {
      const [a, b] = [Math.sin(beat), Math.sin(beat + Math.PI)];
      const plant = (side, s, x) => {
        const lift = Math.max(0, Math.cos(side === L ? beat : beat + Math.PI)) * 0.12;
        hand(p, side, x, 1.08 + lift, 0.26 + s * 0.16);
        along(p, 'trekpole', x * 1.25, 0.02 + lift, 0.02 + s * 0.34, x, 1.1 + lift, 0.26 + s * 0.16);
      };
      plant(L, b, 0.28);
      plant(R, a, -0.28);
    },
  },
  // Your move. It has been your move since Tuesday.
  'Chess Regular': {
    work(p, t) {
      const u = round(t, 8);
      const go = PLUCK(u);
      const far = Math.max(0, go - 1);
      brace(p, 0.1, 0.05, 0.06);
      hand(p, L, 0.05, 1.42, 0.27, 0.3);
      hand(p, R, mix(-0.24, mix(-0.12, 0.1, far), Math.min(1, go)), mix(1.02, 0.94 + Math.sin(far * Math.PI) * 0.16,
        Math.min(1, go)), mix(0.26, mix(0.56, 0.72, far), Math.min(1, go)), 0.4);
      if (go > 0.95) tool(p, 'chessman', R, 0, 0, 0, 0, -0.04);
      tool(p, 'chesstable', BODY, 0, 0, 0, 0, 0, 0.72);
      Object.assign(p, { lean: 0.42, nod: 0.24, tilt: sway(t, 6) * 0.12, look: sway(t, 3.8) * 0.2 });
    },
    walk(p) {
      hand(p, L, 0.29, 0.96, 0.1, 0.2);
      tool(p, 'chessboard', L, 0, 1.45, 0, 0.02, 0.12);
      p.nod = 0.2;
    },
  },
  // Hold still, you magnificent cloud.
  'Dog Groomer': {
    work(p, t) {
      const wash = LATER(round(t, 9));
      brace(p, 0.04, 0.06, 0.08);
      const s = sway(t, 1.1);
      hand(p, R, -0.12 + s * 0.16, 1.24 + Math.abs(s) * 0.05, 0.54, 0.4);
      if (wash < 0.5) tool(p, 'brush', R, 2.0, 0, 0.4);
      hand(p, L, mix(0.24, 0.1 - s * 0.14, wash), mix(1.16, 1.26, wash), 0.56, 0.4);
      tool(p, 'groomtable', BODY, 0, 0, 0, 0, 0, 0.82);
      poodle(p, 0.02, 0.82, 0.64, -1.45 + Math.sin(t * 9) * 0.03);
      if (wash > 0.05) tool(p, 'bubbles', BODY, 0, t, 0, s * 0.12, 1.36 + round(t, 1.4) * 0.3, 0.7).size = wash * 1.2;
      Object.assign(p, { nod: 0.26, lean: 0.14, tilt: sway(t, 4) * 0.14 });
    },
    walk(p, t, beat) {
      tool(p, 'brush', R, 2.9);
      const [x, y, z] = poodle(p, 0.46, 0.3, Math.abs(Math.sin(beat)) * 0.05);
      hand(p, L, 0.29, 1.04, 0.24, 0.2);
      along(p, 'lead', 0.29, 1.04, 0.24, x, y, z);
    },
  },
};
