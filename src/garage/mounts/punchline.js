import { rack } from '../../vehicles/road/rack.js';

export const MOUNTS = rack({
  scale: 1.02, nose: [0.56, 2.08], motor: [0, 1.28, 1.2], roof: [0, 2.36, -0.2], guns: [0.8, 1.18, 0.7],
  elbow: [0.62, 0.62, 0.24],
  wheels: { frontWheel: { w: 0.32, bot: [0, 0, 0] }, rearWheel: { w: 0.34, bot: [0.08, 0, 0] } },
  panels: [['door', 0.08, 0.5, 0.8], ['quarter', 0.24, 0.3, 0.9], ['wing', 0.24, 0.3, 0.9]],
});
