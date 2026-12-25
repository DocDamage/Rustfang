// Skidrift is never still and never square. He runs on his toes, stops sideways, and would like you to hurry up.
import { RIG_SKIDRIFT as RIG } from '../../config/rigs/skidrift.js';
import { AT, pose } from '../pose.js';
import { ATTACKS } from '../skidrift/attack-poses.js';
import { climb } from '../skidrift/climb-poses.js';
import { finish } from '../skidrift/finish-poses.js';
import { GUARD, reaching } from '../skidrift/guard.js';
import { SUPER_POSES } from '../skidrift/super-poses.js';
import { createStyle } from './style.js';

// Arm out, finger level with your face, the other hand on his hip.
const SHOW_OFF = reaching({
  hip: [0.08, -0.06, 0], hipRot: [0, -0.35, 0.08], chest: [-0.06, -0.25, -0.06], head: [-0.12, 0.5],
  left: [0.5, 3.35, 1.55], right: [-0.72, 2.2, 0.15], elbowL: 0.1, elbowR: 1.5,
  footL: [0.3, 0, 0.45, 0], footR: [-0.26, 0.02, -0.4, 0.2], plant: 1,
});

// Shrugs. It is not his fault that you are like this.
const NECK_ROLL = reaching({
  hip: [0, -0.12, 0], hipRot: [-0.04, 0.1, 0], chest: [-0.08, 0.08, 0.1], head: [0.02, -0.3],
  left: [1.25, 2.9, 0.75], right: [-1.25, 2.9, 0.75], elbowL: 0.1, elbowR: 0.1,
}, GUARD);

// Toes only, arms swept straight back out of the wind.
const RUN = reaching({
  hip: [0, -0.4, 0.1], hipRot: [0.42, 0, 0], chest: [0.3, 0, 0], head: [-0.45, 0],
  left: [0.75, 2.1, -0.55], right: [-0.75, 2.1, -0.55], elbowL: 0.2, elbowR: 0.2, plant: 1,
});

const DASH = reaching({
  hip: [0, -0.7, 0.35], hipRot: [0.7, -0.25, 0], chest: [0.2, -0.15, 0], head: [-0.6, 0.3],
  left: [0.55, 2.0, 1.9], right: [-0.8, 1.7, -1.0], elbowL: 0.1, elbowR: 0.1, jetL: 1, jetR: 0.6,
  footL: [0.22, 0.05, 0.95, -0.1], footR: [-0.2, 0.25, -1.3, 1.0], plant: 0,
});

const CROUCH = reaching({
  hip: [0, -0.95, -0.15], hipRot: [0.5, 0, 0], chest: [0.35, 0, 0], head: [-0.5, 0],
  left: [0.8, 0.9, 0.9], right: [-0.95, 1.7, -0.7], elbowL: 0.3, elbowR: 0.3,
}, GUARD);

const RISE = reaching({
  hip: [0, 0.05, 0], hipRot: [0.0, -0.2, 0], chest: [-0.1, -0.1, 0], head: [-0.2, 0.2],
  left: [0.8, 4.4, 0.5], right: [-0.95, 2.3, -0.5], elbowL: 0.2, elbowR: 0.3, jetL: 0.4, jetR: 0.4,
  footL: [0.2, 0.85, 0.4, 0.3], footR: [-0.2, 0.05, -0.45, 0.9], plant: 0,
});

const LEAP = reaching({
  hip: [0, 0.05, 0], hipRot: [0.5, 0, 0], chest: [0.0, 0, 0], head: [-0.45, 0],
  left: [0.6, 2.1, -0.7], right: [-0.6, 2.1, -0.7], elbowL: 0.1, elbowR: 0.1, jetL: 1, jetR: 1,
  footL: [0.18, 0.4, -0.7, 1.0], footR: [-0.18, 0.95, 0.35, 0.3], plant: 0,
});

// Arms out like a tightrope walker, one knee high.
const FALL = reaching({
  hip: [0, 0, 0], hipRot: [0.1, 0.2, 0], chest: [0.12, 0, 0], head: [0.3, 0],
  left: [1.9, 3.5, 0.1], right: [-1.9, 3.5, 0.1], elbowL: 0.1, elbowR: 0.1,
  footL: [0.2, 0.95, 0.5, 0.1], footR: [-0.2, 0.1, -0.25, 0.6], plant: 0,
});

// Three points and a skid: he is already looking at where he is going next.
const HARD_LANDING = reaching({
  hip: [0, -1.2, 0], hipRot: [0.35, 0.3, 0], chest: [0.4, 0.2, 0], head: [-0.5, -0.2],
  left: [0.55, 0.35, 0.95], right: [-1.5, 2.2, -0.7], elbowL: 0.1, elbowR: 0.1,
  footL: [0.5, 0, 0.2, 0], footR: [-0.75, 0, -0.85, 0.3], plant: 0,
});

const SKID = reaching({
  hip: [0, -0.8, -0.3], hipRot: [-0.1, -1.0, -0.12], chest: [0.15, -0.2, -0.1], head: [0, 0.9],
  left: [1.5, 2.8, 0.7], right: [-0.8, 0.8, -0.8], elbowL: 0.1, elbowR: 0.1,
  footL: [0.25, 0, 1.15, -0.2], footR: [-0.25, 0, -0.45, 0.1], plant: 0,
});

const SLIDE = reaching({
  hip: [0, -1.55, 0], hipRot: [-0.7, -0.3, 0], chest: [0.4, 0, 0], head: [0.25, 0.3],
  left: [0.9, 1.6, 0.5], right: [-0.8, 0.45, -0.9], elbowL: 0.2, elbowR: 0.1,
  footL: [0.18, 0.12, 1.7, -0.3], footR: [-0.2, 0.4, 0.75, -0.2], plant: 0,
});

// Folded up between three wheels, with the big one outside.
const CURL = pose({
  hip: [0, 0, 0], hipRot: [0.3, 0, 0], chest: [1.8, 0, 0], head: [0.7, 0],
  handL: [0.5, -0.8, 0.7], handR: [-0.5, -0.8, 0.7], elbowL: 0.2, elbowR: 0.2,
  footL: [0.2, 0.9, 0.5, 0.2], footR: [-0.2, 0.9, 0.5, 0.2], plant: 0,
});

/** Taps his foot, and drums his fingers on nothing. */
function tap(out, time, amount) {
  const beat = Math.max(0, Math.sin(time * 13));
  out[AT.footL + 3] -= beat * 0.35 * amount;
  out[AT.handL + 1] += beat * 0.06 * amount;
  out[AT.head + 1] += Math.sin(time * 1.3) * 0.25 * amount;
}

export const STYLE = createStyle('skidrift', RIG, {
  climbBack: 0.35,
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
  base: { GUARD, SHOW_OFF, NECK_ROLL, RUN, DASH, CROUCH, RISE, LEAP, FALL, HARD_LANDING, SKID, SLIDE, CURL },
  gait: { bounce: 0.24, hips: 0.14, lean: 0.4, twist: 0.3, roll: 0.04, arms: 0.22, lift: 0.5 },
  idle: { pace: 8.2, bob: 0.06, sway: 0.06, beat: tap },
});
