// The undertaker's walk: stooped, unhurried and nearly silent. He glides, and the cloak does the moving.
// The right forearm always decides where the scythe points, so every pose keeps its foot clear of the ground.
import { RIG_PALLBEARER } from '../../config/rigs/pallbearer.js';
import { ATTACKS } from '../pallbearer/attack-poses.js';
import { climb } from '../pallbearer/climb-poses.js';
import { finish } from '../pallbearer/finish-poses.js';
import { GUARD } from '../pallbearer/guard.js';
import { SUPER_POSES } from '../pallbearer/super-poses.js';
import { AT, pose } from '../pose.js';
import { createStyle } from './style.js';

// Scythe held out at arm's length while one long finger beckons.
const SHOW_OFF = pose({
  hipRot: [0.02, -0.1, 0], chest: [0.24, -0.16, 0], head: [0.12, 0.35], handL: [0.62, 0.3, 1.3],
  handR: [-1.35, 0.0, 0.85], elbowL: 0.2, elbowR: -0.5,
}, GUARD);

const RUN = pose({
  hip: [0, -0.42, 0.1], hipRot: [0.26, 0, 0], chest: [0.42, 0, 0], head: [-0.3, 0],
  handL: [0.98, -1.05, 0.0], handR: [-1.0, 0.18, 0.85], elbowL: 0.6, elbowR: -0.4, plant: 1,
});

// He does not step, he is simply somewhere else: feet trailing like a ghost's.
const DASH = pose({
  hip: [0, -0.4, 0.2], hipRot: [0.5, -0.2, 0], chest: [0.4, -0.2, 0], head: [-0.45, 0],
  handL: [0.7, 0.25, 1.3], handR: [-1.0, 0.1, 0.7], elbowR: -0.4,
  footL: [0.24, 0.55, -0.7, 1.0], footR: [-0.24, 0.65, -1.2, 1.2], plant: 0,
});

const CROUCH = pose({
  hip: [0, -0.8, -0.15], hipRot: [0.3, 0, 0], chest: [0.5, 0, 0], head: [-0.4, 0],
  handL: [0.95, -1.1, 0.75], handR: [-1.1, 0.4, 0.8], elbowL: 0.6, elbowR: -0.3,
  footL: [0.5, 0, 0.2, 0], footR: [-0.5, 0, -0.2, 0], plant: 1,
}, GUARD);

// Down on one claw. The scythe stays upright beside him, because he paid for that lid.
const HARD_LANDING = pose({
  hip: [0, -0.86, -0.1], hipRot: [0.34, 0.15, 0], chest: [0.56, -0.2, 0], head: [-0.5, 0],
  handL: [0.65, -1.5, 0.95], handR: [-1.4, 0.6, 0.6], elbowL: 0.7, elbowR: -0.4,
  footL: [0.46, 0, 0.6, 0], footR: [-0.46, 0.28, -0.75, 0.5], plant: 0,
});

const STUMBLE = pose({
  hip: [0, -0.3, -0.25], hipRot: [-0.25, 0.2, 0.1], chest: [-0.1, 0.3, 0.1], head: [0.35, -0.3],
  handL: [1.4, 0.4, 0.6], handR: [-1.35, 0.2, 0.7], elbowL: 0.6, elbowR: -0.3, plant: 1,
}, GUARD);

const SKID = pose({
  hip: [0, -0.5, -0.25], hipRot: [-0.15, -0.5, 0.08], chest: [0.25, -0.15, 0], head: [0.1, 0.3],
  handL: [0.95, -0.4, 1.0], handR: [-1.3, 0.3, 0.6], elbowL: 0.4, elbowR: -0.3,
  footL: [0.4, 0.1, 0.95, -0.35], footR: [-0.45, 0.05, -0.6, 0.1], plant: 0,
});

const RISE = pose({
  hip: [0, 0.05, 0], hipRot: [0.12, 0, 0], chest: [0.1, 0, 0], head: [-0.2, 0],
  handL: [1.15, -0.95, -0.1], handR: [-1.1, 0.1, 0.85], elbowL: 0.5, elbowR: -0.4,
  footL: [0.26, 0.7, 0.0, 0.9], footR: [-0.26, 0.4, -0.35, 1.15], plant: 0,
});

const LEAP = pose({
  hip: [0, 0.05, 0], hipRot: [0.45, 0, 0], chest: [0.1, 0.2, 0], head: [-0.4, 0],
  handL: [0.95, -1.0, -0.5], handR: [-0.8, 0.85, 1.05], elbowR: -0.3, jetL: 0.7, jetR: 0.7,
  footL: [0.28, 0.6, -0.5, 1.0], footR: [-0.28, 0.45, -0.95, 1.2], plant: 0,
});

// Sinking slowly with the arm out, like something lowered on ropes.
const FALL = pose({
  hip: [0, 0, 0], hipRot: [0.1, 0, 0], chest: [0.26, 0, 0], head: [0.25, 0],
  handL: [1.55, 0.35, 0.5], handR: [-1.3, 0.15, 0.8], elbowL: 0.7, elbowR: -0.4,
  footL: [0.28, 0.45, 0.05, 0.8], footR: [-0.3, 0.65, -0.2, 0.9], plant: 0,
});

// Flat out under the wings: scythe carried alongside, claw reaching for whoever is below.
const GLIDE = pose({
  hipRot: [0, 0, 0], chest: [-0.1, 0, 0], head: [-0.85, 0], handL: [0.85, 0.3, 1.2], handR: [-1.05, -0.5, 0.8],
  elbowL: 0.3, elbowR: -0.5, footL: [0.2, 0.05, -0.12, 1.2], footR: [-0.2, 0.2, -0.3, 1.2], plant: 0,
});

/** One claw curls, as if inviting you to come and be measured. */
function beckon(out, time, amount) {
  out[AT.handL + 2] += Math.sin(time * 4) * 0.14 * amount;
  out[AT.handL + 1] += Math.cos(time * 4) * 0.1 * amount;
}

export const STYLE = createStyle('pallbearer', RIG_PALLBEARER, {
  base: { GUARD, SHOW_OFF, RUN, DASH, CROUCH, HARD_LANDING, STUMBLE, SKID, RISE, LEAP, FALL, GLIDE },
  gait: { bounce: 0.04, hips: 0.3, lean: 0.12, twist: 0.14, arms: 0.25, lift: 0.1 },
  idle: { pace: 1.5, bob: 0.05, sway: 0.09, beat: beckon },
  climbBack: 0.15, vanishes: true,
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
});
