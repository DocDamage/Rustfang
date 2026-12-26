// Skyreaver stands as if he were being painted: on his toes, chin up, one hand free to dismiss people with.
import { RIG_SKYREAVER as RIG } from '../../config/rigs/skyreaver.js';
import { AT, pose } from '../pose.js';
import { ATTACKS } from '../skyreaver/attack-poses.js';
import { climb } from '../skyreaver/climb-poses.js';
import { finish } from '../skyreaver/finish-poses.js';
import { GUARD, reaching } from '../skyreaver/guard.js';
import { SUPER_POSES } from '../skyreaver/super-poses.js';
import { createStyle } from './style.js';

// Arms and wings wide. This is where people usually clap.
const SHOW_OFF = reaching({
  hip: [0, 0.06, -0.02], hipRot: [-0.08, 0, 0], chest: [-0.2, 0, 0], head: [-0.1, 0],
  left: [1.9, 4.5, 0.1], right: [-1.8, 4.2, 0.1], elbowL: 0.3, elbowR: 0.3, plant: 1,
});

// A bow, very low and very slow, and not meant kindly.
const NECK_ROLL = reaching({
  hip: [0, -0.18, -0.25], hipRot: [0.5, 0, 0], chest: [0.45, 0, 0], head: [-0.2, 0.15],
  left: [0.2, 2.4, 1.0], right: [-1.8, 3.1, -0.5], elbowL: 0.6, elbowR: 0.3, plant: 1,
});

const RUN = reaching({
  hip: [0, -0.2, 0.05], hipRot: [0.42, 0, 0], chest: [0.12, 0, 0], head: [-0.35, 0],
  left: [1.2, 2.6, -0.8], right: [-1.2, 2.6, -0.7], elbowL: 0.5, elbowR: 0.5, plant: 1,
});

const DASH = reaching({
  hip: [0, -0.2, 0.35], hipRot: [0.85, 0, 0], chest: [0.1, 0, 0], head: [-0.7, 0],
  left: [1.3, 2.4, -0.9], right: [-1.2, 2.3, -0.8], elbowL: 0.3, elbowR: 0.3, jetL: 1.3, jetR: 1.3,
  footL: [0.2, 0.45, -0.9, 1.0], footR: [-0.2, 0.7, -1.3, 1.2], plant: 0,
});

const CROUCH = reaching({
  hip: [0, -0.85, -0.2], hipRot: [0.45, 0, 0], chest: [0.3, 0, 0], head: [-0.5, 0],
  left: [1.1, 1.6, -0.4], right: [-1.2, 1.7, -0.3], elbowL: 0.6, elbowR: 0.6, plant: 1,
});

const RISE = reaching({
  hip: [0, 0.05, 0], hipRot: [-0.04, 0, 0], chest: [-0.1, 0, 0], head: [-0.25, 0],
  left: [1.4, 2.9, -0.5], right: [-1.3, 2.9, -0.4], elbowL: 0.3, elbowR: 0.3, jetL: 0.6, jetR: 0.6,
  footL: [0.18, 0.85, 0.35, 0.7], footR: [-0.15, 0.05, -0.2, 1.1], plant: 0,
});

const LEAP = reaching({
  hip: [0, 0.05, 0], hipRot: [0.55, 0, 0], chest: [0.05, 0, 0], head: [-0.55, 0],
  left: [1.7, 3.2, -0.6], right: [-1.2, 3.0, 1.2], elbowL: 0.3, elbowR: 0.4, jetL: 1.2, jetR: 1.2,
  footL: [0.2, 0.5, -0.8, 1.1], footR: [-0.2, 0.7, -1.2, 1.2], plant: 0,
});

