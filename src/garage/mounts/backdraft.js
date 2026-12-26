import { sockets } from '../../vehicles/industrial/sockets.js';

export const MOUNTS = sockets({
  front: 2.84, engine: [0, 2.524, -1.78], elbow: [0.31, 0.51, 1.54],
  wheels: { frontWheel: { w: 0.329 }, midWheel: { w: 0.329 }, rearWheel: { w: 0.329 } },
  guns: [1, 1.63, 1.92], junk: [0, 2.35, 1.95], back: -1.37,
  plates: [[0.932, 0.81], [0.691, 0.897]],
});
