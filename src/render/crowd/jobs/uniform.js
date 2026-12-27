// The services: soldiers, sailors, fliers, medics and the honor guard. Drill, signals and care, and nobody armed.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, kneel, mix, round, sway, track } from '../moves.js';
import { FIRST, LATER, attention, behind, between, both, folded, march, salute, watch } from './common.js';

const ABOUT = track(0, 0, 0.55, 0, 0.62, 1, 0.8, 1, 0.87, 2, 1, 2);
const LAUNCH = track(0, 0, 0.3, 0, 0.42, 1, 0.66, 1, 0.76, 0, 1, 0);
const MORSE = [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0];

/** Flat on their hands and toes, `k` of the way down to the ground. */
function pressup(p, k) {
  const pitch = mix(1.3, 1.5, k);
  const [c, s] = [Math.cos(pitch), Math.sin(pitch)];
  Object.assign(p, { pitch, rise: 0.06 - 0.9 + 0.9 * c, nod: -0.5, drop: 0 });
  // Where the ground is for somebody tipped over like this.
  both(p, 0.24, 1.42, (0.9 + p.rise + 0.52 * c - 0.03) / s, 0.5);
  step(p, L, 0, 0.02, 0);
  step(p, R, 0, 0.02, 0);
}

export const UNIFORM = {
  // Forty-eight. Forty-nine. Forty-nine. Forty-nine.
  'Army Soldier': {
    work(p, t) { pressup(p, sway(t, 1.5, 0, 1)); },
    walk(p, t, beat) {
      march(p, beat);
      p.lean += 0.04;
    },
  },
  // About, face. About, face. About.
  'Marine': {
    work(p, t) {
      const u = round(t, 9);
      attention(p);
      salute(p, FIRST(u));
      p.turn = ABOUT(u) * Math.PI;
      const flick = Math.abs(Math.sin(ABOUT(u) * Math.PI));
      step(p, R, 0.03, 0.05 * flick, -0.12 * flick);
      p.nod = -0.05;
    },
    walk(p, t, beat) { march(p, beat); },
  },
  // One pipe for the captain, and a hornpipe for everybody else.
  'Navy Sailor': {
    work(p, t) {
      const u = round(t, 9);
      const [pipe, dance] = [FIRST(u), LATER(u)];
      if (dance > 0.03) {
        const kick = sway(t, 0.62);
        folded(p);
        brace(p, 0.06, 0, 0);
        step(p, kick > 0 ? L : R, kick > 0 ? 0.04 : -0.04, Math.abs(kick) * 0.24 * dance, Math.abs(kick) * 0.3 * dance);
        Object.assign(p, { rise: Math.abs(sway(t, 0.62)) * 0.04 * dance, nod: -0.06, sway: kick * 0.05 });
        return;
      }
      idle(p, t);
      hand(p, L, 0.26, 0.86, 0.04);
      between(p, R, pipe, [-0.24, 1.0, 0.2], [-0.03, 1.53, 0.24], 0.6 * pipe);
      tool(p, 'whistle', R);
      if (pipe > 0.9) tool(p, 'note', BODY, 0, 0, 0.2, -0.02, 1.6 + round(t, 0.9) * 0.3, 0.4 + round(t,
        0.9) * 0.4).size =
        0.45;
      p.nod = -0.1 * pipe;
    },
    walk(p, t, beat) { p.sway = Math.cos(beat) * 0.06; },
  },
  // It is only a small one. The big ones are not allowed over the bakery.
  'Air Force': {
    work(p, t) {
      const [x, y, z] = [sway(t, 6.1) * 0.55, 1.95 + sway(t, 2.3) * 0.16, 0.95 + sway(t, 4.7) * 0.2];
      idle(p, t);
      both(p, 0.12, 1.16 + Math.sin(t * 5) * 0.006, 0.32, 0.3);
      tool(p, 'controller', BODY, -0.9, 0, 0, 0, 1.18, 0.34);
      tool(p, 'drone', BODY, 0.14 * sway(t, 4.7, -1, 1, 0.25), t * 0.4, -0.24 * sway(t, 6.1, -1, 1, 0.25), x, y, z);
      Object.assign(p, { look: Math.atan2(x, z) * 0.9, nod: -0.3, tilt: x * 0.1, twist: 0 });
    },
    walk(p) {
      hand(p, L, 0.31, 1.0, 0.12, 0.2);
      tool(p, 'drone', L, 0, 0, 1.4, 0.06, 0.04).size = 0.9;
      tool(p, 'controller', R);
    },
  },
  // Dot dot dot, dash dash dash. Kidding! Just checking.
  'Coast Guard': {
    work(p, t) {
      const look = LATER(round(t, 11));
      const on = MORSE[Math.floor(t / 0.2) % MORSE.length];
      idle(p, t);
      p.twist = 0;
      if (look > 0.5) {
        both(p, 0.08, 1.57, 0.25, 0.7);
        tool(p, 'glasses', BODY, 0, 0, 0, 0, 1.6, 0.27);
        Object.assign(p, { twist: sway(t, 4) * 0.4 });
        return;
      }
      both(p, 0.17, 1.38, 0.37, 0.4);
      tool(p, 'lamp', BODY, -0.05, 0, 0, 0, 1.38, 0.42);
      if (on) tool(p, 'beam', BODY, -0.05, 0, t, 0, 1.39, 0.54);
      p.look = 0;
    },
    walk(p) { tool(p, 'lamp', R, 0.3, 0, 0, 0, -0.14); },
  },
  // There. No, left of that. That is a pigeon.
  'Space Force': {
    work(p, t) {
      const see = LATER(round(t, 9));
      brace(p, mix(0.12, 0.01, see), 0.06, 0.12);
      hand(p, R, mix(-0.12, -0.34, see), mix(1.18, 1.94, see), mix(0.5, 0.42, see), 0.4);
      hand(p, L, mix(0.14, 0.24, see), mix(1.24, 1.0, see), mix(0.62, 0.1, see), 0.4);
      tool(p, 'telescope', BODY, 0, 0, 0, 0, 0, 0.72);
      Object.assign(p, { lean: mix(0.62, -0.08, see), nod: mix(0.3, -0.36, see), look: mix(0, -0.4, see) });
    },
    walk(p) {
      hand(p, L, 0.12, 1.14, 0.3);
      tool(p, 'clipboard', L, -0.6);
    },
  },
  // Not bad. Do it again.
  'Army Officer': {
    work(p, t) {
      const u = round(t, 9);
      const [time, order] = [FIRST(u), LATER(u)];
      idle(p, t);
      behind(p);
      if (time > 0.02) watch(p, time);
      if (order > 0.02) between(p, R, order, [-0.05, 0.98, -0.17], [-0.24, 1.44, 0.68], 0.2);
      Object.assign(p, { look: p.look + sway(t, 5) * 0.5 * (1 - time - order), nod: p.nod - 0.05 });
    },
    walk(p) { behind(p); },
  },
  // So I am here, and they are there, and I go like this.
  'Fighter Pilot': {
    work(p, t) {
      const a = t * 1.7;
      const [x, y, z] = [Math.sin(a) * 0.3, 1.4 + Math.sin(a * 2) * 0.16, 0.42 + Math.cos(a) * 0.1];
      const b = a - 0.75;
      brace(p, 0.05, 0.06, 0.1);
      hand(p, R, x - 0.08, y, z, 0.6);
      hand(p, L, Math.sin(b) * 0.3 + 0.1, 1.4 + Math.sin(b * 2) * 0.16, 0.38 + Math.cos(b) * 0.1, 0.6);
      Object.assign(p, { twist: x * 0.7, sway: -x * 0.24, look: x * 0.6, nod: 0.1 - (y - 1.4) * 0.8, lean: 0.08 });
    },
    walk(p) {
      hand(p, L, 0.33, 0.98, 0.1, 0.2);
      tool(p, 'helmet', L, 0, 0, 0, 0.05, 0.06);
    },
  },
  // Stay with me. You are plastic, but stay with me.
  'Combat Medic': {
    work(p, t) {
      const breath = LATER(round(t, 8));
      const push = sway(t, 0.55, 0, 1) * (1 - breath);
      kneel(p, 1);
      hand(p, L, mix(0.02, 0.3, breath), mix(0.36 - push * 0.07, 0.3, breath), 0.62, 0);
      hand(p, R, mix(-0.02, 0.36, breath), mix(0.38 - push * 0.07, 0.42, breath), 0.62, 0);
      tool(p, 'manikin', BODY, 0, 0, 0, 0, 0, 0.64);
      Object.assign(p, { lean: 0.72 + push * 0.1 + breath * 0.24, nod: 0.24, twist: 0.4 * breath, look: 0.4 * breath });
    },
    walk(p) { tool(p, 'medkit', R); },
  },
  // Sir. Ma'am. Tank.
  'Military Police': {
    work(p, t) {
      const halt = LATER(round(t, 8));
      idle(p, t);
      const a = t * 9 * (1 - halt);
      hand(p, R, mix(-0.27, -0.24, halt), mix(1.02, 0.94, halt), mix(0.24, 0.12, halt));
      tool(p, 'baton', R, a, 0, 0.2);
      between(p, L, halt, [0.25, 0.98, 0.12], [0.2, 1.48, 0.68], 0.3);
      p.look = mix(p.look * 2, 0.1, halt);
    },
    walk(p, t) {
      hand(p, L, 0.05, 1.04, 0.36);
      hand(p, R, -0.16, 1.08, 0.24);
      const tap = Math.abs(Math.sin(t * 5)) * 0.5;
      along(p, 'baton', -0.16, 1.08, 0.24, 0.2, 1.1 + tap * 0.3, 0.46);
    },
  },
  // Clear left. Clear right. Go, go, go.
  'Flight Deck Crew': {
    work(p, t) {
      const u = round(t, 5.6);
      const go = LAUNCH(u);
      const spool = (1 - go) * (u < 0.36 ? 1 : 0.3);
      brace(p, mix(0.08, 0.34, go), 0.08, mix(0.1, 0.34, go));
      hand(p, R, mix(-0.34, -0.12, go), mix(1.7, 0.86, go) + Math.sin(t * 12) * 0.08 * spool, mix(0.16, 0.8, go), 0.2);
      hand(p, L, mix(0.34, 0.24, go), mix(1.16, 0.96, go), mix(0.26, 0.06, go), 0.3);
      tool(p, 'wand', R, mix(0, 1.5, go), 0, Math.cos(t * 12) * 0.4 * spool);
      tool(p, 'wand', L, mix(1.4, 2.4, go));
      Object.assign(p, { lean: mix(0.05, 0.46, go), nod: mix(0, -0.36, go), look: mix(sway(t, 2.4) * 0.7, 0, go) });
    },
    walk(p) {
      tool(p, 'wand', R, 2.9);
      tool(p, 'wand', L, 2.9);
    },
  },
  // Not a blink.
  'Honor Guard': {
    work(p, t) {
      const dip = LATER(round(t, 12)) * 0.62;
      attention(p);
      flag(p, dip);
      Object.assign(p, { nod: -0.04, lean: 0.01 });
    },
    walk(p, t, beat) {
      flag(p, 0.08);
      Object.assign(p, { look: 0, twist: p.twist * 0.3, sway: Math.cos(beat) * 0.01 });
    },
  },
};

/** Its foot in the belt, and the top of it let forward by `dip`. */
function flag(p, dip) {
  const [x, y, z] = [-0.02, 1.0, 0.2];
  const a = 0.12 + dip;
  const at = (far) => [x, y + Math.cos(a) * far, z + Math.sin(a) * far];
  along(p, 'colors', ...at(2.05), ...at(0));
  hand(p, R, ...at(0.12), 0.3);
  hand(p, L, ...at(0.46), 0.4);
}
