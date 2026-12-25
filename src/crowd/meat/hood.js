// Hellblock: everybody on the hood leaves at once, on a burst of nitro.
import { spreadOut } from './spec.js';

export function shootHood(f, spec, from, way, send, world) {
  const count = f.meat.cargo.length;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  for (let i = 0; i < count; i++) {
    const side = (i - (count - 1) / 2) * 0.7;
    send('body', { x: from.x + cos * side, y: from.y + 0.4, z: from.z - sin * side },
      spreadOut(way, spec.speed, spec.spread, world.rng), { target: way.target });
  }
  // The nitro has to push against something.
  const back = f.shootsBack ? -1 : 1;
  f.body.vx += sin * spec.kick * back;
  f.body.vz += cos * spec.kick * back;
}
