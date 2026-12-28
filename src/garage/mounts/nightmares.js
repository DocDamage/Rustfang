// Where the garage bolts things onto the Nightmares' plain models. The built machines carry places of their own.
import { nightly } from '../../config/nightmares.js';
import { COACHES } from '../../vehicles/nightmares/coaches.js';
import { rack } from '../../vehicles/road/rack.js';

export const NIGHTMARE_MOUNTS = nightly((row, id) => {
  const { long, wide, floor, hood, roof, front, rear } = COACHES[id];
  return rack({
    scale: 1, nose: [floor + 0.14, long / 2 - 0.1], motor: [0, hood + 0.06, long * 0.24], roof: [0, roof, -0.3],
    guns: [wide * 0.8, hood + 0.1, long * 0.14], elbow: [0.56, 0.6, 0.22],
    wheels: { frontWheel: { w: front[1], bot: [0, 0, 0] }, rearWheel: { w: rear[1], bot: [0.08, 0, 0] } },
    panels: [['door', 0.06, 0.5, 0.8], ['quarter', 0.24, 0.3, 0.9], ['wing', 0.24, 0.3, 0.9]],
  });
});
