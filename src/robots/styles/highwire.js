// Weight on the back foot, hooks held wide like a balancing pole, and never two cuts from the same side.
import { RIG } from '../../config/rigs/highwire.js';
import { execution, plunge } from '../../vehicles/polar/kata.js';
import { AT, pose } from '../pose.js';
import { strikes } from '../strikes.js';
import { createStyle } from './style.js';

const GUARD = pose({
  hip: [0, -0.12, 0], hipRot: [0.02, -0.1, 0], chest: [0.02, 0.12, 0], head: [0.06, -0.08],
  handL: [1.5, -0.62, 0.3], handR: [-1.46, -0.72, 0.24], elbowL: 0.2, elbowR: 0.24,
  footL: [0.34, 0, 0.46, 0], footR: [-0.3, 0, -0.48, 0], plant: 1,
});
const cross = { handL: [-0.2, 0.36, 1.12], handR: [0.18, 0.62, 1.2] };
const wide = { handL: [1.72, 0.94, 0.1], handR: [-1.72, 0.94, 0.1] };
const reap = { handL: [0.36, 0.1, 1.86], handR: [-0.62, 0.5, 1.5] };
const trail = { handL: [1.4, -0.5, -0.9], handR: [-1.4, -0.5, -0.9] };

const attacks = strikes(GUARD, {
  jab: [{ handL: [1.24, 0.6, 0.2], chest: [0, 0.4, 0] }, { ...reap, handR: [-1.3, -0.3, 0.2] }, wide],
  straight: [
    { ...wide, chest: [-0.14, -0.7, 0] },
    { ...cross, hip: [0, -0.24, 0.5], chest: [0.18, 0.44, 0] }, trail,
  ],
  uppercut: [
    { handR: [-1.2, -1.2, 0.1], chest: [0.3, -0.56, 0], hip: [0, -0.56, -0.1] },
    { handR: [-0.4, 1.56, 1.2], chest: [-0.18, 0.5, 0], hip: [0, 0.12, 0.3] }, wide,
  ],
  sweep: [
    { ...cross, chest: [0.4, 0.3, 0] },
    { ...wide, hip: [0, -0.62, 0.7], chest: [0.44, 0, 0], jetL: 1, jetR: 1 }, { ...trail, hip: [0, -0.2, 0.3] },
  ],
  fallingSlam: plunge(GUARD, wide, reap, trail),
});

/** The pole dips one way, then a little too far the other. */
function balance(out, t, amount) {
  const tilt = (Math.sin(t * 1.3) + 0.4 * Math.sin(t * 3.1)) * amount;
  out[AT.handL + 1] += tilt * 0.26;
  out[AT.handR + 1] -= tilt * 0.26;
  out[AT.chest + 2] += tilt * 0.07;
  out[AT.head + 1] -= tilt * 0.12;
}

const SHOW_OFF = pose(wide, GUARD);
const BRACE = pose({ ...cross, chest: [0.04, -0.2, 0] }, GUARD);
const DASH = pose({ ...trail, chest: [0.6, 0, 0], hip: [0, -0.4, 0.36] }, GUARD);
const HOVER = pose({ ...wide, footL: [0.2, 0.24, 0.1, 0.5], footR: [-0.2, 0.4, -0.3, 0.7], plant: 0 }, GUARD);
export const STYLE = createStyle('highwire', RIG, {
  base: { GUARD, SHOW_OFF, BRACE, DASH, HOVER }, attacks, climbBack: 0.18,
  finish: execution([GUARD, attacks.jab.hit, attacks.sweep.hit, SHOW_OFF, BRACE, attacks.straight.hit], 0.69),
  gait: { bounce: 0.1, twist: 0.17, lift: 0.6, arms: 0.3, roll: 0.04 },
  idle: { pace: 1.3, bob: 0.03, sway: 0.07, beat: balance },
});
