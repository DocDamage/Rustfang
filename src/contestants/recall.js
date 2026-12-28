// The machine travels only during a recall. Its normal fighter command never runs while the contestant is out.
import { rememberPrevious } from '../core/fighter.js';
import { turnToward } from '../core/maths.js';
import { moveBody } from '../physics/body.js';
import { castSegment, groundAt } from '../physics/queries.js';

const ground = {};
const turns = [0, 0.65, -0.65, 1.2, -1.2, 1.65, -1.65, 2.15, -2.15];

export function park(machine) {
  const body = machine.body;
  body.vx = body.vy = body.vz = 0;
  machine.car.boosting = false;
  machine.car.drifting = false;
  machine.car.steer = 0;
}

function room(set, body, angle, length) {
  const sin = Math.sin(angle), cos = Math.cos(angle);
  const width = body.radius * 0.82;
  for (const side of [-1, 0, 1]) {
    const x = body.x + cos * width * side, z = body.z - sin * width * side;
    const mid = body.y + Math.min(1.0, body.height * 0.45);
    if (castSegment(set, x, mid, z, x + sin * length, mid, z + cos * length) < 0.98) return false;
  }
  const bottom = groundAt(set, body.x + sin * length, body.z + cos * length, body.y + 0.35, 0.1, 0.1, ground).y;
  return body.y - bottom < 0.8;
}

export function callMachine(machine, human, world, current) {
  const b = machine.body, h = human.body;
  if (!machine.alive || machine.state !== 'ok' || !b.grounded) return null;
  const floor = groundAt(world.colliders, h.x, h.z, b.y + 1.3, 0.2, 0.25, ground).y;
  if (floor < b.y - 1.0 || floor > b.y + 1.5) return null;
  const yaw = Math.atan2(h.x - b.x, h.z - b.z);
  return { x: h.x - Math.sin(yaw) * 2.55, z: h.z - Math.cos(yaw) * 2.55,
    age: 0, best: Infinity, stalled: 0, sign: current?.sign ?? 1 };
}

export function driveRecall(machine, order, world, dt) {
  const b = machine.body, set = world.colliders;
  const gap = Math.hypot(order.x - b.x, order.z - b.z);
  if (gap < 0.65) return 'arrived';
  if (!machine.alive || machine.state !== 'ok' || !b.grounded) return 'blocked';
  order.age += dt;
  if (gap < order.best - 0.18) {
    order.best = gap;
    order.stalled = 0;
  } else order.stalled += dt;
  if (order.age > 18 || order.stalled > 2.3) return 'blocked';
  const direct = Math.atan2(order.x - b.x, order.z - b.z);
  const length = Math.min(gap + 0.2, Math.max(1.55, b.radius * 1.45));
  const bend = turns.find((angle) => room(set, b, direct + angle * order.sign, length));
  if (bend === undefined) return 'blocked';
  rememberPrevious(machine);
  const heading = direct + bend * order.sign;
  const pace = Math.min(machine.form === 'car' ? 11 : 8, 2 + gap * 2);
  machine.yaw = turnToward(machine.yaw, heading, (machine.form === 'car' ? 4.2 : 9) * dt);
  const go = room(set, b, machine.yaw, Math.min(length, 1.18)) ? pace : 0;
  b.yaw = machine.yaw;
  Object.assign(b, { vx: Math.sin(machine.yaw) * go, vz: Math.cos(machine.yaw) * go, vy: -25 * dt });
  if (machine.form === 'car') machine.car.steer = Math.sin(heading - machine.yaw) * 0.45;
  moveBody(set, b, dt);
  return 'coming';
}
