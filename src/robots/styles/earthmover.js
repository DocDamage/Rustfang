// Left shield up. All the cutting is done from ground level.
import { RIG_EARTHMOVER } from '../../config/rigs/earthmover.js';
import { serviceStyle } from '../../vehicles/industrial/forms.js';

export const STYLE = serviceStyle('earthmover', RIG_EARTHMOVER, {
  height: -0.26, lean: 0.075, yaw: -0.207, pace: 2.68, heavy: 0.491,
  left: [1.447, -0.65, 1.288], right: [-1.61, -1.184, 0.609],
  walk: { handL: [1.348, -0.569, 1.379], handR: [-1.508, -1.225, 0.201] },
  flourish: { handR: [-1.212, 1.159, 0.782], handL: [1.238, 0.27, 1.134], chest: [-0.225, 0.247, 0] },
  sequence: ['jab', 'sweep', 'uppercut', 'straight', 'fallingSlam'],
  blows: {
    jab: [
      { handR: [-1.51, -0.39, 0.423], chest: [0.111, -0.496, 0] },
      { handR: [-0.512, 0.031, 1.879], chest: [0.073, 0.431, 0] },
      { handR: [-0.61, -0.376, 1.51] },
    ],
    straight: [
      { handL: [1.017, 1.171, 0.889], handR: [-1.041, 1.771, 0.628], chest: [-0.279, -0.228, 0] },
      { handL: [0.697, -0.482, 1.906], handR: [-0.45, -0.529, 1.807], hip: [0, -0.51, 0.422] },
      { chest: [0.341, 0.308, 0], handR: [-0.936, -1.091, 1.102] },
    ],
    uppercut: [
      { hip: [0, -0.84, 0.05], handR: [-1.132, -1.305, 0.639], chest: [0.326, -0.362, 0] },
      { hip: [0, 0, 0.387], handR: [-0.28, 1.281, 1.431], chest: [-0.137, 0.46, 0] },
      { handR: [-0.817, 1.84, 1.053] },
    ],
    sweep: [
      { chest: [0.056, 0.401, 0], handL: [1.679, -0.33, 0.413] },
      { chest: [0.179, -0.493, 0], handL: [0.36, -0.159, 1.891], hip: [0.069, -0.54, 0.512] },
      { handL: [0.651, -0.514, 1.517] },
    ],
    fallingSlam: [
      { handR: [-1.314, 1.91, 0.208], handL: [1.641, 1.029, 0.147], plant: 0 },
      { hip: [0, -0.991, 0.362], chest: [0.304, 0.212, 0], handR: [-0.587, -1.027, 1.286] },
      { hip: [0, -0.699, 0], handL: [1.512, -1.094, 0.891] },
    ],
  },
});
