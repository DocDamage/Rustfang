// Grease Trap carries himself like the biggest gorilla in the kitchen: knuckles down, belly out, nobody's friend.
import { RIG_GREASETRAP as RIG } from '../../config/rigs/greasetrap.js';
import { ATTACKS } from '../greasetrap/attack-poses.js';
import { climb } from '../greasetrap/climb-poses.js';
import { finish } from '../greasetrap/finish-poses.js';
import { GUARD, reaching } from '../greasetrap/reaching.js';
import { SUPER_POSES } from '../greasetrap/super-poses.js';
import { AT, pose } from '../pose.js';
import { createStyle } from './style.js';

// Up on his hind legs, ready to pound his chest.
const SHOW_OFF = reaching({
  hip: [0, 0.02, -0.1], hipRot: [-0.06, 0, 0], chest: [-0.1, 0, 0], head: [-0.3, 0],
  left: [0.62, 2.95, 1.5], right: [-0.62, 2.95, 1.5], elbowL: 1.5, elbowR: 1.5, plant: 1,
});

// A good long scratch.
const NECK_ROLL = reaching({
  hip: [0.06, -0.16, -0.3], hipRot: [0.3, 0.1, 0.05], chest: [0.22, -0.1, 0.06], head: [0.1, 0.1],
  left: [1.55, 0.78, 1.25], right: [-0.95, 3.6, 1.2], elbowL: 0.5, elbowR: 1.6, plant: 1,
});

const RUN = reaching({
  hip: [0, -0.16, -0.25], hipRot: [0.46, 0, 0], chest: [0.3, 0, 0], head: [0.04, 0],
  left: [1.3, 0.3, 1.7], right: [-1.3, 0.3, 1.7], elbowL: 0.5, elbowR: 0.5, plant: 1,
});

const DASH = reaching({
  hip: [0, -0.3, 0.1], hipRot: [0.75, 0, 0], chest: [0.35, 0, 0], head: [-0.12, 0],
  left: [0.95, 1.7, 2.9], right: [-0.95, 1.9, 2.9], elbowL: 0.7, elbowR: 0.7, jetL: 1, jetR: 1,
  footL: [0.6, 0.5, -1.0, 0.8], footR: [-0.6, 0.35, -1.15, 0.9], plant: 0,
});

const CROUCH = reaching({
  hip: [0, -0.46, -0.4], hipRot: [0.45, 0, 0], chest: [0.5, 0, 0], head: [-0.2, 0],
  left: [1.7, 0.78, 1.5], right: [-1.7, 0.78, 1.5], elbowL: 0.9, elbowR: 0.9, plant: 1,
});

const RISE = reaching({
  hip: [0, 0.05, 0], hipRot: [0.1, 0, 0], chest: [0.05, 0, 0], head: [-0.2, 0],
  left: [1.75, 4.3, 0.9], right: [-1.75, 4.3, 0.9], elbowL: 0.5, elbowR: 0.5, jetL: 0.4, jetR: 0.4,
  footL: [0.7, 0.35, -0.15, 0.7], footR: [-0.7, 0.2, -0.45, 0.8], plant: 0,
});

// Fists first, like something thrown through a wall.
const LEAP = reaching({
  hip: [0, 0.05, 0], hipRot: [0.85, 0, 0], chest: [0.25, 0, 0], head: [-0.45, 0],
  left: [0.95, 2.9, 3.0], right: [-0.95, 2.9, 3.0], elbowL: 0.6, elbowR: 0.6, jetL: 1, jetR: 1,
  footL: [0.55, 0.75, -1.0, 1.0], footR: [-0.55, 0.6, -1.15, 1.0], plant: 0,
});

// Both fists over his head, ready to come down with him.
const FALL = reaching({
  hip: [0, 0, 0], hipRot: [0.24, 0, 0], chest: [0.16, 0, 0], head: [0.2, 0],
  left: [1.5, 4.2, 1.3], right: [-1.5, 4.2, 1.3], elbowL: 1.1, elbowR: 1.1,
  footL: [0.85, 0.42, 0.35, -0.3], footR: [-0.85, 0.5, 0.15, -0.2], plant: 0,
});

const HARD_LANDING = reaching({
  hip: [0, -0.44, -0.35], hipRot: [0.45, 0, 0], chest: [0.58, 0, 0], head: [-0.35, 0],
  left: [1.25, 0.78, 1.75], right: [-1.25, 0.78, 1.75], elbowL: 1.4, elbowR: 1.4,
  footL: [0.95, 0, -0.1, 0], footR: [-0.95, 0, -0.1, 0], plant: 0,
});

// Heels and knuckles ploughing up the road.
const SKID = reaching({
  hip: [0, -0.14, -0.5], hipRot: [0.12, -0.35, 0], chest: [0.3, 0.2, 0], head: [0, 0.15],
  left: [1.5, 0.8, 1.35], right: [-1.7, 0.8, 0.6], elbowL: 0.8, elbowR: 0.8,
  footL: [0.8, 0.02, 0.7, -0.22], footR: [-0.85, 0.02, 0.4, -0.2], plant: 0,
});

// Down on his belly with the grille throwing sparks, fists out in front to clear the way.
const SLIDE = reaching({
  hip: [0, -0.13, -0.7], hipRot: [1.3, 0, 0], chest: [0.12, 0, 0], head: [-0.85, 0],
  left: [1.3, 1.05, 2.6], right: [-1.3, 1.05, 2.6], elbowL: 0.7, elbowR: 0.7,
  footL: [0.7, 0.95, -1.9, 1.3], footR: [-0.7, 0.8, -2.0, 1.4], plant: 0,
});

// Tucked into the meatball: everything pulled in behind the armour, the ball resting on the ground.
const CURL = pose({
  hip: [0, 0, 0], hipRot: [0, 0, 0], chest: [2.3, 0, 0], head: [0.5, 0],
  handL: [0.5, -0.3, 0.75], handR: [-0.5, -0.3, 0.75], elbowL: 0.1, elbowR: 0.1,
  footL: [0.42, 0.75, 0.5, 0.2], footR: [-0.42, 0.75, 0.5, 0.2], plant: 0,
});

/** Left, right, left, right on the oven door. */
function poundChest(out, time, amount) {
  const beat = Math.sin(time * 17);
  out[AT.handL + 2] += Math.max(0, beat) * 0.75 * amount;
  out[AT.handR + 2] += Math.max(0, -beat) * 0.75 * amount;
  out[AT.handL + 1] += Math.max(0, beat) * 0.2 * amount;
  out[AT.handR + 1] += Math.max(0, -beat) * 0.2 * amount;
  out[AT.chest + 1] += beat * 0.07 * amount;
}

export const STYLE = createStyle('greasetrap', RIG, {
  climbBack: 0.95, // keeps his underbite and his belly out of the brickwork
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
  base: { GUARD, SHOW_OFF, NECK_ROLL, RUN, DASH, CROUCH, RISE, LEAP, FALL, HARD_LANDING, SKID, SLIDE, CURL },
  gait: { knuckles: true, bounce: 0.3, hips: 0.38, lean: 0.08, twist: 0.12, roll: 0.09, arms: 1.05, lift: 1.3 },
  idle: { pace: 2.4, bob: 0.045, sway: 0.05, beat: poundChest },
});
