// The other end of it: getting out of the way, and not getting out of the way. `v` runs from 0, when the blow lands,
// to 1, when they are back on guard.
import { L, R, hand, step } from '../pose.js';
import { mix, sway, track } from '../moves.js';
import { ease } from './stance.js';

const TAU = Math.PI * 2;
const HIT = track(0, 0, 0.14, 1, 0.45, 0.7, 1, 0);
const FAR = track(0, 0, 0.35, 1, 0.6, 1, 1, 0);
const FALL = track(0, 0, 0.3, 1, 0.55, 1, 0.92, 0, 1, 0);
const EARLY = track(0, 0, 0.1, 1, 0.5, 1, 1, 0); // starts before the blow arrives
export const FLAT = 0.74; // metres their middle comes down when they lie on the ground

function both(p, x, y, z, out = 0) {
  hand(p, L, x, y, z, out);
  hand(p, R, -x, y, z, out);
}

export const HURT = {
  head(p, v) {
    const k = HIT(v);
    Object.assign(p, { lean: 0.1 - 0.4 * k, nod: -0.55 * k, twist: mix(-0.28, 0.55, k), ahead: -0.3 * k });
    both(p, 0.3, 1.1, 0.24);
    ease(p, k);
  },
  chin(p, v) {
    const k = HIT(v);
    Object.assign(p, { lean: 0.1 - 0.55 * k, nod: -0.75 * k, ahead: -0.35 * FAR(v), rise: 0.28 * Math.sin(Math.min(1,
      v * 2.4) * Math.PI) });
    both(p, 0.5, 1.15, -0.05);
    ease(p, k);
  },
  body(p, v) {
    const k = HIT(v);
    Object.assign(p, { lean: 0.1 + 0.62 * k, nod: 0.3 * k, ahead: -0.3 * k, shift: -0.18 * k, drop: 0.075 + 0.1 * k });
    both(p, 0.05, 1.0, 0.2);
    ease(p, k);
  },
  push(p, v, t) {
    const k = FAR(v);
    Object.assign(p, { ahead: -0.75 * k, lean: 0.1 - 0.3 * HIT(v), nod: 0.1 });
    const run = v * 16;
    step(p, L, 0.05, Math.max(0, Math.sin(run)) * 0.12 * k, 0.14 + Math.cos(run) * 0.16 * k);
    step(p, R, -0.05, Math.max(0, -Math.sin(run)) * 0.12 * k, -0.14 - Math.cos(run) * 0.16 * k);
    hand(p, L, 0.55, 1.4 + sway(t, 0.3) * 0.18, 0.12);
    hand(p, R, -0.55, 1.4 - sway(t, 0.3) * 0.18, 0.12);
    ease(p, k);
  },
  spin(p, v) {
    const k = HIT(v);
    Object.assign(p, { turn: TAU * track(0, 0, 0.7, 1, 1, 1)(v), ahead: -0.4 * FAR(v), lean: 0.1, nod: -0.2 * k });
    both(p, 0.6, 1.3, 0.05);
    ease(p, FAR(v));
  },
  // Holds the shin and hops.
  shin(p, v) {
    const k = FAR(v);
    step(p, L, 0, 0.42 * k, mix(0.17, 0.3, k));
    step(p, R, 0.03, 0, -0.05);
    p.rise = Math.abs(Math.sin(v * 12)) * 0.07 * k;
    Object.assign(p, { lean: 0.1 + 0.35 * k, ahead: -0.2 * k, nod: -0.1 });
    both(p, 0.1, 0.72, 0.34);
    ease(p, k);
  },
  // Off their feet, flat on their back, and up again with a kick.
  swept(p, v) {
    const k = FALL(v);
    Object.assign(p, { pitch: (-Math.PI / 2) * k, rise: -FLAT * k + Math.sin(Math.min(1, v * 3.4) * Math.PI) * 0.3,
      ahead: -0.25 * k, nod: 0.3 * k });
    step(p, L, 0.06, 0.3 * k * (1 - v), 0.17 + 0.2 * k * (1 - v));
    step(p, R, -0.06, 0.12 * k, -0.17 + 0.2 * k);
    both(p, 0.6, 1.2, 0.02);
    ease(p, k);
  },
  daze(p, v, t) {
    const k = FAR(v);
    Object.assign(p, { sway: sway(t, 0.9) * 0.3 * k, lean: 0.1 + sway(t, 0.9, -1, 1, 0.25) * 0.2 * k, ahead: -0.2 * k,
      look: sway(t, 0.7) * 0.6 * k, tilt: sway(t, 0.9) * 0.3 * k, nod: 0.1 });
    both(p, 0.28, 0.95, 0.16);
    ease(p, k);
  },
  // Right on top of the head: down they go, like a nail.
  crown(p, v) {
    const k = HIT(v);
    p.drop = 0.075 + 0.36 * k;
    Object.assign(p, { nod: 0.5 * k, lean: 0.1 + 0.2 * k });
    both(p, 0.13, 1.6 - 0.36 * k, 0.05, 0.8);
    ease(p, k);
  },
  // Something in the eyes.
  face(p, v, t) {
    const k = FAR(v);
    Object.assign(p, { lean: 0.1 - 0.25 * k, ahead: -0.4 * k, look: sway(t, 0.32) * 0.5 * k, nod: -0.2 * k,
      sway: sway(t, 0.8) * 0.14 * k });
    both(p, 0.06, 1.55, 0.2, 0.9);
    ease(p, k);
  },
  // Far too loud.
  ears(p, v, t) {
    const k = FAR(v);
    Object.assign(p, { drop: 0.075 + 0.2 * k, lean: 0.1 + 0.25 * k, nod: 0.35 * k, ahead: -0.35 * k,
      look: sway(t, 0.16) * 0.12 * k });
    both(p, 0.13, 1.44, 0.02, 1.2);
    ease(p, k);
  },
  // Up, right over backwards, and back on their feet.
  launch(p, v) {
    const air = Math.min(1, v / 0.72);
    Object.assign(p, { rise: Math.sin(air * Math.PI) * 1.15, pitch: -TAU * track(0, 0, 0.72, 1, 1, 1)(v),
      ahead: -0.8 * FAR(v) });
    for (const side of [L, R]) step(p, side, 0, 0.25 * Math.sin(air * Math.PI), 0.15);
    both(p, 0.45, 1.2, 0.3);
    ease(p, FAR(v));
  },
  // Reeled in, and not let go until it has hurt.
  pulled(p, v) {
    const k = FAR(v);
    Object.assign(p, { ahead: 0.55 * k, lean: 0.1 + 0.4 * HIT(v), nod: -0.4 * k, drop: 0.12 });
    both(p, 0.2, 1.05, 0.1);
    ease(p, k);
  },
};

