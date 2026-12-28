// Coming down hard on purpose: everyone nearby is thrown.
import { strikeSphere } from '../combat/hits.js';

const SLAM = { damage: 14, knock: [11, 15], heavy: true, stop: 0.08, kind: 'launch' };

export function bodySlam(f, world, power = 1) {
  const { x, y, z } = f.body;
  strikeSphere(world, f, [], SLAM, x, y + 1, z, 5.5 * power, power);
  world.events.emit('slam', { x, y, z, power, by: f });
}
