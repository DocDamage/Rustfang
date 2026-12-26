// Wind the right elbow out to clear the shaft, then bring it through the target from below.
import { RIG_SKYHOOK } from '../../config/rigs/skyhook.js';
import { serviceStyle } from '../../vehicles/industrial/forms.js';

export const STYLE = serviceStyle('skyhook', RIG_SKYHOOK, {
  height: -0.136, lean: 0.016, yaw: 0.158, pace: 3.37, heavy: 0.278,
  left: [1.091, -1.214, 0.57], right: [-1.689, -0.683, 1.167],
  walk: { handL: [1.121, -1.139, 0.344], handR: [-1.514, -0.54, 1.203] },
  flourish: { handR: [-2.06, 0.561, 0.643], handL: [0.321, 1.109, 1.023], head: [-0.42, -0.273] },
  sequence: ['jab', 'straight', 'uppercut', 'sweep', 'fallingSlam'],
  blows: {
    jab: [
      { handR: [-1.631, 0.514, 0.498], chest: [-0.046, -0.431, 0.034] },
      { handR: [-0.866, 0.188, 1.762], chest: [0.346, 0.523, -0.362], hip: [0.105, -0.53, 0.414] },
      { handR: [-0.784, -0.325, 1.484], chest: [0.123, 0.37, 0] },
    ],
    straight: [
      { handR: [-2.155, -0.871, 0.006], hip: [0, -0.617, -0.223], chest: [0.271, -0.838, 0.31] },
      { handR: [-0.353, 0.432, 1.732], chest: [0.072, 0.399, 0.092], hip: [0, -0.233, 0.428] },
      { handR: [-0.367, 1.814, 1.24], chest: [-0.121, 0.92, -0.072] },
    ],
    uppercut: [
      { hip: [0, -0.476, 0], handR: [-1.243, -0.657, 1.059], chest: [0.197, -0.644, 0] },
      { hip: [0, 0.036, 0.341], chest: [-0.123, 0.57, 0], handR: [-0.37, 1.291, 1.618] },
      { handR: [-1.43, 1.308, 0.727], chest: [-0.071, 0.788, -0.129] },
    ],
    sweep: [
      { hip: [0, -0.446, -0.082], handL: [1.533, -0.61, 0.462], chest: [0.182, 0.64, 0] },
      { hip: [0, -0.793, 0.617], handL: [0.415, -0.47, 1.744], chest: [0.205, -0.586, 0] },
      { handL: [0.791, -0.524, 1.17], chest: [0.17, -0.749, 0] },
    ],
    fallingSlam: [
      { handR: [-1.532, 1.731, -0.258], handL: [1.876, -0.48, 0.312], plant: 0 },
      { hip: [0, -0.931, 0.349], handR: [-0.312, -0.284, 1.743], chest: [0.815, 0.428, -0.1] },
      { hip: [0, -0.624, 0], handR: [-1.248, -0.783, 0.713], chest: [0.428, 0.737, 0] },
    ],
  },
});
