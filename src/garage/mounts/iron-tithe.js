import { rack } from '../../vehicles/road/rack.js';

export const MOUNTS = rack({
  scale: 1.15, nose: [0.72, 3.02], motor: [0, 2.44, 0.61], roof: [0, 2.32, -1.1], guns: [0.78, 2.32, 1.93],
  elbow: [0.49, 0.9, 0.72],
  wheels: {
    frontWheel: { w: 0.41, bot: [0, 0, -0.16] }, bogie: { w: 0.41 }, rearWheel: { w: 0.41, bot: [0.12, 0.09, 0] },
  },
  panels: ['shoulderShutter', 'vaultShutter', 'armShutter'].map((name) => [name, 0.234, 1.09, 0.92]),
});
