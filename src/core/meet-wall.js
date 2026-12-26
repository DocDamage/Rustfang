// What happens when a body runs into something upright: the knock is noted, and a robot hops it or climbs it.
import { ROBOT } from '../config/robot.js';
import { cancelAttack } from '../combat/attack.js';
import { coveredBetween } from '../physics/queries.js';
import { canStick, startClimb } from '../robots/climb.js';
import { gearOf } from '../traversal/gear.js';
import { skims, startWallRun } from '../traversal/wall-run.js';

export function noteImpact(f, world) {
  const w = f.body.wall;
  if (!w.hit || w.speed < 5) return;
  f.impact.at = world.time;
  f.impact.speed = w.speed;
  f.impact.nx = w.nx;
  f.impact.nz = w.nz;
  f.impact.shape = w.shape;
  if (w.speed < 11) return;
  f.marks.crash = world.time;
  f.marks.crashSpeed = w.speed;
  world.events.emit('crash', f);
}

/** Low obstacles are hopped without losing speed; tall ones are climbed. */
export function meetWall(f, cmd, vx, vz, world) {
  const b = f.body;
  const w = b.wall;
  if (!w.hit) return;
  noteImpact(f, world);
  const busy = f.sign.on || f.super.on || f.tie.kind
    || (f.attack.move && !(f.attack.phase === 'recovery' && !b.grounded));
  if (busy || f.climb.active || (f.gear.on && gearOf(f) !== 'skates')) return;
  if (canStick(f, cmd, w, world)) {
    cancelAttack(f, true);
    const running = (!b.grounded || w.speed > 4) && skims(w, vx, vz, cmd);
    startClimb(f, w, w.speed, world);
    if (running) {
      startWallRun(f, w, vx, vz);
      world.events.emit('wallRun', f);
    }
    return;
  }
  const { shape } = w;
  if (!shape || shape.rise || w.speed < 4) return;
  const rise = shape.maxY - b.y;
  if (rise <= b.step || rise > ROBOT.vaultHeight) return;
  // Without room above there is no hopping over it, only hanging under the ceiling for ever.
  const head = b.y + b.height;
  if (coveredBetween(world.colliders, b.x, b.z, b.radius * 0.5, head - 0.1, head + rise)) return;
  b.vy = Math.max(b.vy, Math.sqrt(2 * ROBOT.gravity * (rise + 0.3)));
  b.grounded = false;
  f.hop.until = world.time + 0.3;
  f.hop.vx = vx;
  f.hop.vz = vz;
  f.marks.vault = world.time;
}
