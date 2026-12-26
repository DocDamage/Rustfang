import { rack } from '../../vehicles/road/rack.js';

export const MOUNTS = rack({
  scale: 0.95, nose: [0.446, 2.59], motor: [0, 0.976, 1.49], roof: [0, 1.39, -0.23], guns: [0.77, 0.959, 1.35],
  elbow: [0.49, 0.458, 0.23],
  wheels: { frontWheel: { w: 0.278, bot: [0.1, 0.11, 0] }, rearWheel: { w: 0.292, bot: [0.08, 0, 0] } },
  panels: [['door', 0.123, 0.404, 1.19], ['quarter', 0.242, 0.31, 1.23], ['wing', 0.242, 0.31, 1.23]],
});
