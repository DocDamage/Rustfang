// Fighters on the tower when it goes: carried along with it, until they leap or it breaks apart under them.
import { TOWER } from '../config/ruin.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { CAR } from '../core/fighter.js';
import { readWish } from '../robots/steering.js';
import { startTrick } from '../traversal/tricks.js';
import { tipped } from './tower-plan.js';

const REACH = 1.8;
const spot = { x: 0, y: 0, z: 0 };

/** True for anyone standing on or hanging from the box above a height. */
export function isOn(f, box, above) {
  const { x, y, z } = f.body;
  return f.alive && y > above - 0.5 && y < box.y1 + 12 && x > box.x0 - REACH && x < box.x1 + REACH
    && z > box.z0 - REACH && z < box.z1 + REACH;
}

/** Remembers where on the tower a fighter is. */
export function board(f, tower, now) {
  const { plan: { frame }, angle } = tower;
  const dx = f.body.x - frame.x;
  const dz = f.body.z - frame.z;
  const s = dx * frame.dx + dz * frame.dz;
  const h = f.body.y - frame.y;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  f.riding = { tower, along: s * cos - h * sin, up: s * sin + h * cos, across: dx * frame.dz - dz * frame.dx, at: now };
  Object.assign(f.climb, { active: false, run: 0 });
  f.swing.kind = '';
  f.gear.on = false;
}

function leave(f, up, outX, outZ) {
  const b = f.body;
  f.riding = null;
  b.vx += outX;
  b.vz += outZ;
  b.vy = Math.max(b.vy, 0) + up;
  b.grounded = false;
}

/** Moves a rider with the tower. Jump, flip or dodge to get off. */
export function carryRider(f, cmd, tower, dt, world) {
  const { plan: { frame }, angle } = tower;
  const b = f.body;
  const { along, up, across } = f.riding;
  tipped(frame, along, up, across, angle, spot);
  b.vx = Math.max(-40, Math.min(40, (spot.x - b.x) / dt));
  b.vy = Math.max(-40, Math.min(40, (spot.y - b.y) / dt));
  b.vz = Math.max(-40, Math.min(40, (spot.z - b.z) / dt));
  Object.assign(b, { x: spot.x, y: spot.y, z: spot.z, grounded: true });
  if (!wasPressed(cmd, ACT.jump | ACT.transform | ACT.shield | ACT.dash)) return;
  const w = readWish(cmd);
  // Without a direction, off the nearer side: straight up would mean coming down with the rubble.
  const side = across < 0 ? -1 : 1;
  const [x, z] = w.size > 0.2 ? [w.x, w.z] : [frame.dz * side, -frame.dx * side];
  leave(f, TOWER.leapUp, x * TOWER.leapOut, z * TOWER.leapOut);
  if (f.form !== CAR) startTrick(f, 'frontflip', world, 0.6);
  world.events.emit('leapOff', f);
}

/** The tower has broken up: everyone still on it is thrown clear. */
export function throwRiders(world, tower) {
  const { frame } = tower.plan;
  for (const f of world.fighters) {
    if (f.riding?.tower !== tower) continue;
    f.body.vx *= 0.5;
    f.body.vz *= 0.5;
    leave(f, 17, frame.dz * 9 * Math.sign(f.riding.across || 1), -frame.dx * 9 * Math.sign(f.riding.across || 1));
    f.hurt.safe = world.time + 1.6;
  }
}
