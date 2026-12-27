import { tickFluid, sampleFluid } from '../physics/fluid.js';
// The contact solver keeps swimming controls and shore collisions. A damped
// waterplane spring moves the support above/below the nominal loaded draft.
import { SWIM } from '../config/swim.js';
import { CAR, flatSpeed } from '../core/fighter.js';
import { endSlide } from '../traversal/slide.js';
import { waterAt } from '../physics/land.js';
import { disturb, sampleWaves, LIFETIME } from '../physics/waves.js';

const wave = {};
function buoyancy(f, dt) {
  const b = f.body, car = f.form === CAR;
  const stiffness = car ? 56 : 36;
  const damping = car ? 10 : 8;
  const targetRate = wave.velocity + wave.dx * b.vx + wave.dz * b.vz;
  // Implicit damping keeps fast entries stable at low frame rates.
  b.bob = (b.bob + dt * (stiffness * (wave.height - b.heave) + damping * targetRate))
    / (1 + damping * dt + stiffness * dt * dt);
  b.heave = Math.max(-.38, Math.min(.32, b.heave + b.bob * dt));
  const follow = 1 - Math.exp(-6 * dt);
  b.waterX += (wave.dx - b.waterX) * follow;
  b.waterZ += (wave.dz - b.waterZ) * follow;
  const speed = flatSpeed(f);
  const limit = car ? SWIM.car : SWIM.robot;
  const excess = Math.max(0, speed - limit);
  const drag = (car ? .013 : .021) * speed;
  const brake = 1 - excess * (1 - Math.exp(-SWIM.drag * dt)) / Math.max(1, speed);
  b.vx = (b.vx * brake - 9.81 * wave.dx * dt) / (1 + drag * dt);
  b.vz = (b.vz * brake - 9.81 * wave.dz * dt) / (1 + drag * dt);
}

export function tickWater(world, dt) {
  tickFluid(world, dt);
  const rings = world.rings;
  while (rings?.length && (world.time < rings[0].time || world.time - rings[0].time > LIFETIME)) rings.shift();
  if (!world.sinking && !world.colliders.land?.waterAt) return;
  for (const f of world.fighters) {
    const b = f.body;
    if (!f.alive || !b.afloat) {
      f.swims = false;
      b.heave = 0;
      continue;
    }
    sampleWaves(b.x, b.z, world.time, wave);
    sampleFluid(world.fluid, b, wave);
    if (!f.swims || !Number.isFinite(b.bob)) {
      f.arms.burn = 0;
      if (f.slide.on) endSlide(f);
      b.heave = b.waterX = b.waterZ = b.wakeDistance = 0;
      b.bob = -Math.min(5, b.landSpeed * .4);
      disturb(world, b, Math.min(1.6, .55 + b.landSpeed * .06));
      world.events.emit('splash', { target: f, x: b.x, y: waterAt(world.colliders.land,b.x,b.z) + wave.height,
        z: b.z, speed: b.landSpeed });
    }
    f.swims = true;
    buoyancy(f, dt);
    const speed = flatSpeed(f);
    b.wakeDistance += speed * dt;
    if (speed > 1 && b.wakeDistance >= 1.25) {
      disturb(world, b, Math.min(.88, speed * .072));
      b.wakeDistance = 0;
    }
  }
}
