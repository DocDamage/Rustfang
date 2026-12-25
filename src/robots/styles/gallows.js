// Gallows drags a crane where his right arm should be. He leans away from its weight, holds a door up as a shield,
// and lopes like a man carrying a wardrobe.
import { RIG_GALLOWS } from '../../config/rigs/gallows.js';
import { ATTACKS } from '../gallows/attack-poses.js';
import { climb } from '../gallows/climb-poses.js';
import { finish } from '../gallows/finish-poses.js';
import { GUARD } from '../gallows/guard.js';
import { SUPER_POSES } from '../gallows/super-poses.js';
import { AT, pose } from '../pose.js';
import { createStyle } from './style.js';

const RUN = pose({
  hip: [0, -0.3, 0.1], hipRot: [0.16, 0, 0], chest: [0.26, 0, -0.08], head: [0.02, 0],
  handL: [1.34, -0.72, 0.84], handR: [-1.72, -1.72, -0.42], elbowL: 0.35, elbowR: 0.5, plant: 1,
});

// Weighs the hook in his hand, then holds the door up for you to read.
const SHOW_OFF = pose({
  hip: [0, -0.1, 0], hipRot: [0, -0.1, 0.04], chest: [-0.06, 0.1, 0.06], head: [0.1, -0.1],
  handL: [0.42, 0.3, 1.12], handR: [-1.3, -0.4, 1.75], elbowL: 1.3, elbowR: 0.5,
}, GUARD);

const DASH = pose({
  hip: [0, -0.5, 0.25], hipRot: [0.42, -0.3, -0.1], chest: [0.34, -0.2, -0.1], head: [-0.2, 0.1],
  handL: [0.5, 0.2, 1.1], handR: [-1.5, -0.8, -1.95], elbowL: 0.2, elbowR: 0.4, jetL: 1, jetR: 1,
  footL: [0.5, 0.12, 0.8, -0.2], footR: [-0.5, 0.35, -1.1, 0.7], plant: 0,
});

const CROUCH = pose({
  hip: [0, -0.8, -0.16], hipRot: [0.36, 0, -0.04], chest: [0.36, 0, -0.1], head: [-0.25, 0],
  handL: [1.5, -0.5, 0.9], handR: [-1.95, -1.55, -0.98], elbowL: 0.5, elbowR: 0.6,
  footL: [0.68, 0, 0.12, 0], footR: [-0.68, 0, -0.12, 0], plant: 1,
}, GUARD);

// Going up he throws the hook hand skyward and lets it pull him.
const RISE = pose({
  hip: [0, 0.05, 0], hipRot: [0.08, 0.1, 0.08], chest: [-0.12, 0.1, 0.12], head: [-0.3, -0.15],
  handL: [1.5, -0.85, -0.2], handR: [-1.15, 2.85, 0.7], elbowL: 0.5, elbowR: 0.5, jetL: 0.3, jetR: 0.3,
  footL: [0.44, 0.75, 0.3, 0.5], footR: [-0.46, 0.1, -0.4, 0.8], plant: 0,
});

const LEAP = pose({
  hip: [0, 0.05, 0], hipRot: [0.5, 0, 0.05], chest: [0.05, 0.2, 0.1], head: [-0.4, -0.1],
  handL: [1.2, -0.8, -0.2], handR: [-0.8, 1.9, 1.9], elbowL: 0.4, elbowR: 0.3, jetL: 1, jetR: 1,
  footL: [0.42, 0.55, -0.3, 0.9], footR: [-0.44, 0.25, -0.85, 1.0], plant: 0,
});

// Falling, the hook trails above him like an anchor thrown the wrong way.
const FALL = pose({
  hip: [0, 0, 0], hipRot: [0.12, 0, -0.06], chest: [0.16, 0, -0.1], head: [0.25, 0],
  handL: [2.1, 0.9, 0.6], handR: [-2.65, 2.35, -0.3], elbowL: 0.6, elbowR: 0.7,
  footL: [0.6, 0.6, 0.45, -0.2], footR: [-0.58, 0.38, -0.25, 0.3], plant: 0,
});

// On the end of his own cable: the crane takes the weight and the rest of him goes along with it.
const ON_HOOK = pose({
  hip: [0, 0, 0], hipRot: [0.14, -0.3, 0.1], chest: [-0.08, -0.2, 0.2], head: [-0.3, -0.1],
  handL: [1.9, -0.6, 0.4], handR: [-0.62, 3.05, 0.5], elbowL: 0.5, elbowR: 0.3,
  footL: [0.42, 0.8, 0.2, 0.5], footR: [-0.32, 0.2, -0.45, 1.0], plant: 0,
});

/** Bounces the door on his arm to a tune only he can hear, while the hook knocks time. */
function knockOnDoor(out, time, amount) {
  const beat = Math.abs(Math.sin(time * 7)) * amount;
  out[AT.handR + 1] += beat * 0.3;
  out[AT.handL + 1] += (1 - beat) * 0.1 * amount;
  out[AT.head + 1] += Math.sin(time * 7) * 0.12 * amount;
}

export const STYLE = createStyle('gallows', RIG_GALLOWS, {
  base: { GUARD, RUN, SHOW_OFF, DASH, CROUCH, RISE, LEAP, FALL, ON_HOOK },
  gait: { bounce: 0.2, lean: 0.12, twist: 0.42, roll: 0.17, arms: 0.75, lift: 0.35 },
  idle: { pace: 3.4, bob: 0.04, sway: 0.09, beat: knockOnDoor },
  climbBack: 0.15, reels: true,
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
});
