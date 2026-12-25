// Bodies on curved surfaces. While riding, velocity and heading live in a flat frame that is carried over the surface
// by `body.tilt`, so driving and running work exactly as they do on the street, even upside down.
import { RIDE } from '../config/ride.js';
import { wrapAngle } from '../core/maths.js';
import { copyTurn, createTurn, noTurn, tidyTurn, turnBetween, turnFurther, turnVector } from '../core/turns.js';
import { createReading, nearCurve, readCurve } from './curves.js';

const read = createReading();
const v = { x: 0, y: 0, z: 0 };
const w = { x: 0, y: 0, z: 0 };
const step = createTurn();
const fresh = createTurn();

export const createRide = () => ({ on: false, curve: null, nx: 0, ny: 1, nz: 0, turn: -1, high: 0, over: false,
  // `vert` is a flight off a vertical lip, which keeps facing the wall. `turned` adds up every change in what a
  // heading means, for whoever steers by one.
  // `comeRound` is how far a car still has to spin to land facing down it.
  vert: false, comeRound: 0, turned: 0 });

const yawOf = (x, z) => Math.atan2(x, z);

/** A heading from the world,
as it reads in the frame `q` tips onto a surface facing n; or null when it points into it. */
function headingOn(q, yaw, nx, ny, nz) {
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const into = fx * nx + fz * nz;
  turnVector(w, q, fx - nx * into, -ny * into, fz - nz * into, -1);
  return Math.hypot(w.x, w.z) > 0.3 ? yawOf(w.x, w.z) : null;
}

function shiftHeading(b, yaw) {
  b.ride.turned += yaw - b.yaw;
  b.yaw = yaw;
}

function attach(b, c) {
  const { ride } = b;
  const flatEnough = read.ny > 0.995 && b.grounded;
  turnBetween(fresh, 0, 1, 0, read.nx, read.ny, read.nz);
  if (!flatEnough) {
    const into = b.vx * read.nx + b.vy * read.ny + b.vz * read.nz;
    b.landSpeed = b.grounded ? 0 : Math.max(b.landSpeed, -into);
    turnVector(v, fresh, b.vx - read.nx * into, b.vy - read.ny * into, b.vz - read.nz * into, -1);
    b.vx = v.x;
    b.vz = v.z;
    const heading = headingOn(fresh, b.yaw, read.nx, read.ny, read.nz);
    // Fast cars point wherever they are going.
    if (b.axle > 0 && Math.hypot(v.x, v.z) > 9) shiftHeading(b, yawOf(v.x, v.z));
    else if (heading !== null) shiftHeading(b, heading);
  }
  copyTurn(b.tilt, fresh);
  Object.assign(ride, { on: true, over: false, vert: false, curve: c, nx: read.nx, ny: read.ny, nz: read.nz,
  turn: read.turn, high: b.y });
  if (c.kind !== 'loop') ride.turn = -1;
  b.x -= read.nx * read.d;
  b.y -= read.ny * read.d;
  b.z -= read.nz * read.d;
  b.vy = 0;
  b.grounded = true;
  b.climbRate = 0;
  b.slopeX = 0;
  b.slopeZ = 0;
}

/** Goes back to ordinary movement, keeping the exact speed and pose. */
export function leaveCurve(b, lift = 0) {
  const { ride, tilt } = b;
  if (!ride.on) return;
  ride.on = false;
  turnVector(v, tilt, b.vx, lift, b.vz);
  b.vx = v.x;
  b.vy = v.y;
  b.vz = v.z;
  turnVector(w, tilt, Math.sin(b.yaw), 0, Math.cos(b.yaw));
  if (Math.hypot(w.x, w.z) < 0.35) return; // straight up or down: keep the frame's own heading
  const yaw = yawOf(w.x, w.z);
  const back = (b.yaw - yaw) / 2;
  // tilt = tilt x (old heading - new heading), so nothing on screen moves.
  const { x, y, z, w: s } = tilt;
  const sin = Math.sin(back);
  const cos = Math.cos(back);
  tilt.x = x * cos - z * sin;
  tilt.y = y * cos + s * sin;
  tilt.z = z * cos + x * sin;
  tilt.w = s * cos - y * sin;
  tidyTurn(tilt);
  shiftHeading(b, yaw);
}

/** Looks for a curve to touch down on or roll onto. */
export function meetCurves(set, b) {
  for (const c of set.curves) {
    if (!nearCurve(c, b.x, b.y, b.z, 0)) continue;
    readCurve(c, b.x, b.y, b.z, read);
    if (!read.inside || read.d > RIDE.catch || read.d < -RIDE.below) continue;
    if (b.vx * read.nx + b.vy * read.ny + b.vz * read.nz > 0.5) continue;
    attach(b, c);
    return true;
  }
  return false;
}

