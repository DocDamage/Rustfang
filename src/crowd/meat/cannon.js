// Guttermaw: in at the front, out of the barrel, one after another for as long as the button is held.
import { spreadOut } from './spec.js';

export function shootCannon(f, spec, from, way, send, world) {
  send('body', { x: from.x, y: from.y + 0.9, z: from.z }, spreadOut(way, spec.speed, spec.spread, world.rng),
    { target: way.target });
}
