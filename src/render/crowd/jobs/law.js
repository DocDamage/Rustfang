// Agents, marshals, and everybody who objects to everybody else in court.
import { BODY, L, R, hand, step, tool } from '../pose.js';
import { brace, idle, kneel, mix, round, sway, track } from '../moves.js';
import { FIRST, LATER, akimbo, between, both } from './common.js';

const BANG = track(0, 1, 0.1, 0, 0.18, 0.8, 0.26, 0, 0.34, 0.8, 0.42, 0, 0.5, 0.7, 1, 1);

export const LAW = {
  // There is no parade. Move along. There was never a parade.
  'FBI Agent': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [show, ear] = [FIRST(u), LATER(u)];
      between(p, R, show, [-0.24, 0.96, 0.14], [-0.14, 1.48, 0.64], 0.3);
      if (show > 0.1) tool(p, 'badge', R).size = 1.2;
      between(p, L, ear, [0.25, 0.96, 0.12], [0.12, 1.6, 0.04], 0.5);
      Object.assign(p, { look: mix(p.look, sway(t, 2.3) * 0.7, ear), tilt: 0.12 * ear, nod: -0.04 });
    },
    walk(p) {
      hand(p, L, 0.12, 1.6, 0.05, 0.5);
      p.look *= 2;
    },
  },
  // Only reading the paper. The same page. Since nine.
  'CIA Officer': {
    work(p, t) {
      const peek = Math.max(FIRST(round(t, 7)), LATER(round(t, 7)) * 0.8);
      idle(p, t);
      const y = mix(1.5, 1.24, peek);
      both(p, 0.27, y - 0.06, 0.36, 0.3);
      tool(p, 'newspaper', BODY, 0, 0, 0, 0, y, 0.38);
      Object.assign(p, { nod: mix(0.16, -0.02, peek), look: sway(t, 1.9) * 0.8 * peek, twist: 0, lean: -0.03 });
    },
    walk(p) {
      hand(p, L, 0.27, 1.02, 0.12, 0.2);
      tool(p, 'newspaper', L, 0, 1.5, 0, 0, 0.06).size = 0.7;
      hand(p, R, -0.08, 1.42, 0.17, 0.4);
      p.look *= 2.4;
    },
  },
  // Fist: stop. Flat hand: go. That one: I have a cramp.
  'SWAT Officer': {
    work(p, t) {
      const u = round(t, 6);
      const [stop, go] = [FIRST(u), LATER(u)];
      kneel(p, 0.8);
      hand(p, L, 0.06, 0.96, 0.4, 0.4);
      tool(p, 'riotshield', BODY, -0.05, 0, 0, 0.06, 0.62, 0.5);
      hand(p, R, mix(mix(-0.26, -0.32, stop), -0.38, go), mix(mix(0.92, 1.56, stop), 1.24 + sway(t, 0.6) * 0.14, go),
        mix(mix(0.24, 0.12, stop), 0.6, go), 0.3);
      Object.assign(p, { lean: 0.16, look: mix(sway(t, 3.2) * 0.5, -0.4, stop), nod: -0.04 });
    },
    walk(p) {
      hand(p, L, 0.12, 1.16, 0.36, 0.4);
      tool(p, 'riotshield', BODY, 0, 0.14, 0, 0.1, 0.92, 0.44);
      p.lean += 0.08;
    },
  },
  // Seen this person? Look again. Bigger moustache.
  'Federal Marshal': {
    work(p, t) {
      idle(p, t);
      const show = LATER(round(t, 7.5));
      between(p, L, show, [0.18, 1.24, 0.34], [0.2, 1.46, 0.62], 0.2);
      tool(p, 'poster', L, mix(-0.4, 0, show), 0, 0.05, 0, 0.14);
      hand(p, R, -0.26, mix(1.02, 0.98, show), mix(0.24, 0.12, show), 0.3);
      tool(p, 'cuffs', R, 0, 0, t * 8 * (1 - show), 0, 0.02);
      Object.assign(p, { nod: mix(0.2, -0.04, show), look: mix(sway(t, 2.6) * 0.5, 0.1, show) });
    },
    walk(p, t) {
      hand(p, R, -0.26, 1.04, 0.22, 0.2);
      tool(p, 'cuffs', R, 0, 0, t * 9, 0, 0.02);
    },
  },
  // Order! In the street, if that is all there is.
  'Trial Judge': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [up, tell] = [u < 0.55 ? BANG(u / 0.55) : 0.6, LATER(u)];
      hand(p, R, -0.2, 1.16 + up * 0.32, 0.46 - up * 0.1, 0.4);
      tool(p, 'gavel', R, mix(1.5, 0.2, up));
      between(p, L, tell, [0.24, 1.08, 0.44], [0.16, 1.44, 0.72], 0.3);
      tool(p, 'podium', BODY, 0, 0, 0, 0, 0, 0.74);
      tool(p, 'block', BODY, 0, 0, 0, -0.2, 1.03, 0.74);
      Object.assign(p, { nod: 0.1 + (1 - up) * 0.1, look: mix(-0.1, sway(t, 2) * 0.4, tell), lean: 0.1 + tell * 0.08 });
    },
    walk(p) {
      hand(p, R, -0.2, 1.1, 0.24);
      tool(p, 'gavel', R);
      hand(p, L, 0.25, 0.96, 0.14);
    },
  },
  // And where were you on the night of the robot?
  'Prosecutor': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [show, blame] = [FIRST(u), LATER(u)];
      between(p, L, show, [0.2, 1.12, 0.3], [0.3, 1.86, 0.3], 0.2);
      tool(p, 'exhibit', L, 0, sway(t, 1.7) * 0.3).size = 1.15;
      between(p, R, blame, [-0.24, 1.0, 0.16], [-0.1, 1.48, 0.74], 0.2);
      if (blame < 0.02) akimbo(p, R);
      if (blame > 0.02) step(p, L, 0.03, 0, 0.24 * blame);
      Object.assign(p, { lean: 0.16 * blame, nod: -0.1 * show + 0.04 * blame, look: mix(0.2 * show, -0.05, blame),
        twist:
        0.2 * blame });
    },
    walk(p) { tool(p, 'briefcase', R, 0, 1.57); },
  },
  // My client was asleep. My client is always asleep.
  'Defense Lawyer': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 8);
      const [plead, heart] = [FIRST(u), LATER(u)];
      const open = sway(t, 1.6) * 0.06;
      hand(p, L, mix(0.18, 0.46 + open, plead), mix(1.12, 1.24, plead), mix(0.32, 0.42, plead), 0.2);
      tool(p, 'folder', L, mix(-0.6, -1.1, plead));
      hand(p, R, mix(mix(-0.24, -0.5 - open, plead), 0.05, heart), mix(mix(1.08, 1.26, plead), 1.32, heart),
        mix(mix(0.26,
        0.42, plead), 0.2, heart), 0.3);
      Object.assign(p, { twist: sway(t, 3.1) * 0.24, tilt: 0.2 * heart + 0.1 * plead, nod: 0.06 });
    },
    walk(p) {
      hand(p, L, 0.14, 1.12, 0.3);
      tool(p, 'folder', L, -0.7);
      tool(p, 'briefcase', R, 0, 1.57);
    },
  },
  // Forty cases today. That is only this half of the alphabet.
  'Public Defender': {
    work(p, t) {
      const slip = LATER(round(t, 6));
      const wobble = sway(t, 1.7) * (0.03 + slip * 0.09);
      brace(p, 0.04 + slip * 0.05, 0.05, 0.06 + slip * 0.06);
      both(p, 0.14, 0.94 + wobble * 0.2, 0.32, 0.2);
      if (slip > 0.02) between(p, L, slip, [0.14, 0.94, 0.32], [0.2, 1.36, 0.36], 0.4);
      tool(p, 'files', BODY, 0, 0, -wobble * 1.4, 0, 0.94, 0.34);
      Object.assign(p, { sway: -wobble * 0.8, lean: -0.08, nod: 0.06, tilt: wobble * 2, look: sway(t, 2.6) * 0.5 * (1
        - slip) });
    },
    walk(p, t) {
      both(p, 0.14, 0.94, 0.32, 0.2);
      tool(p, 'files', BODY, 0, 0, sway(t, 0.8) * 0.06, 0, 0.94, 0.34);
      p.lean = -0.06;
    },
  },
};
