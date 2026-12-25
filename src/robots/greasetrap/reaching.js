import { RIG_GREASETRAP as RIG } from '../../config/rigs/greasetrap.js';
import { pose } from '../pose.js';

/**
 * A pose with the wrists given as places in the robot's own space, measured from the ground between his feet, instead
 * of from the chest. Easier to think about when the hands do half the walking.
 */
export function reaching({ left, right, ...fields }, base = null) {
  const [hipX, hipY, hipZ] = fields.hip ?? [0, 0, 0];
  const lean = fields.hipRot?.[0] ?? 0;
  const bow = lean + (fields.chest?.[0] ?? 0);
  const y = RIG.hipHeight + hipY + RIG.waist * Math.cos(lean) + RIG.chestRise * Math.cos(bow);
  const z = hipZ + RIG.waist * Math.sin(lean) + RIG.chestRise * Math.sin(bow);
  const [sin, cos] = [Math.sin(bow), Math.cos(bow)];
  const hand = ([a, b, c]) => [a - hipX, (b - y) * cos + (c - z) * sin, (c - z) * cos - (b - y) * sin];
  return pose({ ...fields, handL: hand(left), handR: hand(right) }, base);
}

export const GUARD = reaching({
  hip: [0, -0.1, -0.3], hipRot: [0.3, 0, 0], chest: [0.26, 0, 0], head: [0.02, 0],
  left: [1.6, 0.78, 1.2], right: [-1.6, 0.78, 0.95], elbowL: 0.35, elbowR: 0.35,
  footL: [0.84, 0, -0.1, 0], footR: [-0.84, 0, -0.3, 0], plant: 1,
});
