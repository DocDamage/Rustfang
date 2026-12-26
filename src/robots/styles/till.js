// His right hand stays low until the cut. His left hand never withdraws the offer.
import { RIG_TILL } from '../../config/rigs/till.js';
import { serviceStyle } from '../../vehicles/industrial/forms.js';

export const STYLE = serviceStyle('till', RIG_TILL, {
  height: -0.097, lean: 0.017, yaw: -0.187, pace: 2.09, heavy: 0.246,
  left: [1.542, 0.246, 1.135], right: [-1.269, -1.087, 0.508],
  walk: { handL: [0.811, -0.074, 1.102], handR: [-1.096, -0.727, 0.193] },
  flourish: { head: [0.441, 0.141], chest: [0.435, -0.197, 0], handR: [-1.432, 0.183, 0.768] },
  sequence: ['jab', 'sweep', 'uppercut', 'jab', 'straight'],
  blows: {
    jab: [
      { chest: [0.081, -0.434, 0], handR: [-0.948, -0.127, 0.169] },
      { chest: [0.136, 0.375, 0], handR: [-0.294, -0.01, 1.524], handL: [1.05, -0.19, 0.712] },
      { handR: [-0.634, -0.217, 1.312] },
    ],
    straight: [
      { hip: [0, -0.307, -0.194], handR: [-1.189, 1.394, 0.127], chest: [-0.152, -0.609, 0.185] },
      { hip: [0, -0.438, 0.527], handR: [-0.491, 0.216, 1.476], chest: [0.215, 0.464, -0.013] },
      { handR: [-0.185, -0.544, 1.152], chest: [0.164, 0.797, 0] },
    ],
    uppercut: [
      { hip: [0, -0.64, -0.035], handR: [-1.446, -0.711, 0.227], chest: [0.217, -0.673, 0] },
      { handR: [-0.493, 0.969, 1.325], chest: [-0.019, 0.496, 0], hip: [0, -0.039, 0.421] },
      { handR: [-0.426, 1.453, 0.563], chest: [-0.076, 0.649, 0] },
    ],
    sweep: [
      { handR: [-1.717, -0.454, 0.263], chest: [0.085, -0.688, 0] },
      { hip: [0, -0.68, 0.352], chest: [0.142, 0.482, -0.181], handR: [-0.124, -0.34, 1.376] },
      { handR: [0.412, -0.275, 0.814], chest: [0.129, 0.941, 0] },
    ],
    fallingSlam: [
      { handR: [-1.213, 1.496, 0.325], chest: [-0.146, -0.534, 0.128], plant: 0 },
      { hip: [0, -0.964, 0.327], chest: [0.493, 0.453, 0], handR: [-0.563, -0.349, 1.387] },
      { handR: [-0.619, -0.614, 1.089], chest: [0.177, 0.692, 0] },
    ],
  },
});
