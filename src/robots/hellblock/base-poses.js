// Hellblock's standing, running and airborne poses. He carries himself like a heavyweight boxer.
import { pose } from '../pose.js';

export const GUARD = pose({
  hip: [0, -0.2, 0], hipRot: [0.04, -0.34, 0], chest: [0.12, -0.16, 0], head: [0.04, 0.1],
  handL: [0.62, 0.44, 1.18], handR: [-0.56, 0.3, 0.94], elbowL: 0.1, elbowR: 0.15,
  footL: [0.56, 0, 0.42, 0], footR: [-0.6, 0, -0.42, 0], plant: 1,
});

export const SHOW_OFF = pose({
  hipRot: [0, 0, 0], chest: [0.02, 0, 0], head: [0.2, 0], handL: [0.44, 0.05, 1.0], handR: [-0.44, 0.05, 1.0],
  elbowL: 0.9, elbowR: 0.9,
}, GUARD);

export const NECK_ROLL = pose({
  hipRot: [0, -0.2, 0], chest: [-0.08, 0, 0.06], head: [-0.15, 0.5], handL: [1.25, -0.9, 0.35],
  handR: [-1.25, -0.9, 0.35],
}, GUARD);

export const RUN = pose({
  hip: [0, -0.3, 0.1], hipRot: [0.18, 0, 0], chest: [0.32, 0, 0], head: [0.05, 0],
  handL: [0.95, -0.35, 0.55], handR: [-0.95, -0.35, 0.55], elbowL: 0.25, elbowR: 0.25, plant: 1,
});

// Arriving faster than he can run: heels dug in, skating to a stop.
export const SKID = pose({
  hip: [0, -0.55, -0.25], hipRot: [-0.2, -0.75, 0.1], chest: [0.15, -0.25, 0], head: [0.1, 0.3],
  handL: [0.9, 0.35, 1.0], handR: [-1.5, 0.1, -0.35], elbowL: 0.3, elbowR: 0.8,
  footL: [0.55, 0.02, 1.0, -0.35], footR: [-0.75, 0.02, -0.65, 0.1], plant: 0,
});

export const DASH = pose({
  hip: [0, -0.45, 0.2], hipRot: [0.4, -0.4, 0], chest: [0.4, -0.2, 0], head: [-0.1, 0],
  handL: [0.5, 0.35, 1.35], handR: [-1.05, -0.45, -0.75], elbowR: 0.4, jetL: 0.2, jetR: 1,
  footL: [0.42, 0.12, 0.85, -0.2], footR: [-0.45, 0.35, -1.15, 0.7], plant: 0,
});

export const CROUCH = pose({
  hip: [0, -0.85, -0.18], hipRot: [0.35, 0, 0], chest: [0.42, 0, 0], head: [-0.25, 0],
  handL: [1.1, -0.65, -0.6], handR: [-1.1, -0.65, -0.6], elbowL: 0.5, elbowR: 0.5,
  footL: [0.62, 0, 0.12, 0], footR: [-0.62, 0, -0.12, 0], plant: 1,
}, GUARD);

export const RISE = pose({
  hip: [0, 0.05, 0], hipRot: [0.1, 0, 0], chest: [-0.12, 0, 0], head: [-0.15, 0],
  handL: [0.95, 1.2, 0.55], handR: [-1.2, -0.75, -0.25], elbowL: 0.3, elbowR: 0.3, jetR: 0.35,
  footL: [0.42, 0.85, 0.35, 0.5], footR: [-0.42, 0.1, -0.5, 0.8], plant: 0,
});

// A charged leap: one fist leads, both jets push.
export const LEAP = pose({
  hip: [0, 0.05, 0], hipRot: [0.55, 0, 0], chest: [0.15, 0.25, 0], head: [-0.35, 0],
  handL: [0.9, -0.95, -0.35], handR: [-0.55, 1.35, 1.1], jetL: 0.9, jetR: 0.9,
  footL: [0.4, 0.55, -0.35, 0.9], footR: [-0.4, 0.25, -0.95, 1.0], plant: 0,
});

export const FALL = pose({
  hip: [0, 0, 0], hipRot: [0.12, 0, 0], chest: [0.18, 0, 0], head: [0.3, 0],
  handL: [1.75, 0.75, 0.3], handR: [-1.75, 0.75, 0.3], elbowL: 0.7, elbowR: 0.7,
  footL: [0.55, 0.62, 0.5, -0.2], footR: [-0.55, 0.4, -0.25, 0.3], plant: 0,
});

export const VAULT = pose({
  hip: [0, 0.1, 0.1], hipRot: [0.6, 0.15, 0], chest: [0.35, 0, 0], head: [-0.4, 0],
  handL: [0.7, -0.75, 0.95], handR: [-0.95, 0.6, 0.9], elbowL: 0.3, elbowR: 0.2,
  footL: [0.45, 0.95, 0.3, 0.3], footR: [-0.55, 0.55, -0.55, 0.8], plant: 0,
});

// A fall big enough to crack the road: down on one knee and one fist.
export const HARD_LANDING = pose({
  hip: [0, -1.05, -0.1], hipRot: [0.35, -0.3, 0], chest: [0.65, 0.35, 0], head: [-0.3, 0],
  handL: [1.35, 0.5, -0.5], handR: [-0.45, -0.75, 1.1], elbowL: 0.9, elbowR: 0.2,
  footL: [0.62, 0, 0.62, 0], footR: [-0.62, 0, -0.75, 0.5], plant: 0,
});

export const STUMBLE = pose({
  hip: [0, -0.35, -0.3], hipRot: [-0.35, 0.2, 0.12], chest: [-0.3, 0.3, 0.1], head: [0.35, -0.3],
  handL: [1.5, 0.7, 0.5], handR: [-1.6, 0.3, 0.2], elbowL: 0.6, elbowR: 0.6, plant: 1,
}, GUARD);

// Holding a scooped target overhead.
export const CARRY = pose({
  hip: [0, -0.35, 0], hipRot: [-0.05, 0, 0], chest: [-0.12, 0, 0], head: [0.15, 0],
  handL: [0.6, 1.75, 0.6], handR: [-0.6, 1.75, 0.6], elbowL: 0.8, elbowR: 0.8,
}, GUARD);
