// Tombhaul stamps about as if the ground owed him money. Everything is a wind-up, and everything ends in a laugh.
import { RIG_TOMBHAUL as RIG } from '../../config/rigs/tombhaul.js';
import { AT, pose } from '../pose.js';
import { ATTACKS } from '../tombhaul/attack-poses.js';
import { climb } from '../tombhaul/climb-poses.js';
import { finish } from '../tombhaul/finish-poses.js';
import { GUARD, reaching } from '../tombhaul/guard.js';
import { SUPER_POSES } from '../tombhaul/super-poses.js';
import { createStyle } from './style.js';

// Fists on his hips and his head back: he has just thought of something funny.
const SHOW_OFF = reaching({
  hip: [0, 0.02, -0.05], hipRot: [-0.1, 0, 0], chest: [-0.14, 0, 0], head: [-0.4, 0],
  left: [1.35, 1.75, 0.35], right: [-1.35, 1.75, 0.35], elbowL: 1.6, elbowR: 1.6, plant: 1,
});

const NECK_ROLL = reaching({
  hip: [0.05, -0.14, -0.14], hipRot: [0.14, 0.12, 0.04], chest: [0.2, -0.16, 0.08], head: [0.05, 0.3],
  left: [0.5, 1.95, 1.7], right: [-0.45, 1.9, 1.65], elbowL: 1.2, elbowR: 1.2, plant: 1,
});

const RUN = reaching({
  hip: [0, -0.16, -0.05], hipRot: [0.32, 0, 0], chest: [0.26, 0, 0], head: [-0.24, 0],
  left: [1.5, 1.35, 1.2], right: [-1.5, 1.35, 1.2], elbowL: 0.9, elbowR: 0.9, plant: 1,
});

// A shoulder with a wheel on it goes first.
const DASH = reaching({
  hip: [0, -0.34, 0.3], hipRot: [0.55, -0.5, 0], chest: [0.3, -0.45, -0.1], head: [-0.3, 0.7],
  left: [1.1, 1.3, 1.6], right: [-1.6, 1.4, -0.4], elbowL: 1.0, elbowR: 0.8, jetL: 1, jetR: 1,
  footL: [0.75, 0.1, 0.6, 0], footR: [-0.75, 0.35, -1.1, 0.9], plant: 0,
});

const CROUCH = reaching({
  hip: [0, -0.62, -0.3], hipRot: [0.4, 0, 0], chest: [0.42, 0, 0], head: [-0.4, 0],
  left: [1.5, 0.62, 1.4], right: [-1.5, 0.62, 1.4], elbowL: 1.0, elbowR: 1.0, plant: 1,
});

const RISE = reaching({
  hip: [0, 0.05, 0], hipRot: [0.02, 0, 0], chest: [0.02, 0, 0], head: [-0.3, 0],
  left: [1.7, 2.2, 0.6], right: [-1.7, 2.2, 0.6], elbowL: 0.9, elbowR: 0.9, jetL: 0.4, jetR: 0.4,
  footL: [0.75, -0.05, -0.1, 0.8], footR: [-0.75, 0.15, -0.35, 0.9], plant: 0,
});

const LEAP = reaching({
  hip: [0, 0.05, 0], hipRot: [0.6, 0, 0], chest: [0.2, 0, 0], head: [-0.55, 0],
  left: [1.2, 2.7, 2.2], right: [-1.2, 2.7, 2.2], elbowL: 0.8, elbowR: 0.8, jetL: 1, jetR: 1,
  footL: [0.7, 0.6, -0.9, 1.0], footR: [-0.7, 0.45, -1.1, 1.1], plant: 0,
});

// Boots first. That is the whole idea.
const FALL = reaching({
  hip: [0, 0, 0], hipRot: [-0.12, 0, 0], chest: [0.24, 0, 0], head: [0.35, 0],
  left: [1.95, 2.7, 0.4], right: [-1.95, 2.7, 0.4], elbowL: 0.9, elbowR: 0.9,
  footL: [0.72, 0.5, 0.55, -0.5], footR: [-0.72, 0.4, 0.45, -0.4], plant: 0,
});

const HARD_LANDING = reaching({
  hip: [0, -0.66, -0.2], hipRot: [0.4, 0, 0], chest: [0.5, 0, 0], head: [-0.35, 0],
  left: [1.35, 0.55, 1.5], right: [-1.35, 0.55, 1.5], elbowL: 1.4, elbowR: 1.4,
  footL: [1.05, 0, 0.1, 0], footR: [-1.05, 0, 0.0, 0], plant: 0,
});

const SKID = reaching({
  hip: [0, -0.3, -0.45], hipRot: [-0.05, -0.4, 0.05], chest: [0.3, 0.2, 0], head: [-0.05, 0.2],
  left: [1.7, 1.2, 1.1], right: [-1.8, 0.7, 0.1], elbowL: 0.8, elbowR: 0.6,
  footL: [0.85, 0.02, 0.75, -0.25], footR: [-0.9, 0.02, 0.3, -0.2], plant: 0,
});

// On his back tyres, boots up, waving.
const SLIDE = reaching({
  hip: [0, -1.05, 0.1], hipRot: [-0.75, 0, 0], chest: [0.35, 0, 0], head: [0.45, 0],
  left: [1.8, 1.5, 0.3], right: [-1.8, 1.3, 0.3], elbowL: 0.6, elbowR: 0.6,
  footL: [0.6, 0.65, 1.45, -0.6], footR: [-0.6, 0.5, 1.6, -0.6], plant: 0,
});

// All four tyres outward and everything soft in the middle. It rolls.
const CURL = pose({
  hip: [0, 0, 0], hipRot: [0.2, 0, 0], chest: [1.9, 0, 0], head: [0.5, 0],
  handL: [0.7, -0.6, 0.9], handR: [-0.7, -0.6, 0.9], elbowL: 0.4, elbowR: 0.4,
  footL: [0.5, 0.8, 0.55, 0.2], footR: [-0.5, 0.8, 0.55, 0.2], plant: 0,
});

/** Both fists on the grille, one after the other, slower and heavier than he needs to. */
function thump(out, time, amount) {
  const beat = Math.sin(time * 9);
  const [left, right] = [Math.max(0, beat) ** 3, Math.max(0, -beat) ** 3];
  out[AT.handL + 2] -= left * 0.5 * amount;
  out[AT.handR + 2] -= right * 0.5 * amount;
  out[AT.chest] -= (left + right) * 0.1 * amount;
  out[AT.head] -= (left + right) * 0.16 * amount;
}

export const STYLE = createStyle('tombhaul', RIG, {
  climbBack: 0.55,
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
  base: { GUARD, SHOW_OFF, NECK_ROLL, RUN, DASH, CROUCH, RISE, LEAP, FALL, HARD_LANDING, SKID, SLIDE, CURL },
  gait: { bounce: 0.34, hips: 0.2, lean: 0.1, twist: 0.26, roll: 0.12, arms: 0.8, lift: 1.15 },
  idle: { pace: 3.1, bob: 0.06, sway: 0.09, beat: thump },
});
