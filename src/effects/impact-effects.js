// The optional red impact frame belongs to the last beat of a local finisher.
import { Vector3 } from 'three';
import { IMPACT } from '../config/comic.js';

const { red } = IMPACT;
const spot = new Vector3();

export function createImpactEffects(world, page, feel, options) {
  const card = page.uniforms.uImpact.value;
  let left = 0;
  let quiet = 0;
  let where = null;

  function strike(kind, x, y, z) {
    if (options.reducedMotion || !options.flashes || world.calm || quiet > 0 || feel.near(x, z) < IMPACT.near) return;
    if ((options.impactFX ?? 0.25) <= 0) return;
    left = IMPACT.time * (options.impactFX ?? 0.25);
    quiet = IMPACT.apart;
    where = [x, y, z];
    card.y = kind;
    world.events.emit('impactFrame', kind);
  }
  const at = (kind, f, up = 2.4) => strike(kind, f.body.x, f.body.y + up, f.body.z);
  world.events.on('finishBlow', ({ by, target, last }) => {
    if (last && (by === world.hero || target === world.hero)) at(red, target);
  });

  return {
    /** True while the world has to hold still. */
    get on() { return left > 0; },
    /** `dt` is real time. */
    update(dt, camera) {
      quiet = Math.max(0, quiet - dt);
      card.x = left > 0 ? 1 : 0;
      if (left <= 0) return;
      left -= dt;
      spot.set(...where).project(camera);
      card.z = spot.x * 0.5 + 0.5;
      card.w = spot.y * 0.5 + 0.5;
    },
  };
}
