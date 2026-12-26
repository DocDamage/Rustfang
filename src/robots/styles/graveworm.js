// A low, broad stance with the exposed blade of the half-cutter leading every turn.
import { RIG_GRAVEWORM } from '../../config/rigs/graveworm.js';
import { serviceStyle } from '../../vehicles/industrial/forms.js';

export const STYLE = serviceStyle('graveworm', RIG_GRAVEWORM, {
  height: -0.241, lean: 0.123, yaw: -0.217, pace: 2.21, heavy: 0.512,
  left: [1.527, -1.182, 0.489], right: [-1.802, -0.621, 1.151],
  walk: { handL: [1.554, -0.837, 0.904], handR: [-1.69, -0.361, 1.347] },
  flourish: { handR: [-1.782, 1.05, 0.615], handL: [1.846, 0.129, 1.27], head: [0.06, -0.348] },
  sequence: ['jab', 'sweep', 'uppercut', 'straight', 'jab'],
  blows: {
    jab: [
      { handL: [1.873, -0.146, 0.612], chest: [0, 0.29, 0] },
      { handL: [0.367, 0.033, 1.874], chest: [0.209, -0.622, 0], hip: [0, -0.39, 0.372] },
      { handL: [0.473, 0.276, 1.599], chest: [0.247, -0.733, 0] },
    ],
    straight: [
      { handR: [-1.852, 1.864, -0.111], chest: [-0.183, -0.659, 0.31] },
      { handR: [-0.621, 0.247, 1.756], hip: [0, -0.789, 0.381], chest: [0.594, 0.384, -0.087] },
      { handR: [-0.781, -0.684, 1.224], chest: [0.296, 0.667, 0] },
    ],
    uppercut: [
      { hip: [0, -0.693, 0.013], handL: [1.37, -1.172, 0.283], chest: [0.183, 0.581, 0] },
      { handL: [0.357, 0.951, 1.693], chest: [0.09, -0.705, 0], hip: [0, -0.011, 0.371] },
      { handL: [1.071, 1.937, 0.843], chest: [-0.162, -0.804, 0] },
    ],
    sweep: [
      { handL: [2.32, -0.18, 0.351], chest: [0.171, 0.741, 0] },
      { handL: [0.11, -0.387, 1.641], hip: [0, -0.654, 0.548], chest: [0.329, -0.684, 0] },
      { handL: [-0.247, -0.411, 1.267], chest: [0.367, -0.963, 0] },
    ],
    fallingSlam: [
      { chest: [-0.057, 0.528, 0], handL: [1.567, 0.831, 0.944], plant: 0 },
      { hip: [0, -0.734, 0.289], chest: [0.377, -0.371, 0], handL: [0.396, -0.898, 1.436] },
      { hip: [0, -0.606, 0], handL: [0.963, -1.082, 0.711] },
    ],
  },
});
