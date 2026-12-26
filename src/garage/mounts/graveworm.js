import { sockets } from '../../vehicles/industrial/sockets.js';

export const MOUNTS = sockets({
  front: 2.41, engine: [0, 1.98, -0.58], elbow: [0.31, 0.41, 1.54],
  wheels: { trackFront: { w: 0.46 }, trackRear: { w: 0.46 } }, lost: 'trackRear',
  guns: [1.05, 1.51, 1.25], junk: [0, 2.13, 0.49], back: -1.01,
  plates: [[0.967, 0.83], [0.73, 0.904]],
});
