// Ground attacks: each one coils, lands and follows through. Jets on the forearms drive every big blow.
import { mirrored, pose } from '../pose.js';
import { GUARD } from './base-poses.js';

const from = (fields) => pose(fields, GUARD);

const COIL_RIGHT = from({
  hip: [-0.1, -0.42, -0.25], hipRot: [0.02, -0.55, 0], chest: [0.06, -0.62, 0], handL: [0.7, 0.55, 1.1],
  handR: [-1.25, 0.2, -0.6], elbowR: 0.6, jetR: 0.35,
});

const RIGHT_THROUGH = from({
  hip: [0.1, -0.42, 0.55], hipRot: [0.2, 0.35, 0], chest: [0.28, 0.72, 0], head: [0, 0],
  handL: [0.95, 0.1, 0.35], handR: [-0.2, 0.5, 1.95], elbowL: 0.4, jetR: 1.3,
});

export const PUNCH_POSES = {
  jab: {
    wind: from({ chest: [0.08, 0.12, 0], handL: [0.85, 0.32, 0.55] }),
    hit: from({ hip: [0, -0.26, 0.3], chest: [0.2, -0.6, 0], handL: [0.3, 0.52, 1.95], jetL: 0.7 }),
    follow: from({ chest: [0.14, -0.3, 0], handL: [0.55, 0.45, 1.4] }),
  },
  cross: {
    wind: from({ hipRot: [0.02, -0.45, 0], chest: [0.05, -0.5, 0], handR: [-1.05, 0.28, 0.05] }),
    hit: from({ hip: [0, -0.3, 0.36], hipRot: [0.12, 0.15, 0], chest: [0.22, 0.6, 0], handL: [0.8, 0.35, 0.6],
      handR: [-0.22, 0.52, 1.95], jetR: 0.8 }),
    follow: from({ chest: [0.18, 0.3, 0], handR: [-0.45, 0.35, 1.4] }),
  },
  hook: {
    wind: from({ hipRot: [0.02, 0.2, 0], chest: [0.05, 0.55, 0.05], handL: [1.75, 0.42, 0.25], elbowL: 1.2 }),
    hit: from({ hip: [0, -0.32, 0.3], hipRot: [0.1, -0.55, 0], chest: [0.15, -0.75, -0.08],
      handL: [-0.1, 0.5, 1.5], elbowL: 1.4, jetL: 1 }),
    follow: from({ chest: [0.12, -0.95, -0.08], handL: [-0.6, 0.45, 1.1], elbowL: 1.3 }),
  },
  rushEnder: {
    wind: COIL_RIGHT,
    hit: from({ hip: [0.1, -0.4, 0.6], hipRot: [0.22, 0.4, 0], chest: [0.3, 0.75, 0], handL: [0.95, 0.05, 0.2],
      handR: [-0.15, 0.55, 1.95], jetR: 1.4 }),
    follow: from({ hip: [0.1, -0.45, 0.6], chest: [0.4, 0.95, 0], handR: [0.35, 0.2, 1.7] }),
  },
  straight: {
    wind: COIL_RIGHT,
    hit: RIGHT_THROUGH,
    follow: from({ hip: [0.1, -0.4, 0.45], chest: [0.3, 0.6, 0], handR: [-0.3, 0.3, 1.6] }),
  },
  haymaker: {
    wind: pose({ hip: [-0.15, -0.6, -0.4], chest: [-0.05, -0.85, -0.05], handR: [-1.35, 0.45, -0.85], jetR: 1 },
      COIL_RIGHT),
    hit: pose({ hip: [0.1, -0.5, 0.75], chest: [0.42, 0.9, 0.05], handR: [-0.05, 0.5, 1.95], jetR: 1.8 },
      RIGHT_THROUGH),
    follow: from({ hip: [0.1, -0.6, 0.7], hipRot: [0.25, 0.6, 0], chest: [0.6, 1.15, 0.1], handR: [0.75, -0.3, 1.4],
      handL: [1.4, 0.2, -0.4] }),
  },
  uppercut: {
    wind: from({ hip: [0, -0.8, 0.05], hipRot: [0.25, -0.5, 0], chest: [0.4, -0.5, 0.1], handR: [-0.95, -1.05, 0.3],
      jetR: 0.4 }),
    hit: from({ hip: [0, 0.12, 0.35], hipRot: [-0.1, 0.3, 0], chest: [-0.32, 0.5, -0.08], head: [-0.25, 0],
      handL: [1.0, -0.2, 0.4], handR: [-0.4, 1.45, 1.1], jetR: 1.6 }),
    follow: from({ hip: [0, 0.1, 0.3], chest: [-0.4, 0.55, -0.1], handR: [-0.35, 1.85, 0.4], head: [-0.4, 0] }),
  },
  guardBreak: {
    wind: from({ hip: [0, -0.05, -0.15], chest: [-0.2, -0.35, 0], handR: [-0.85, 1.5, 0.1], elbowR: 0.9 }),
    hit: from({ hip: [0, -0.45, 0.45], hipRot: [0.2, 0.1, 0], chest: [0.5, 0.35, 0], handR: [-0.3, 0.05, 1.7],
      jetR: 1 }),
    follow: from({ hip: [0, -0.5, 0.4], chest: [0.6, 0.4, 0], handR: [-0.1, -0.6, 1.4] }),
  },
  groundSlam: {
    wind: from({ hip: [0, 0.15, -0.1], hipRot: [-0.1, 0, 0], chest: [-0.45, 0, 0], head: [0.2, 0],
      handL: [0.4, 1.8, -0.2], handR: [-0.4, 1.8, -0.2], elbowL: 0.8, elbowR: 0.8, jetL: 0.5, jetR: 0.5 }),
    hit: from({ hip: [0, -0.95, 0.2], hipRot: [0.55, 0, 0], chest: [0.85, 0, 0], head: [-0.5, 0],
      handL: [0.35, -0.45, 1.65], handR: [-0.35, -0.45, 1.65], jetL: 1.4, jetR: 1.4 }),
    follow: from({ hip: [0, -0.85, 0.15], hipRot: [0.45, 0, 0], chest: [0.7, 0, 0], head: [-0.4, 0],
      handL: [0.45, -0.4, 1.5], handR: [-0.45, -0.4, 1.5] }),
  },
  oldOneTwo: {
    wind: from({ hip: [-0.1, -0.5, -0.1], chest: [0.1, -0.85, 0], handL: [0.35, 0.5, 1.95],
      handR: [-1.3, 0.1, -0.7], jetL: 0.8, jetR: 0.8 }),
    hit: pose({ hip: [0.1, -0.45, 0.75], chest: [0.35, 0.95, 0], handR: [-0.1, 0.6, 1.95], jetR: 1.7 },
      RIGHT_THROUGH),
    follow: from({ hip: [0.1, -0.5, 0.7], hipRot: [0.2, 0.7, 0], chest: [0.5, 1.2, 0], handR: [0.6, 0.35, 1.6],
      handL: [1.5, 0.3, -0.5], elbowL: 0.8 }),
  },
  bellRinger: {
    wind: from({ hip: [0, -0.35, -0.25], hipRot: [-0.05, 0, 0], chest: [-0.3, 0, 0], handL: [1.85, 0.7, 0.1],
      handR: [-1.85, 0.7, 0.1], elbowL: 0.7, elbowR: 0.7, jetL: 0.7, jetR: 0.7 }),
    hit: from({ hip: [0, -0.35, 0.5], hipRot: [0.2, 0, 0], chest: [0.3, 0, 0], handL: [0.3, 0.62, 1.6],
      handR: [-0.3, 0.62, 1.6], elbowL: 1.2, elbowR: 1.2, jetL: 1.6, jetR: 1.6 }),
    follow: from({ hip: [0, -0.3, 0.4], hipRot: [0, 0, 0], chest: [0.1, 0, 0], handL: [1.0, 1.0, 1.2],
      handR: [-1.0, 1.0, 1.2], elbowL: 0.9, elbowR: 0.9 }),
  },
  lunge: {
    wind: from({ hip: [0, -0.5, 0], hipRot: [0.35, -0.2, 0], chest: [0.3, 0.1, 0], handL: [0.8, 0.2, 0.4] }),
    hit: from({ hip: [0, -0.5, 0.6], hipRot: [0.42, -0.6, 0], chest: [0.35, -0.5, 0], handL: [0.2, 0.75, 1.9],
      handR: [-1.1, -0.2, -0.3], jetL: 1.2, footL: [0.4, 0, 1.1, 0], footR: [-0.4, 0.1, -1.1, 0.7], plant: 0 }),
    follow: from({ hip: [0, -0.4, 0.4], chest: [0.3, -0.4, 0], handL: [0.4, 0.5, 1.5] }),
  },
  sweep: {
    through: true,
    wind: from({ hip: [0, -0.95, 0], hipRot: [0.3, 0, 0], chest: [0.5, -0.4, 0], handL: [0.7, -0.6, 0.9],
      spin: [0, -0.9, 0], footL: [0.35, 0, 0.1, 0], footR: [-0.9, 0.05, 0.2, 0], plant: 0 }),
    hit: from({ hip: [0, -1.0, 0], hipRot: [0.2, 0, 0.25], chest: [0.4, 0, 0], handL: [0.8, -0.7, 0.8],
      handR: [-1.6, 0.4, -0.2], spin: [0, 0.6, 0], footL: [0.3, 0, 0, 0], footR: [-0.5, 0.18, 1.75, -0.5],
      plant: 0 }),
    follow: from({ hip: [0, -0.8, 0], chest: [0.3, 0.3, 0], spin: [0, 3.6, 0], footL: [0.3, 0, 0, 0],
      footR: [-0.9, 0.12, 1.4, -0.3], plant: 0 }),
  },
};

const low = mirrored(PUNCH_POSES.hook.wind);
PUNCH_POSES.bodyHook = {
  wind: pose({ hip: [0, -0.55, 0], chest: [0.25, -0.6, 0.15], handR: [-1.65, -0.4, 0.15] }, low),
  hit: from({ hip: [0, -0.6, 0.35], hipRot: [0.2, 0.3, 0], chest: [0.35, 0.7, 0.12], handR: [0.05, -0.35, 1.5],
    elbowR: 1.2, jetR: 1 }),
  follow: from({ hip: [0, -0.5, 0.3], chest: [0.3, 0.9, 0.1], handR: [0.5, -0.2, 1.2], elbowR: 1.1 }),
};
