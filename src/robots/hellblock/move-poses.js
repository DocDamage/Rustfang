// Poses for getting about: swinging, sliding, dodging, and riding each signature gear.
import { pose } from '../pose.js';

export const HANG_BAR = pose({
  hipRot: [0.08, 0, 0], chest: [-0.18, 0, 0], head: [-0.15, 0], handL: [0.62, 2.1, 0.12], handR: [-0.62, 2.1, 0.12],
  footL: [0.3, 0.35, -0.42, 0.9], footR: [-0.3, 0.2, -0.6, 1.0], plant: 0,
});

export const KICK_THROUGH = pose({
  hipRot: [-0.5, 0, 0], chest: [0.25, 0, 0], head: [0.3, 0], footL: [0.3, 1.15, 1.25, 0.3], footR: [-0.3, 1.0, 1.35,
  0.3],
}, HANG_BAR);

export const HANG_ROPE = pose({
  hipRot: [0.1, 0.25, 0], chest: [-0.12, 0.2, 0], head: [-0.2, -0.2], handL: [0.12, 2.05, 0.4], handR: [-0.1, 1.55,
  0.5],
  footL: [0.22, 0.8, 0.45, 0.6], footR: [-0.2, 0.4, -0.3, 0.9], plant: 0,
});

export const SLIDE = pose({
  hip: [0, -1.3, -0.35], hipRot: [-0.72, -0.35, 0.1], chest: [0.3, 0.25, 0], head: [0.55, 0.15],
  handL: [1.35, -0.7, -0.7], handR: [-0.8, 0.55, 0.9], elbowL: 0.3, elbowR: 0.4,
  footL: [0.45, 0.12, 1.75, -0.6], footR: [-0.5, 0.3, 0.85, -0.2], plant: 0,
});

export const TUCK = pose({
  hip: [0, -0.35, 0], hipRot: [0.75, 0, 0], chest: [0.75, 0, 0], head: [0.55, 0], handL: [0.6, -0.55, 1.0],
  handR: [-0.6, -0.55, 1.0], elbowL: 0.7, elbowR: 0.7, footL: [0.36, 1.05, 0.5, 0.3], footR: [-0.36, 1.05, 0.4, 0.3],
  plant: 0,
});

export const STAR = pose({
  hipRot: [0, 0, 0], chest: [-0.05, 0, 0], head: [-0.1, 0], handL: [1.35, 1.95, 0.1], handR: [-1.35, 1.95, 0.1],
  footL: [1.25, 0.3, 0, 0.3], footR: [-1.25, 0.3, 0, 0.3], plant: 0,
});

export const ARCH = pose({
  hipRot: [-0.35, 0, 0], chest: [-0.6, 0, 0], head: [-0.5, 0], handL: [0.75, 2.05, -0.35], handR: [-0.75, 2.05, -0.35],
  footL: [0.35, 0.3, -0.8, 1.0], footR: [-0.35, 0.25, -0.65, 1.0], plant: 0,
});

export const BRACE = pose({
  hip: [0, -0.35, -0.12], hipRot: [0.05, -0.55, 0], chest: [0.05, -0.25, 0], head: [0.1, 0.4],
  handL: [-0.05, 0.95, 1.25], handR: [0.25, 0.45, 1.0], elbowL: 0.9, elbowR: 0.8,
  footL: [0.62, 0, 0.6, 0], footR: [-0.62, 0, -0.55, 0], plant: 1,
});

export const SWAT = pose({
  hipRot: [0, 0.5, 0], chest: [-0.1, 0.75, 0.1], head: [0.05, -0.6], handL: [1.95, 0.75, 0.55], handR: [-0.9, -0.2,
  0.5],
  elbowL: 0.3, jetL: 0.9,
}, BRACE);

export const ROCKETS = pose({
  hipRot: [0.28, 0, 0], chest: [-0.12, 0, 0], head: [-0.25, 0], handL: [1.3, -1.15, -0.2], handR: [-1.3, -1.15, -0.2],
  elbowL: 0.3, elbowR: 0.3, footL: [0.4, 0.5, -0.3, 0.9], footR: [-0.4, 0.2, -0.55, 1.0],
  plant: 0,
});

export const GLIDE = pose({
  hipRot: [0, 0, 0], chest: [-0.1, 0, 0], head: [-0.85, 0], handL: [2.0, 0.75, 0.05], handR: [-2.0, 0.75, 0.05],
  footL: [0.26, 0.05, -0.12, 1.2], footR: [-0.26, 0.05, -0.12, 1.2], plant: 0,
});

export const ON_HOOK = pose({
  hipRot: [0.12, -0.2, 0], chest: [-0.15, 0, 0], head: [-0.25, 0.2], handL: [0.35, 1.95, 0.35], handR: [-1.7, 0.1,
  -0.2],
  elbowR: 0.4, footL: [0.4, 0.75, 0.3, 0.5], footR: [-0.35, 0.3, -0.5, 1.0], plant: 0,
});

export const SKATE = pose({
  hip: [0, -0.62, -0.1], hipRot: [0.45, 0, 0], chest: [0.35, 0, 0], head: [-0.45, 0], handL: [1.2, -0.1, -0.5],
  handR: [-1.2, -0.1, -0.5], elbowL: 0.3, elbowR: 0.3, footL: [0.4, 0.3, 0.2, 0], footR: [-0.4, 0.3, -0.2, 0], plant: 0,
});

export const HOVER = pose({
  hip: [0, 0, 0], hipRot: [0.12, 0, 0], chest: [0.08, 0, 0], head: [0.15, 0], handL: [1.55, -0.55, 0.7],
  handR: [-1.55, -0.55, 0.7], elbowL: 0.5, elbowR: 0.5, footL: [0.7, 0.55, 0.15, 0.4], footR: [-0.7, 0.4, -0.15, 0.5],
  plant: 0,
});

export const CURL = pose({ hip: [0, -0.2, 0], hipRot: [0.95, 0, 0], chest: [0.95, 0, 0] }, TUCK);
