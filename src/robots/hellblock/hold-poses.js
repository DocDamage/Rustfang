// Carrying, swinging and throwing whatever is to hand. A club runs from the left fist through the right one; anything
// carried overhead sits on both palms.
import { pose } from '../pose.js';
import { GUARD } from './base-poses.js';

const from = (fields) => pose(fields, GUARD);

/** Resting over the right shoulder. */
export const CLUB = from({
  hipRot: [0.02, -0.2, 0], chest: [0.04, -0.1, 0], handL: [-0.12, -0.12, 1.0], handR: [-0.62, 0.56, 0.72],
  elbowL: 0.3, elbowR: 0.7,
});

export const LIFT = from({
  hip: [0, -0.3, 0], hipRot: [-0.04, 0, 0], chest: [-0.08, 0, 0], head: [0.12, 0],
  handL: [0.66, 1.78, 0.18], handR: [-0.66, 1.78, 0.18], elbowL: 0.7, elbowR: 0.7,
});

/** Fist to fist with somebody just as strong. */
export const STRAIN = from({
  hip: [0, -0.62, 0.5], hipRot: [0.42, 0.12, 0], chest: [0.3, 0.05, 0], head: [-0.4, 0], handL: [0.5, 0.42, 1.55],
  handR: [-0.5, 0.5, 1.6], elbowL: 0.75, elbowR: 0.75, footL: [0.6, 0, 0.75, 0], footR: [-0.7, 0.04, -1.35, 0.5],
  plant: 0, jetL: 1.3, jetR: 1.3,
});

const HAUL = {
  hip: [0, -0.12, -0.35], hipRot: [-0.2, 0, 0], chest: [-0.42, 0, 0], head: [0.3, 0], handL: [0.62, 1.7, -0.35],
  handR: [-0.62, 1.7, -0.35], elbowL: 0.9, elbowR: 0.9, jetL: 0.5, jetR: 0.5,
};

export const HOLD_POSES = {
  swing: {
    wind: from({ hip: [-0.1, -0.36, -0.3], hipRot: [0.04, -0.75, 0], chest: [0.06, -0.8, 0], handL: [-0.42, 0.3, 0.95],
      handR: [-1.05, 0.55, 0.35], elbowL: 0.5, elbowR: 0.9, jetR: 0.5 }),
    hit: from({ hip: [0.08, -0.46, 0.45], hipRot: [0.12, 0.3, 0], chest: [0.2, 0.45, 0], handL: [0.1, 0.1, 1.05],
      handR: [-0.1, 0.18, 1.72], elbowL: 0.6, jetR: 1.5 }),
    follow: from({ hip: [0.12, -0.42, 0.4], hipRot: [0.1, 0.7, 0], chest: [0.16, 1.0, 0], handL: [0.3, 0.3, 1.1],
      handR: [0.92, 0.5, 0.95], elbowR: 0.8 }),
  },
  swingBack: {
    wind: from({ hip: [0.1, -0.38, -0.2], hipRot: [0.04, 0.7, 0], chest: [0.08, 0.95, 0], handL: [0.2, 0.3, 1.05],
      handR: [0.8, 0.5, 0.8], elbowR: 0.8, jetL: 0.5 }),
    hit: from({ hip: [-0.06, -0.46, 0.45], hipRot: [0.12, -0.25, 0], chest: [0.2, -0.3, 0], handL: [0.02, 0.1, 1.05],
      handR: [0.12, 0.2, 1.72], jetL: 1.5 }),
    follow: from({ hip: [-0.1, -0.42, 0.3], hipRot: [0.1, -0.7, 0], chest: [0.16, -0.9, 0], handL: [-0.35, 0.3, 1.05],
      handR: [-0.98, 0.45, 0.8], elbowL: 0.5 }),
  },
  smash: {
    wind: from(HAUL),
    hit: from({ hip: [0, -0.75, 0.45], hipRot: [0.35, 0, 0], chest: [0.62, 0, 0], head: [-0.35, 0],
      handL: [0.62, 0.35, 1.62], handR: [-0.62, 0.35, 1.62], jetL: 1.5, jetR: 1.5 }),
    follow: from({ hip: [0, -0.7, 0.35], hipRot: [0.3, 0, 0], chest: [0.55, 0, 0], head: [-0.3, 0],
      handL: [0.66, 0.2, 1.5], handR: [-0.66, 0.2, 1.5] }),
  },
  hurl: {
    wind: from(HAUL),
    hit: from({ hip: [0, -0.4, 0.55], hipRot: [0.25, 0, 0], chest: [0.4, 0, 0], head: [-0.2, 0],
      handL: [0.5, 0.95, 1.55], handR: [-0.5, 0.95, 1.55], jetL: 1.6, jetR: 1.6 }),
    follow: from({ hip: [0, -0.45, 0.5], chest: [0.5, 0, 0], handL: [0.6, 0.1, 1.5], handR: [-0.6, 0.1, 1.5] }),
  },
};
