// Blacktop moves when there is a reason to. The rest of the time he stands there, which people find worse.
import { RIG_BLACKTOP as RIG } from '../../config/rigs/blacktop.js';
import { ATTACKS } from '../blacktop/attack-poses.js';
import { climb } from '../blacktop/climb-poses.js';
import { finish } from '../blacktop/finish-poses.js';
import { GUARD, reaching } from '../blacktop/guard.js';
import { SUPER_POSES } from '../blacktop/super-poses.js';
import { AT, pose } from '../pose.js';
import { createStyle } from './style.js';

// Turns his back, looks over one shoulder. That was the celebration.
const SHOW_OFF = reaching({
  hip: [0, -0.06, 0], hipRot: [0, -1.0, 0], chest: [-0.03, -0.5, 0], head: [0.06, 1.35],
  left: [0.95, 2.3, 0.1], right: [-0.3, 2.45, 0.7], elbowL: 0.6, elbowR: 0.4,
  footL: [0.22, 0, 0.3, 0], footR: [-0.26, 0, -0.3, 0], plant: 1,
});

// Straightens a cuff.
const NECK_ROLL = reaching({
  hip: [0, -0.08, 0], hipRot: [0.02, -0.2, 0], chest: [0.06, 0, 0], head: [0.28, 0.25],
  left: [0.35, 3.0, 1.0], right: [0.12, 2.75, 1.05], elbowL: 0.9, elbowR: 0.8,
}, GUARD);

// Level, low, one hand on the scabbard so that it does not knock.
const RUN = reaching({
  hip: [0, -0.42, 0.05], hipRot: [0.36, 0, 0], chest: [0.16, 0, 0], head: [-0.38, 0],
  left: [0.72, 2.05, 0.35], right: [-0.7, 2.2, 0.2], elbowL: 0.8, elbowR: 0.5, plant: 1,
});

const DASH = reaching({
  hip: [0, -0.72, 0.4], hipRot: [0.55, -0.6, 0], chest: [0.1, -0.25, 0], head: [-0.45, 0.75],
  left: [0.7, 1.95, 0.5], right: [0.0, 2.0, 1.2], elbowL: 0.9, elbowR: 0.5, jetL: 0.8, jetR: 0.8,
  footL: [0.24, 0.03, 1.05, -0.1], footR: [-0.24, 0.12, -1.25, 0.8], plant: 0,
});

const CROUCH = reaching({
  hip: [0, -0.95, -0.1], hipRot: [0.38, -0.3, 0], chest: [0.18, 0, 0], head: [-0.4, 0.3],
  left: [0.72, 1.6, 0.45], right: [0.0, 1.65, 1.05], elbowL: 0.8, elbowR: 0.5,
}, GUARD);

const RISE = reaching({
  hip: [0, 0.05, 0], hipRot: [0.05, -0.1, 0], chest: [0.02, 0, 0], head: [-0.2, 0.1],
  left: [0.8, 2.4, 0.4], right: [-0.75, 2.6, 0.2], elbowL: 0.7, elbowR: 0.5, jetL: 0.3, jetR: 0.3,
  footL: [0.26, 0.6, 0.35, 0.3], footR: [-0.26, 0.05, -0.3, 0.9], plant: 0,
});

const LEAP = reaching({
  hip: [0, 0.05, 0], hipRot: [0.42, 0, 0], chest: [0.08, 0, 0], head: [-0.45, 0],
  left: [0.75, 2.2, 0.35], right: [-0.7, 2.2, -0.2], elbowL: 0.7, elbowR: 0.4, jetL: 0.8, jetR: 0.8,
  footL: [0.24, 0.85, 0.45, 0.3], footR: [-0.24, 0.25, -0.8, 1.0], plant: 0,
});

const FALL = reaching({
  hip: [0, 0, 0], hipRot: [0.02, -0.15, 0], chest: [0.1, 0, 0], head: [0.32, 0.1],
  left: [0.95, 2.7, 0.2], right: [-1.0, 3.0, 0.2], elbowL: 0.6, elbowR: 0.5,
  footL: [0.28, 0.55, 0.3, 0.0], footR: [-0.28, 0.15, -0.1, 0.4], plant: 0,
});

// One knee, one fist, head already up.
const HARD_LANDING = reaching({
  hip: [0, -1.15, 0], hipRot: [0.4, -0.2, 0], chest: [0.3, 0, 0], head: [-0.5, 0.2],
  left: [0.75, 1.5, 0.2], right: [-0.35, 0.45, 1.1], elbowL: 0.8, elbowR: 0.4,
  footL: [0.42, 0, 0.7, 0], footR: [-0.45, 0.05, -0.7, 0.8], plant: 0,
});

const SKID = reaching({
  hip: [0, -0.75, -0.3], hipRot: [0.0, -1.1, -0.06], chest: [0.12, -0.2, 0], head: [0, 1.2],
  left: [0.8, 1.9, 0.3], right: [-0.4, 1.7, 0.8], elbowL: 0.8, elbowR: 0.4,
  footL: [0.35, 0, 1.0, -0.1], footR: [-0.35, 0, -0.75, 0.1], plant: 0,
});

const SLIDE = reaching({
  hip: [0, -1.5, 0], hipRot: [-0.55, -0.25, 0], chest: [0.3, 0, 0], head: [0.25, 0.25],
  left: [0.75, 1.2, 0.2], right: [-0.8, 0.5, -0.7], elbowL: 0.7, elbowR: 0.2,
  footL: [0.22, 0.12, 1.6, -0.3], footR: [-0.22, 0.45, 0.8, -0.1], plant: 0,
});

const CURL = pose({
  hip: [0, 0, 0], hipRot: [0.3, 0, 0], chest: [1.5, 0, 0], head: [0.6, 0],
  handL: [0.5, -0.7, 0.6], handR: [-0.5, -0.7, 0.6], elbowL: 0.3, elbowR: 0.3,
  footL: [0.24, 0.9, 0.45, 0.2], footR: [-0.24, 0.9, 0.45, 0.2], plant: 0,
});

/** His thumb pushes the guard of the sword up a finger's width, and lets it click home again. All day. */
function click(out, time, amount) {
  const beat = Math.max(0, Math.sin(time * 1.9)) ** 12;
  out[AT.handL + 2] += beat * 0.1 * amount;
  out[AT.handR + 1] -= beat * 0.05 * amount;
  out[AT.head + 1] += Math.sin(time * 0.45) * 0.2 * amount;
}

export const STYLE = createStyle('blacktop', RIG, {
  climbBack: 0.2,
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
  base: { GUARD, SHOW_OFF, NECK_ROLL, RUN, DASH, CROUCH, RISE, LEAP, FALL, HARD_LANDING, SKID, SLIDE, CURL },
  gait: { bounce: 0.07, hips: 0.05, lean: 0.22, twist: 0.14, roll: 0, arms: 0.28, lift: 0.4 },
  idle: { pace: 2.3, bob: 0.028, sway: 0.03, beat: click },
});
