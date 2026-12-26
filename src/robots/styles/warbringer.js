// Warbringer moves as if somebody were counting. He marches, he halts, he inspects, and he does not enjoy it.
import { RIG_WARBRINGER as RIG } from '../../config/rigs/warbringer.js';
import { AT, pose } from '../pose.js';
import { ATTACKS } from '../warbringer/attack-poses.js';
import { climb } from '../warbringer/climb-poses.js';
import { finish } from '../warbringer/finish-poses.js';
import { GUARD, reaching } from '../warbringer/guard.js';
import { SUPER_POSES } from '../warbringer/super-poses.js';
import { createStyle } from './style.js';

// The salute: heels together, gun grounded, left hand to the brim. It lasts exactly as long as it has to.
const SHOW_OFF = reaching({
  hip: [0, 0.04, 0], hipRot: [0, 0, 0], chest: [-0.06, 0, 0], head: [-0.05, 0],
  left: [0.62, 3.85, 0.62], right: [-1.3, 1.35, 0.1], elbowL: 1.5, elbowR: 0.3,
  footL: [0.42, 0, 0, 0], footR: [-0.42, 0, 0, 0], plant: 0,
});

// Checks the breech.
const NECK_ROLL = reaching({
  hip: [0, -0.1, -0.05], hipRot: [0.05, 0, 0], chest: [0.12, -0.2, 0], head: [0.35, -0.45],
  left: [-0.1, 2.3, 1.2], right: [-0.75, 2.2, 0.7], elbowL: 0.7, elbowR: 0.9, plant: 1,
});

const RUN = reaching({
  hip: [0, -0.14, 0], hipRot: [0.16, 0, 0], chest: [0.12, 0, 0], head: [-0.1, 0],
  left: [1.15, 1.8, 1.0], right: [-1.2, 1.75, 0.7], elbowL: 0.6, elbowR: 0.6, plant: 1,
});

const DASH = reaching({
  hip: [0, -0.4, 0.2], hipRot: [0.36, -0.3, 0], chest: [0.2, -0.2, 0], head: [-0.25, 0.4],
  left: [0.7, 2.1, 1.4], right: [-1.2, 1.4, 0.1], elbowL: 1.2, elbowR: 0.6, jetL: 1, jetR: 1,
  footL: [0.75, 0.05, 0.6, 0], footR: [-0.75, 0.2, -0.9, 0.7], plant: 0,
});

const CROUCH = reaching({
  hip: [0, -0.62, -0.2], hipRot: [0.3, 0, 0], chest: [0.26, 0, 0], head: [-0.3, 0],
  left: [1.15, 1.2, 1.2], right: [-1.2, 1.2, 0.8], elbowL: 0.7, elbowR: 0.7, plant: 1,
});

const RISE = reaching({
  hip: [0, 0.05, 0], hipRot: [0.04, 0, 0], chest: [0, 0, 0], head: [-0.2, 0],
  left: [1.2, 1.7, 0.8], right: [-1.25, 1.6, 0.5], elbowL: 0.5, elbowR: 0.5, jetL: 0.8, jetR: 0.8,
  footL: [0.55, -0.05, -0.1, 0.5], footR: [-0.55, 0.05, -0.25, 0.6], plant: 0,
});

const LEAP = reaching({
  hip: [0, 0.05, 0], hipRot: [0.45, 0, 0], chest: [0.1, 0, 0], head: [-0.45, 0],
  left: [1.0, 2.5, 1.9], right: [-1.0, 2.3, 1.6], elbowL: 0.6, elbowR: 0.6, jetL: 1, jetR: 1,
  footL: [0.55, 0.4, -0.7, 0.9], footR: [-0.55, 0.3, -0.9, 1.0], plant: 0,
});

const FALL = reaching({
  hip: [0, 0, 0], hipRot: [-0.05, 0, 0], chest: [0.16, 0, 0], head: [0.3, 0],
  left: [1.45, 2.3, 0.8], right: [-1.5, 2.1, 0.5], elbowL: 0.7, elbowR: 0.7,
  footL: [0.62, 0.3, 0.35, -0.3], footR: [-0.62, 0.22, 0.2, -0.2], plant: 0,
});

const HARD_LANDING = reaching({
  hip: [0, -0.7, -0.1], hipRot: [0.3, 0, 0], chest: [0.34, 0, 0], head: [-0.3, 0],
  left: [0.8, 0.95, 1.5], right: [-1.3, 1.3, 0.4], elbowL: 1.0, elbowR: 1.0,
  footL: [0.95, 0, 0.3, 0], footR: [-0.95, 0, -0.3, 0], plant: 0,
});

const SKID = reaching({
  hip: [0, -0.35, -0.35], hipRot: [-0.05, -0.3, 0], chest: [0.2, 0.15, 0], head: [0, 0.2],
  left: [1.2, 1.7, 1.3], right: [-1.5, 1.3, 0.2], elbowL: 0.6, elbowR: 0.6,
  footL: [0.82, 0, 0.75, -0.1], footR: [-0.86, 0, 0.1, 0], plant: 0,
});

// On the seat of his armour plate, gun first.
const SLIDE = reaching({
  hip: [0, -1.05, 0.1], hipRot: [-0.6, 0, 0], chest: [0.3, 0, 0], head: [0.35, 0],
  left: [1.4, 1.4, 0.4], right: [-0.8, 1.7, 1.2], elbowL: 0.6, elbowR: 0.6,
  footL: [0.55, 0.5, 1.4, -0.4], footR: [-0.55, 0.4, 1.5, -0.4], plant: 0,
});

const CURL = pose({
  hip: [0, 0, 0], hipRot: [0.2, 0, 0], chest: [1.5, 0, 0], head: [0.5, 0],
  handL: [0.6, -0.6, 0.9], handR: [-0.7, -0.6, 0.6], elbowL: 0.5, elbowR: 0.5,
  footL: [0.45, 0.7, 0.55, 0.2], footR: [-0.45, 0.7, 0.55, 0.2], plant: 0,
});

/** The threat scan: his head turns by the clock, stops, and turns again. Nothing else of him moves at all. */
function scan(out, time, amount) {
  const tick = Math.floor(time * 1.4);
  const from = [0, 1, 0, -1][(tick + 3) % 4];
  const to = [0, 1, 0, -1][tick % 4];
  const k = Math.min(1, (time * 1.4 - tick) * 5);
  out[AT.head + 1] += (from + (to - from) * k) * 0.55 * amount;
}

export const STYLE = createStyle('warbringer', RIG, {
  climbBack: 0.55,
  attacks: ATTACKS, supers: SUPER_POSES, climb, finish,
  base: { GUARD, SHOW_OFF, NECK_ROLL, RUN, DASH, CROUCH, RISE, LEAP, FALL, HARD_LANDING, SKID, SLIDE, CURL },
  gait: { bounce: 0.16, hips: 0.08, lean: 0.05, twist: 0.12, roll: 0.03, arms: 0.45, lift: 1.05 },
  idle: { pace: 1.6, bob: 0.025, sway: 0.01, beat: scan },
});
