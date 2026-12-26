// The black water where blocks used to be. Nobody drowns in it: machines float, swim, and climb back out.
import { CITY } from '../config/city.js';
import { SWIM } from '../config/swim.js';
import { CAR, flatSpeed } from '../core/fighter.js';
import { endSlide } from '../traversal/slide.js';
import { waterAt } from '../physics/land.js';

/** Whatever comes in faster than a machine can swim is slowed by the water. */
function drag(f, dt) {
  const { body: b } = f;
  const speed = flatSpeed(f);
  const most = f.form === CAR ? SWIM.car : SWIM.robot;
  if (speed <= most) return;
  const k = (most + (speed - most) * Math.exp(-SWIM.drag * dt)) / speed;
  b.vx *= k;
  b.vz *= k;
}

export function tickWater(world, dt) {
  if (!world.sinking && !world.colliders.land?.waterAt) return;
  for (const f of world.fighters) {
    const { body: b } = f;
    const wet = f.alive && b.afloat;
    if (wet && !f.swims) {
      f.arms.burn = 0; // the one good thing about it
      if (f.slide.on) endSlide(f);
      world.events.emit('splash', { target: f, x: b.x, y: waterAt(world.colliders.land,b.x,b.z),
        z: b.z, speed: b.landSpeed });
    }
    f.swims = wet;
    if (wet) drag(f, dt);
  }
}
