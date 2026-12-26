// Each truss extends the forearm. Swing the long weapons in opposition to avoid tangling the reels.
import { RIG_BACKDRAFT } from '../../config/rigs/backdraft.js';
import { serviceStyle } from '../../vehicles/industrial/forms.js';

export const STYLE = serviceStyle('backdraft', RIG_BACKDRAFT, {
  height: -0.182, lean: 0.013, yaw: 0.065, pace: 4.38, heavy: 0.413,
  left: [1.511, -1.292, 0.536], right: [-1.527, -1.32, 0.617],
  walk: { handL: [1.487, -1.139, 0.857], handR: [-1.416, -1.276, 0.404] },
  flourish: { handL: [1.749, 1.15, 0.441], handR: [-1.677, 1.126, 0.474], head: [-0.28, 0] },
  sequence: ['sweep', 'straight', 'jab', 'uppercut', 'fallingSlam'],
  blows: {
    jab: [
      { chest: [0, 0.391, 0], handL: [1.723, 0.284, 0.547] },
      { chest: [0.229, -0.46, 0], handL: [0.53, 0.336, 1.866] },
      { handL: [1.061, -0.337, 1.492] },
    ],
    straight: [
      { handR: [-1.529, 1.717, 0.16], chest: [-0.351, -0.372, 0.281] },
      { handR: [-0.428, 0.205, 1.723], chest: [0.254, 0.514, -0.036], hip: [0, -0.52, 0.33] },
      { handR: [-0.471, -0.847, 1.247], chest: [0.372, 0.556, -0.136] },
    ],
    uppercut: [
      { hip: [0, -0.81, -0.31], handL: [1.49, -1.07, 0.53], handR: [-1.39, -1.21, 0.119] },
      { handL: [0.846, 0.904, 1.694], handR: [-0.827, 0.966, 1.819], hip: [0, -0.05, 0.401] },
      { handL: [0.986, 1.428, 1.04], handR: [-1.13, 1.316, 1.319] },
    ],
    sweep: [
      { hip: [0, -0.505, 0], chest: [0.061, 0.321, 0], handL: [2.341, -0.691, 0.298] },
      { hip: [0, -0.772, 0.423], chest: [0.207, -0.756, 0], handL: [0.306, -0.582, 1.55] },
      { chest: [0.373, -0.848, 0], handL: [0.062, -0.419, 1.236] },
    ],
    fallingSlam: [
      { handR: [-1.945, 1.34, 0.228], handL: [1.864, 1.399, 0.161], plant: 0 },
      { hip: [0, -0.876, 0.382], chest: [0.24, 0, 0], handL: [0.979, -0.63, 1.23], handR: [-0.981, -0.677, 1.303] },
      { hip: [0, -0.473, 0], handL: [1.379, -1.117, 0.847], handR: [-1.439, -1.091, 0.909] },
    ],
  },
});
