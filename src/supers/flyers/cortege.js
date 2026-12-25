// A ghost hearse. Walls do not stop it, but they do not enjoy it either.
import { ULTIMATES } from '../../config/ultimates.js';
import { scar } from '../../city/scars.js';
import { castSegment } from '../../physics/queries.js';
import { floorUnder, homeIn, landWith } from '../flyers.js';

const { procession } = ULTIMATES;

export default function cortege(s, dt, world) {
  if (s.target?.canBeHit()) homeIn(s, s.target.body.x, s.y, s.target.body.z, procession.turn, dt);
  s.vy = 0;
  const [nx, nz] = [s.x + s.vx * dt, s.z + s.vz * dt];
  s.bounces -= dt; // until it may mark another wall
  if (s.bounces <= 0 && castSegment(world.colliders, s.x, s.y + 1.6, s.z, nx, s.y + 1.6, nz) < 1) {
    s.bounces = 0.12;
    scar(world, nx, s.y + 2, nz, procession.scar, procession.wall, s.by);
    world.events.emit('ghostWall', s);
  }
  s.x = nx;
  s.z = nz;
  const floor = floorUnder(s, world);
  if (Math.abs(floor - s.y) < 3) s.y += (floor - s.y) * Math.min(1, dt * 12);
  s.yaw = Math.atan2(s.vx, s.vz);
  landWith(s, procession.part, procession.radius, procession.knock, procession.stop, procession.name, world);
}