// Coming down like somebody descending a staircase.
const FALL = reaching({
  hip: [0, 0.05, 0], hipRot: [-0.06, 0, 0], chest: [0.02, 0, 0], head: [0.35, 0],
  left: [1.8, 4.0, 0.1], right: [-1.7, 3.8, 0.1], elbowL: 0.3, elbowR: 0.3, jetL: 0.35, jetR: 0.35,
  footL: [0.2, 0.75, 0.4, 0.5], footR: [-0.12, 0.05, 0.0, 0.7], plant: 0,
});

// The gear his jets are for: still, upright, one leg crossed behind the other. Smug.
const HOVER = reaching({
  hip: [0, 0.1, 0], hipRot: [-0.05, 0, 0], chest: [-0.08, 0, 0], head: [0.25, 0],
  left: [0.35, 3.1, 0.75], right: [-1.5, 3.0, 0.1], elbowL: 0.9, elbowR: 0.4, jetL: 0.5, jetR: 0.5,
  footL: [0.16, 0.05, 0.05, 1.0], footR: [0.02, 0.35, -0.35, 1.2], plant: 0,
});

const HARD_LANDING = reaching({
  hip: [0, -1.0, 0], hipRot: [0.4, 0, 0], chest: [0.3, 0, 0], head: [-0.5, 0],
  left: [1.6, 3.0, -0.7], right: [-0.9, 1.2, 1.1], elbowL: 0.4, elbowR: 0.6,
  footL: [0.35, 0, 0.55, 0], footR: [-0.35, 0.1, -0.7, 0.8], plant: 0,
});

const SKID = reaching({
  hip: [0, -0.4, -0.35], hipRot: [-0.15, -0.5, 0.05], chest: [0.12, 0.2, 0], head: [0, 0.35],
  left: [1.3, 3.6, 0.7], right: [-1.5, 2.6, -0.5], elbowL: 0.4, elbowR: 0.4,
  footL: [0.3, 0.02, 0.95, -0.25], footR: [-0.35, 0.02, 0.1, -0.1], plant: 0,
});

// On one hip, the other leg out ahead, as if on a chaise longue.
const SLIDE = reaching({
  hip: [0, -1.65, 0], hipRot: [-0.6, -0.3, 0], chest: [0.15, 0, 0], head: [0.4, 0.3],
  left: [0.9, 1.7, 0.3], right: [-1.1, 1.0, -0.8], elbowL: 0.6, elbowR: 0.6,
  footL: [0.25, 0.35, 1.7, -0.6], footR: [-0.35, 0.15, 0.7, 0.2], plant: 0,
});

const CURL = pose({
  hip: [0, 0, 0], hipRot: [0.2, 0, 0], chest: [1.3, 0, 0], head: [0.6, 0],
  handL: [0.45, -0.7, 0.8], handR: [-0.45, -0.7, 0.8], elbowL: 0.4, elbowR: 0.4,
  footL: [0.22, 1.2, 0.5, 0.3], footR: [-0.22, 1.2, 0.5, 0.3], plant: 0,
});

/** Flicks something off his fingers. It was probably you. */
function dismiss(out, time, amount) {
  const beat = Math.max(0, Math.sin(time * 2.4)) ** 6;
  out[AT.handL] += beat * 0.55 * amount;
  out[AT.handL + 1] += beat * 0.2 * amount;
  out[AT.chest + 1] += beat * 0.12 * amount;
  out[AT.head + 1] += beat * 0.35 * amount;
  out[AT.head] -= beat * 0.12 * amount;
}

export const STYLE = createStyle('skyreaver', RIG, {
  climbBack: 0.35,
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
  base: { GUARD, SHOW_OFF, NECK_ROLL, RUN, DASH, CROUCH, RISE, LEAP, FALL, HOVER, HARD_LANDING, SKID, SLIDE, CURL },
  gait: { bounce: 0.24, hips: 0.1, lean: 0.14, twist: 0.2, roll: 0.04, arms: 0.35, lift: 1.1 },
  idle: { pace: 1.7, bob: 0.05, sway: 0.04, beat: dismiss },
});
