// Launch pads, boost strips and hoops.
import { ZONES } from '../config/arena.js';
import { TURBO } from '../config/turbo.js';
import { startTrick } from '../traversal/tricks.js';
import { CAR } from './fighter.js';

const DROP = 30; // gravity used to work out how hard a pad must push

function onPlate(f, z) {
  const b = f.body;
  const dx = b.x - z.x;
  const dz = b.z - z.z;
  return b.y < z.y + 1.2 && b.y > z.y - 0.5 && Math.abs(dx * z.cos - dz * z.sin) < z.hx + 0.6
    && Math.abs(dx * z.sin + dz * z.cos) < z.hz + 0.6;
}

const ACTIONS = {
  pad(f, z, world) {
    const b = f.body;
    if (world.time < z.readyAt || !onPlate(f, z) || b.vy > 2) return;
    z.readyAt = world.time + ZONES.padRest;
    b.vy = Math.sqrt(2 * (f.form === CAR ? DROP : 36) * z.height);
    const ahead = b.vx * z.sin + b.vz * z.cos;
    if (ahead < ZONES.padForward) {
      b.vx += z.sin * (ZONES.padForward - ahead);
      b.vz += z.cos * (ZONES.padForward - ahead);
    }
    b.grounded = false;
    f.air.flips = 0;
    f.jump.charging = false;
    if (f.form !== CAR) startTrick(f, 'corkscrew', world, 0.7);
    world.events.emit('pad', f);
  },
  strip(f, z, world) {
    const b = f.body;
    if (!b.grounded || !onPlate(f, z)) return;
    const top = f.form === CAR ? ZONES.stripSpeed : ZONES.stripRobot;
    const ahead = b.vx * z.sin + b.vz * z.cos;
    // Works both ways, so a strip never fights someone coming back over it.
    const way = ahead < -4 ? -1 : 1;
    const add = Math.max(0, top - Math.abs(ahead)) * way;
    b.vx += z.sin * add;
    b.vz += z.cos * add;
    if (world.time > z.readyAt) world.events.emit('strip', f);
    z.readyAt = world.time + 0.6;
  },
  hoop(f, z, world) {
    const { body: b, prev } = f;
    if (world.time < z.readyAt) return;
    const before = (prev.x - z.x) * z.sin + (prev.z - z.z) * z.cos;
    const after = (b.x - z.x) * z.sin + (b.z - z.z) * z.cos;
    if (before * after > 0 || before === after) return;
    const across = (b.x - z.x) * z.cos - (b.z - z.z) * z.sin;
    if (Math.hypot(across, b.y + 1 - z.middle) > z.hx) return;
    z.readyAt = world.time + ZONES.hoopRest;
    f.turbo.value = Math.min(TURBO.max, f.turbo.value + ZONES.hoopTurbo);
    b.vx *= ZONES.hoopKick;
    b.vz *= ZONES.hoopKick;
    world.events.emit('hoop', { by: f, zone: z });
  },
};

export function tickZones(f, world) {
  for (const zone of world.zones) ACTIONS[zone.kind](f, zone, world);
}