/** Over somebody's shoulder and onto their back on the far side, from the start of the move: `u` is its time. */
export function thrown(p, u) {
  const k = track(0, 0, 0.3, 0, 0.62, 1, 1, 1)(u);
  const up = track(0, 0, 0.74, 0, 0.92, 1, 1, 1)(u);
  p.swaps = true;
  p.ahead = mix(1.85 * k, 1.5, up);
  p.pitch = Math.PI * (1.5 * k + 0.5 * up);
  p.rise = Math.sin(k * Math.PI) * 0.75 - FLAT * k * (1 - up);
  p.turn = Math.PI * track(0, 0, 0.84, 0, 1, 1)(u);
  hand(p, L, 0.3, 1.75, 0.2);
  hand(p, R, -0.3, 1.75, 0.2);
  ease(p, track(0, 0, 0.3, 1, 0.8, 1, 1, 0)(u));
}

/** Ways of not being there. These run over the whole move, `w` from 0 to 1 about the moment it would have landed. */
export const DODGE = {
  block(p, w) {
    const k = EARLY(w);
    hand(p, L, 0.09, 1.5, 0.27, 0.5);
    hand(p, R, -0.05, 1.46, 0.24, 0.5);
    ease(p, k);
    Object.assign(p, { twist: -0.1, nod: 0.25 * k, lean: 0.12, ahead: -0.12 * k });
  },
  duck(p, w) {
    const k = EARLY(w);
    Object.assign(p, { drop: 0.075 + 0.36 * k, lean: 0.1 + 0.42 * k, nod: -0.25 * k, sway: 0.16 * k });
  },
  slip(p, w) {
    const k = EARLY(w);
    Object.assign(p, { ahead: -0.55 * k, lean: 0.1 - 0.3 * k, nod: 0.12 * k, twist: -0.45 });
  },
  jump(p, w) {
    const k = EARLY(w);
    p.rise = 0.5 * k;
    for (const side of [L, R]) step(p, side, 0, 0.22 * k, 0);
  },
};

const DOWN = track(0, 0, 0.09, 1, 0.68, 1, 0.86, 0, 1, 0);
/** The one they do not get up from quickly. `w` runs from 0, when it lands, to 1,
  when they have dusted themselves off. */
export function knockout(p, w, t) {
  const k = DOWN(w);
  Object.assign(p, { pitch: (-Math.PI / 2) * k, ahead: -0.7 * track(0, 0, 0.12, 1, 0.8, 1, 1, 0)(w), nod: 0.15 * k,
    rise: -FLAT * k + Math.sin(Math.min(1, w / 0.09) * Math.PI) * 0.45, look: w > 0.2 ? sway(t, 1.4) * 0.3 * k : 0 });
  const twitch = w > 0.12 && w < 0.6 ? Math.max(0, sway(t, 1.1)) * 0.1 : 0;
  step(p, L, 0.12, 0.06 * k + twitch, 0.1);
  step(p, R, -0.12, 0, -0.05);
  both(p, 0.55, 1.45, 0.04);
  ease(p, Math.max(k, 0));
  if (w > 0.8) { // brushing off the dust
    const dust = track(0.8, 0, 0.88, 1, 0.95, 1, 1, 0)(w);
    hand(p, L, 0.16, 1.05 + sway(t, 0.3) * 0.1, 0.24);
    hand(p, R, -0.16, 1.05 - sway(t, 0.3) * 0.1, 0.24);
    ease(p, dust);
    p.nod = 0.4 * dust;
  }
}
