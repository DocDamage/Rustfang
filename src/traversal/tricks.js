// Names the flourish a robot is doing, for the animation. Tricks never change what the simulation does.
import { PARKOUR } from '../config/traversal.js';
import { readWish } from '../robots/steering.js';

export function startTrick(f, name, world, time = PARKOUR.flipTime, way = 1) {
  f.trick.name = name;
  f.trick.at = world.time;
  f.trick.time = time;
  f.trick.way = way;
}

/** Front, back or side flip depending on where the stick points, or a spin when it is let go. */
export function flipToward(f, cmd, world) {
  const w = readWish(cmd);
  if (w.size < 0.25) {
    startTrick(f, 'corkscrew', world);
    return;
  }
  const ahead = w.x * Math.sin(f.yaw) + w.z * Math.cos(f.yaw);
  const left = w.x * Math.cos(f.yaw) - w.z * Math.sin(f.yaw);
  if (Math.abs(left) > Math.abs(ahead)) startTrick(f, 'sideflip', world, PARKOUR.flipTime, Math.sign(left));
  else startTrick(f, ahead > 0 ? 'frontflip' : 'backflip', world);
}
