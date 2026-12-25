// Sawtooth is a duellist: side-on, saw out in front, spare hand curled up behind, never quite still.
import { RIG_SAWTOOTH } from '../../config/rigs/sawtooth.js';
import { AT, pose } from '../pose.js';
import { ATTACKS } from '../sawtooth/attack-poses.js';
import { climb } from '../sawtooth/climb-poses.js';
import { finish } from '../sawtooth/finish-poses.js';
import { GUARD } from '../sawtooth/guard.js';
import { SUPER_POSES } from '../sawtooth/super-poses.js';
import { createStyle } from './style.js';

// The salute: blade upright before the mask.
const SHOW_OFF = pose({
  hip: [0, -0.04, 0], hipRot: [0, 0.3, 0], chest: [-0.06, 0.1, 0], head: [0.12, -0.1],
  handR: [-0.5, 0.52, 0.86], elbowR: -0.2, handL: [1.15, -0.62, -0.5], elbowL: 0.5,
}, GUARD);

// Flicks the chips off the bar with a low sweep.
const NECK_ROLL = pose({
  hipRot: [0.02, 0.24, 0], chest: [0, 0.1, 0.05], head: [-0.05, 0.4], handR: [-1.7, -0.3, 0.55], elbowR: 0.1,
  handL: [0.95, -0.5, 0.35], elbowL: 0.7,
}, GUARD);

// Long, low and leaning, with the saw streaming out behind.
const RUN = pose({
  hip: [0, -0.44, 0.12], hipRot: [0.3, 0, 0], chest: [0.36, 0, 0], head: [-0.06, 0],
  handL: [0.72, -0.34, 0.66], handR: [-1.12, -0.6, -0.92], elbowL: 0.15, elbowR: 0.1, plant: 1,
});

// Coming in hot: one hip dropped, saw thrown wide for balance.
const SKID = pose({
  hip: [0, -0.72, -0.24], hipRot: [-0.16, 0.95, 0.12], chest: [0.12, 0.2, 0.08], head: [0.05, -0.3],
  handL: [1.4, 0.9, -0.5], handR: [-1.75, 0.35, 0.4], elbowL: 0.3, elbowR: 0.2,
  footL: [0.34, 0.02, -0.95, 0.2], footR: [-0.3, 0.02, 1.15, -0.3], plant: 0,
});

// A full lunge.
const DASH = pose({
  hip: [0, -0.68, 0.4], hipRot: [0.3, 0.8, 0], chest: [0.06, 0.26, 0], head: [-0.05, -0.1],
  handL: [1.75, 0.12, -0.75], handR: [-2.1, 0.3, 0.84], elbowL: 0.1, elbowR: -0.2, jetL: 1, jetR: 0.3,
  footL: [0.26, 0.1, -1.1, 0.65], footR: [-0.2, 0.06, 1.28, -0.12], plant: 0,
});

// Coiled right down with the saw drawn back behind the shoulder.
const CROUCH = pose({
  hip: [0, -0.95, -0.12], hipRot: [0.42, 0.3, 0], chest: [0.4, 0.1, 0], head: [-0.25, 0],
  handL: [0.9, -0.5, 0.75], handR: [-1.35, 0.1, -0.85], elbowL: 0.4, elbowR: 0.4,
}, GUARD);

const RISE = pose({
  hip: [0, 0.05, 0], hipRot: [0.1, 0.3, 0], chest: [-0.14, 0.1, 0], head: [-0.15, -0.1],
  handL: [1.15, -0.72, -0.35], handR: [-0.95, 1.5, 0.75], elbowL: 0.3, elbowR: 0.1, jetL: 0.35,
  footL: [0.2, 0.12, -0.55, 0.9], footR: [-0.24, 0.95, 0.42, 0.45], plant: 0,
});

// A charged leap: he goes up like a thrown javelin.
const LEAP = pose({
  hip: [0, 0.08, 0], hipRot: [0.5, 0.2, 0], chest: [-0.05, 0.12, 0], head: [-0.4, 0],
  handL: [0.85, -1.05, -0.5], handR: [-0.8, 1.72, 0.72], elbowL: 0.1, elbowR: 0, jetL: 1, jetR: 1,
  footL: [0.18, 0.3, -0.95, 1.05], footR: [-0.2, 0.5, -0.5, 1.0], plant: 0,
});

// Knees up, arms spread, saw cocked for the way down.
const FALL = pose({
  hip: [0, 0, 0], hipRot: [0.16, 0.34, 0], chest: [0.16, 0.1, 0], head: [0.28, -0.1],
  handL: [1.75, 0.95, -0.1], handR: [-1.6, 1.15, 0.1], elbowL: 0.4, elbowR: 0.4,
  footL: [0.28, 0.42, -0.5, 0.5], footR: [-0.26, 0.85, 0.55, -0.15], plant: 0,
});

// Down on one knee and the empty hand, blade swept up and back out of the dirt.
const HARD_LANDING = pose({
  hip: [0, -1.15, -0.05], hipRot: [0.4, 0.2, 0], chest: [0.55, -0.3, 0], head: [-0.35, 0],
  handL: [0.5, -0.8, 1.05], handR: [-1.6, 0.85, -0.5], elbowL: 0.2, elbowR: 0.6,
  footL: [0.42, 0, -0.7, 0.55], footR: [-0.4, 0, 0.66, 0], plant: 0,
});

// On the blades: the wheels stand just proud of his soles. Folded low like a speed skater, with the saw held out
// behind for a rudder.
const SKATE = pose({
  hip: [0, -0.7, -0.05], hipRot: [0.4, 0, 0], chest: [0.3, 0.12, 0], head: [-0.5, 0],
  handL: [0.95, -0.3, 0.35], handR: [-1.45, -0.2, -0.75], elbowL: 0.4, elbowR: 0.25,
  footL: [0.36, 0.05, 0.25, 0], footR: [-0.36, 0.05, -0.25, 0], plant: 0, jetL: 0.2, jetR: 0.2,
});

/** Draws a small circle in the air with the tip of the saw. */
function flourish(out, time, amount) {
  out[AT.handR] += Math.sin(time * 11) * 0.16 * amount;
  out[AT.handR + 1] += Math.cos(time * 11) * 0.16 * amount;
}

export const STYLE = createStyle('sawtooth', RIG_SAWTOOTH, {
  base: { GUARD, SHOW_OFF, NECK_ROLL, RUN, SKID, DASH, CROUCH, RISE, LEAP, FALL, HARD_LANDING, SKATE },
  gait: { bounce: 0.2, hips: 0.1, lean: 0.34, twist: 0.4, roll: 0.05, arms: 0.36, lift: 0.3 },
  idle: { pace: 7.4, bob: 0.075, sway: 0.04, beat: flourish },
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
});