/** The turn that points a car the way it will be going when it falls back onto the wall it just left. */
function mirrored(b) {
  turnVector(w, b.tilt, 0, 1, 0, -1);
  const up = Math.hypot(w.x, w.z) || 1;
  const climb = (Math.sin(b.yaw) * w.x + Math.cos(b.yaw) * w.z) / up;
  const x = Math.sin(b.yaw) - (2 * climb * w.x) / up;
  const z = Math.cos(b.yaw) - (2 * climb * w.z) / up;
  return wrapAngle(yawOf(x, z) - b.yaw);
}

/** Off the end of the curve: roll out onto the flat, or fly. */
function runOut(b, floor) {
  const { ride } = b;
  if (ride.ny > 0.97 && b.y - floor < 0.4) {
    leaveCurve(b);
    b.y = floor;
    b.vy = 0;
    b.grounded = true;
    noTurn(b.tilt);
    return;
  }
  turnVector(v, b.tilt, b.vx, 0, b.vz);
  const steep = ride.ny < 0.35 && v.y > 2; // over the lip, not out of the side
  const { nx, nz } = ride;
  ride.over = steep;
  ride.vert = steep && b.axle > 0;
  if (ride.vert) ride.comeRound = mirrored(b);
  leaveCurve(b);
  b.grounded = false;
  if (!steep) return;
  b.vx += nx * RIDE.nudge;
  b.vz += nz * RIDE.nudge;
  b.x += nx * RIDE.lipGap;
  b.z += nz * RIDE.lipGap;
}

/** Keeps a body between a loop's edges and carries it sideways as the loop slides over. */
function followLoop(b, c, before) {
  const slip = (c.shift * (read.turn - before)) / (Math.PI * 2);
  b.x += c.cos * slip;
  b.z -= c.sin * slip;
  const room = c.half - RIDE.rail;
  const off = read.across - slip;
  if (Math.abs(off) <= room) return;
  const back = Math.sign(off) * room - off;
  b.x += c.cos * back;
  b.z -= c.sin * back;
  turnVector(v, b.tilt, b.vx, 0, b.vz);
  const across = v.x * c.cos - v.z * c.sin;
  if (across * off <= 0) return;
  turnVector(v, b.tilt, v.x - c.cos * across, v.y, v.z + c.sin * across, -1);
  b.vx = v.x;
  b.vz = v.z;
}

/** Advances a rider by `h` seconds. `floor` is the ordinary ground height below it. */
export function rideStep(b, h, floor) {
  const { ride, tilt } = b;
  const c = ride.curve;
  // Gravity pulls along the slope.
  turnVector(w, tilt, 0, 1, 0);
  const pull = RIDE.pull * b.weight;
  turnVector(v, tilt, w.x * w.y * pull, (w.y * w.y - 1) * pull, w.z * w.y * pull, -1);
  b.vx += v.x * h;
  b.vz += v.z * h;

  turnVector(v, tilt, b.vx, 0, b.vz);
  b.x += v.x * h;
  b.y += v.y * h;
  b.z += v.z * h;
  readCurve(c, b.x, b.y, b.z, read, ride.turn);
  if (!read.inside) {
    runOut(b, floor);
    return;
  }
  const run = v.x * read.tx + v.y * read.ty + v.z * read.tz;
  const round = v.x * v.x + v.y * v.y + v.z * v.z - run * run;
  const press = run * run * read.k + round * read.side + read.ny * b.weight * RIDE.hold;
  if (press < -RIDE.slack && !(b.clings && Math.hypot(b.vx, b.vz) > 3)) {
    leaveCurve(b);
    b.grounded = false;
    return;
  }
  b.x -= read.nx * read.d;
  b.y -= read.ny * read.d;
  b.z -= read.nz * read.d;
  if (c.kind === 'loop') {
    followLoop(b, c, ride.turn);
    ride.turn = read.turn;
  }
  turnFurther(tilt, turnBetween(step, ride.nx, ride.ny, ride.nz, read.nx, read.ny, read.nz));
  ride.nx = read.nx;
  ride.ny = read.ny;
  ride.nz = read.nz;
  ride.high = Math.max(ride.high, b.y);
}

/** Away from curves the body tips back upright. */
export function levelOut(b, rate, dt) {
  const { tilt } = b;
  if (tilt.w > 0.99999) {
    noTurn(tilt);
    return;
  }
  const keep = Math.exp(-rate * dt);
  const sign = tilt.w < 0 ? -1 : 1;
  tilt.x *= keep * sign;
  tilt.y *= keep * sign;
  tilt.z *= keep * sign;
  tilt.w = Math.abs(tilt.w) + 1 - keep;
  tidyTurn(tilt);
}

/** True when a body is on the open side of a curve, so the blocks that fill it in must not get in the way. */
export function ridesOver(c, b) {
  if (b.ride.curve === c && (b.ride.on || b.ride.over)) return true;
  readCurve(c, b.x, b.y, b.z, read);
  return read.inside && read.d > -RIDE.below;
}
