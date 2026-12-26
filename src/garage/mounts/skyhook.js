import { sockets } from '../../vehicles/industrial/sockets.js';

export const MOUNTS = sockets({
  front: 2.91, engine: [0, 1.17, -2.24], elbow: [0.31, 0.38, 1.54],
  wheels: { frontWheel: { w: 0.27 }, secondWheel: { w: 0.27 }, thirdWheel: { w: 0.27 },
    fourthWheel: { w: 0.27 }, fifthWheel: { w: 0.27 }, rearWheel: { w: 0.27 } },
  guns: [0.93, 1.57, 1.79], junk: [0, 1.88, 1.56], back: -1.02,
  plates: [[0.824, 0.76], [0.622, 0.87]],
});
