import { rack } from '../../vehicles/road/rack.js';

// Oversized tires replace each triple with a brace, leaving travel for the larger treads.
export const MOUNTS = rack({
  scale: 0.87, nose: [0.42, 3.511], motor: [0, 1.533, -0.826], roof: [0, 1.527, 1.038], guns: [0.562, 1.516, 1.76],
  elbow: [0.49, 0.743, 1.37],
  wheels: { frontWheel: { w: 0.197 }, cabWheel: { w: 0.197 }, middleWheel: { w: 0.197 }, trailer: { w: 0.197 },
    tag: { w: 0.197 }, skate: { w: 0.197 } },
  panels: ['cab', 'coach', 'caboose'].map((name) => [name, 0.193, 0.49, 1.155]),
});
