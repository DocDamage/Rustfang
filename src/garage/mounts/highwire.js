import { rack } from '../../vehicles/road/rack.js';

const roller = { w: 0.17, bot: [0.05, 0, 0] };
const rig = rack({
  scale: 0.8, nose: [0.4, 2.7], motor: [0, 0.76, 0.9], roof: [0, 0.98, -0.6], guns: [0.56, 0.72, 0.6],
  elbow: [0.44, 0.44, 0.3],
  wheels: { noseWheel: roller, frontWheel: roller, midWheel: roller, rearWheel: roller, tailWheel: roller },
  panels: [['door', 0.06, 0.28, 0.8], ['wing', 0.14, 0.18, 0.9], ['quarter', 0.16, 0.18, 0.9]],
});

export const MOUNTS = { ...rig, lostWheels: { 1: ['rearWheelL', 'tailWheelL'], '-1': ['rearWheelR', 'tailWheelR'] } };
