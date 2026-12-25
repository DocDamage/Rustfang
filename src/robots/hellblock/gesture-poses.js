// What Hellblock does when nobody is hitting him: roaring, taunting, shaking off rubble, and taking the applause.
import { pose } from '../pose.js';
import { GUARD } from './base-poses.js';

const from = (fields) => pose(fields, GUARD);

/** Curled up around it, fists at the chest. */
export const ROAR_WIND = from({
  hip: [0, -0.5, -0.1], hipRot: [0.3, 0, 0], chest: [0.55, 0, 0], head: [0.35, 0], handL: [-0.1, 0.1, 0.85],
  handR: [0.1, 0.1, 0.85], elbowL: 0.7, elbowR: 0.7,
});

export const ROAR = from({
  hip: [0, -0.32, 0.18], hipRot: [-0.16, 0, 0], chest: [-0.42, 0, 0], head: [-0.6, 0], handL: [1.55, -0.55, -0.15],
  handR: [-1.55, -0.55, -0.15], elbowL: 0.45, elbowR: 0.45, footL: [0.85, 0, 0.2, 0], footR: [-0.85, 0, -0.15, 0],
  jetL: 0.8, jetR: 0.8,
});

/** Arms wide: is that all you have? */
export const TAUNT_OPEN = from({
  hip: [0, -0.1, 0.05], hipRot: [-0.06, 0, 0], chest: [-0.2, 0, 0], head: [0.15, -0.15], handL: [1.7, 0.35, 0.55],
  handR: [-1.7, 0.35, 0.55], elbowL: 0.2, elbowR: 0.2,
});

/** One glove out, calling them over. */
export const TAUNT_CALL = from({
  hip: [0.05, -0.18, 0.05], hipRot: [0.02, 0.45, 0], chest: [0.02, 0.35, 0.05], head: [0.1, -0.55],
  handL: [0.75, -0.7, 0.1], handR: [-0.4, 0.3, 1.6], elbowL: 0.7, elbowR: 0.25,
});

/** Gloves knocked together under the chin. */
export const TAUNT_POUND = from({
  hipRot: [0, 0, 0], chest: [0.06, 0, 0], head: [0.2, 0], handL: [0.46, 0.16, 1.0], handR: [-0.46, 0.16, 1.0],
  elbowL: 0.95, elbowR: 0.95,
});

/** Loose all over, like a wet dog about to start. */
export const SHAKE = from({
  hip: [0, -0.4, 0], hipRot: [0.22, 0, 0], chest: [0.4, 0, 0], head: [0.25, 0], handL: [1.2, -0.6, 0.25],
  handR: [-1.2, -0.6, 0.25], elbowL: 0.6, elbowR: 0.6,
});

export const TIRED = from({
  hip: [0, -0.42, -0.02], hipRot: [0.24, -0.2, 0.05], chest: [0.42, -0.1, 0.06], head: [0.1, 0.12],
  handL: [0.75, -0.35, 0.75], handR: [-0.7, -0.55, 0.6], elbowL: 0.35, elbowR: 0.35,
});

export const CHAMP_ONE = from({
  hip: [0, -0.05, 0], hipRot: [-0.05, -0.2, 0], chest: [-0.16, -0.2, 0.08], head: [-0.35, 0.2],
  handL: [0.75, -0.55, 0.45], handR: [-0.55, 2.0, 0.2], elbowL: 0.8, elbowR: 0.3,
});

export const CHAMP_BOTH = from({
  hip: [0, 0, 0], hipRot: [-0.06, 0, 0], chest: [-0.24, 0, 0], head: [-0.45, 0], handL: [0.8, 1.95, 0.1],
  handR: [-0.8, 1.95, 0.1], elbowL: 0.35, elbowR: 0.35, footL: [0.75, 0, 0.15, 0], footR: [-0.75, 0, -0.1, 0],
});

/** An ordinary landing: knees and arms soak it up. */
export const LANDING = from({
  hip: [0, -0.78, 0], hipRot: [0.32, -0.1, 0], chest: [0.3, 0, 0], head: [-0.15, 0], handL: [1.45, 0.25, 0.15],
  handR: [-1.45, 0.15, 0.15], elbowL: 0.5, elbowR: 0.5,
});

/** Palms flat against whatever he has just run into. */
export const WALL_HIT = from({
  hip: [0, -0.2, 0.25], hipRot: [0.05, 0.15, 0], chest: [-0.05, 0.2, 0], head: [0.1, 0.7], handL: [0.95, 0.75, 0.85],
  handR: [-0.95, 0.55, 0.85], elbowL: 0.8, elbowR: 0.8,
});

/** Over a ledge, first half: both fists on the edge, knees up between them. */
export const MANTLE = pose({
  hip: [0, 0.25, 0.05], hipRot: [0.75, 0, 0], chest: [0.4, 0, 0], head: [-0.6, 0], handL: [0.7, -1.0, 0.75],
  handR: [-0.7, -1.0, 0.75], elbowL: 0.5, elbowR: 0.5, footL: [0.4, 1.15, 0.35, 0.2], footR: [-0.4, 0.95, 0.1, 0.4],
  plant: 0,
});
