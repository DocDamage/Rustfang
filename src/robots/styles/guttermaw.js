// Guttermaw stands like a dog over a bin: low, wide, swaying, always about to lunge.
import { RIG_GUTTERMAW } from '../../config/rigs/guttermaw.js';
import { ATTACKS } from '../guttermaw/attack-poses.js';
import { climb } from '../guttermaw/climb-poses.js';
import { finish } from '../guttermaw/finish-poses.js';
import { GUARD } from '../guttermaw/guard.js';
import { SUPER_POSES } from '../guttermaw/super-poses.js';
import { AT, pose } from '../pose.js';
import { createStyle } from './style.js';

// Rears up, spreads both brushes and roars at the sky.
const SHOW_OFF = pose({
  hip: [0, 0.02, -0.12], hipRot: [0.1, 0, 0], chest: [0.12, 0, 0], head: [-0.45, 0],
  handL: [1.95, 0.5, 0.75], handR: [-1.95, 0.5, 0.75], elbowL: 0.6, elbowR: 0.6,
}, GUARD);

// Shakes himself out like something wet.
const NECK_ROLL = pose({
  hip: [0, -0.2, 0], hipRot: [0.34, 0, 0], chest: [0.55, 0, 0], head: [0.15, 0.5],
  handL: [1.42, -0.62, 0.9], handR: [-1.42, -0.62, 0.9],
}, GUARD);

const RUN = pose({
  hip: [0, -0.2, 0.08], hipRot: [0.34, 0, 0], chest: [0.52, 0, 0], head: [-0.12, 0],
  handL: [1.85, -0.2, 0.86], handR: [-1.85, -0.2, 0.86], elbowL: 1.1, elbowR: 1.1, plant: 1,
});

const DASH = pose({
  hip: [0, -0.32, 0.25], hipRot: [0.5, 0, 0], chest: [0.42, 0, 0], head: [-0.4, 0],
  handL: [1.6, 0.05, -0.75], handR: [-1.6, 0.05, -0.75], elbowL: 0.8, elbowR: 0.8, jetL: 1.1, jetR: 1.1,
  footL: [0.55, 0.25, -0.5, 0.7], footR: [-0.55, 0.4, -0.85, 0.9], plant: 0,
});

const CROUCH = pose({
  hip: [0, -0.42, -0.16], hipRot: [0.42, 0, 0], chest: [0.62, 0, 0], head: [-0.35, 0],
  handL: [1.5, -0.45, 0.62], handR: [-1.5, -0.45, 0.62], elbowL: 1, elbowR: 1,
  footL: [0.92, 0, 0.12, 0], footR: [-0.92, 0, -0.1, 0], plant: 1,
}, GUARD);

// Belly flop with ambition: limbs spread, mouth first.
const RISE = pose({
  hip: [0, 0, 0], hipRot: [0.12, 0, 0], chest: [0.2, 0, 0], head: [-0.35, 0],
  handL: [1.7, 0.9, 0.8], handR: [-1.7, 0.6, 0.95], elbowL: 0.5, elbowR: 0.5, jetL: 0.25, jetR: 0.25,
  footL: [0.62, 0.5, 0.3, 0.5], footR: [-0.62, 0.25, -0.3, 0.7], plant: 0,
});

const LEAP = pose({
  hip: [0, 0.05, 0], hipRot: [0.6, 0, 0], chest: [0.3, 0, 0], head: [-0.6, 0],
  handL: [1.25, 0.95, 1.2], handR: [-1.25, 0.95, 1.2], elbowL: 0.5, elbowR: 0.5, jetL: 0.9, jetR: 0.9,
  footL: [0.55, 0.45, -0.55, 0.9], footR: [-0.55, 0.3, -0.8, 1.0], plant: 0,
});

const FALL = pose({
  hip: [0, 0, 0], hipRot: [0.3, 0, 0], chest: [0.36, 0, 0], head: [0.1, 0],
  handL: [2.05, 0.75, 0.45], handR: [-2.05, 0.75, 0.45], elbowL: 0.9, elbowR: 0.9,
  footL: [0.85, 0.5, 0.35, -0.2], footR: [-0.85, 0.36, -0.15, 0.2], plant: 0,
});

// Squats on the blast like a dog on a warm vent, elbows out to keep his balance.
const HOVER = pose({
  hip: [0, -0.1, -0.05], hipRot: [0.2, 0, 0], chest: [0.34, 0, 0], head: [-0.2, 0],
  handL: [1.95, 0.1, 0.72], handR: [-1.95, 0.1, 0.72], elbowL: 0.75, elbowR: 0.75,
  footL: [0.95, 0.42, 0.14, 0.25], footR: [-0.95, 0.36, -0.02, 0.3], plant: 0,
});

/** Revs both brushes: they shiver out of step while the mouth snaps. */
function rev(out, time, amount) {
  out[AT.handL + 1] += Math.sin(time * 31) * 0.07 * amount;
  out[AT.handR + 1] += Math.sin(time * 31 + 2) * 0.07 * amount;
  out[AT.head] += Math.abs(Math.sin(time * 8)) * 0.22 * amount;
}

export const STYLE = createStyle('guttermaw', RIG_GUTTERMAW, {
  base: { GUARD, SHOW_OFF, NECK_ROLL, RUN, DASH, CROUCH, RISE, LEAP, FALL, HOVER },
  // Short legs, long body: he waddles, rolling his whole weight from foot to foot.
  gait: { bounce: 0.09, hips: 0.26, lean: 0.12, twist: 0.42, roll: 0.17, arms: 0.4, lift: 0.3 },
  idle: { pace: 3.4, bob: 0.045, sway: 0.13, beat: rev },
  climbBack: 0.8, // clears the snout, which would otherwise bite into the wall
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
});
