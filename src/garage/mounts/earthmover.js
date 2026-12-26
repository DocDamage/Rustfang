import { sockets } from '../../vehicles/industrial/sockets.js';

export const MOUNTS = sockets({
  front: 3.23, engine: [0, 1.8, -1.121], elbow: [0.31, 0.659, 1.54],
  wheels: { frontWheel: { w: 0.513 }, rearWheel: { w: 0.513 } },
  guns: [0.842, 1.698, 0.939], junk: [0, 2.35, -0.1], back: -1.31,
  plates: [[1.03, 0.79], [0.781, 1.17]],
});
