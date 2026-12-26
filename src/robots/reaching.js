// Poses with the wrists given as places in the robot's own space, measured from the ground between its feet, instead of
// from the chest. Easier to think about for anybody who bends a lot.
import { pose } from './pose.js';

export const makeReaching = (rig) => function reaching({ left, right, ...fields }, base = null) {
  const [hipX, hipY, hipZ] = fields.hip ?? [0, 0, 0];
  const lean = fields.hipRot?.[0] ?? 0;
  const bow = lean + (fields.chest?.[0] ?? 0);
  const y = rig.hipHeight + hipY + rig.waist * Math.cos(lean) + rig.chestRise * Math.cos(bow);
  const z = hipZ + rig.waist * Math.sin(lean) + rig.chestRise * Math.sin(bow);
  const [sin, cos] = [Math.sin(bow), Math.cos(bow)];
  const hand = ([a, b, c]) => [a - hipX, (b - y) * cos + (c - z) * sin, (c - z) * cos - (b - y) * sin];
  return pose({ ...fields, handL: hand(left), handR: hand(right) }, base);
};
