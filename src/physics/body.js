// Moves an upright body through the static world in short substeps, so nothing tunnels.
import { RIDE } from '../config/ride.js';
import { SIM } from '../config/sim.js';
import { createTurn } from '../core/turns.js';
import { footingAt, groundAt } from './queries.js';
import { createRide, leaveCurve, levelOut, meetCurves, rideStep } from './ride.js';
import { hitCeiling, resolveWalls } from './walls.js';

const SUBSTEP = 0.32;
const ground = { y: 0, slopeX: 0, slopeZ: 0, wet: false };

export function createBody(x, y, z) {
  return {
    x, y, z, vx: 0, vy: 0, vz: 0,
    radius: 1, height: 2, step: 0.4, snap: 0.5, axle: 0, draft: 0, afloat: false, yaw: 0, crest: 6,
    grounded: false, slopeX: 0, slopeZ: 0, climbRate: 0, landSpeed: 0,
    wall: { hit: false, nx: 0, nz: 0, speed: 0, shape: null },
    // `tilt` tips the body off upright; `weight` is its gravity and `clings` lets it hang on where a car would fall.
    tilt: createTurn(), ride: createRide(), weight: 30, clings: false, rides: false,
  };
}

function land(b) {
  if (!b.grounded) b.landSpeed = Math.max(b.landSpeed, -b.vy);
  b.y = ground.y;
  b.vy = 0;
  b.grounded = true;
  b.slopeX = ground.slopeX;
  b.slopeZ = ground.slopeZ;
}

function settle(set, b) {
  if (b.vy > 0) hitCeiling(set, b);
  footingAt(set, b.x, b.z, b.y, b.step, b.radius * 0.45, b.draft, ground);
  if (ground.wet && b.afloat) ground.y = Math.max(ground.bed, ground.y + (b.heave || 0));
  const rate = ground.slopeX * b.vx + ground.slopeZ * b.vz;
  // A rising body still lands when a slope comes up to meet it faster than it climbs.
  if (b.vy > 0 && (b.y >= ground.y || rate <= b.vy)) {
    b.grounded = false;
    return;
  }
  if (b.grounded && b.climbRate - rate > b.crest) {
    // Running off the top of a slope at speed throws the body into the air.
    b.grounded = false;
    b.vy = b.climbRate;
    return;
  }
  if (b.y <= ground.y || (b.grounded && b.y - ground.y < b.snap)) {
    land(b);
    b.climbRate = rate;
  } else if (b.grounded) {
    b.grounded = false;
    b.vy = Math.max(0, b.climbRate);
  }
}

/** Advances the body one tick and records wall and ground contacts. */
export function moveBody(set, b, dt) {
  b.wall.hit = false;
  b.wall.speed = 0;
  b.landSpeed = 0;
  const speed = Math.hypot(b.vx, b.vy, b.vz);
  if (!Number.isFinite(speed)) {
    b.vx = 0;
    b.vy = 0;
    b.vz = 0;
  } else if (speed > SIM.maxSpeed) {
    const k = SIM.maxSpeed / speed;
    b.vx *= k;
    b.vy *= k;
    b.vz *= k;
  }
  // Anything that sets a rider's `grounded` to false throws it off along the surface's own up.
  if (b.ride.on && !b.grounded) leaveCurve(b, b.vy);
  if (b.grounded || b.vy < -2) b.ride.over = false;
  if (b.ride.vert && (b.grounded || b.y < b.ride.high - 1.5)) b.ride.vert = false;
  const steps = Math.max(1, Math.ceil((Math.min(speed, SIM.maxSpeed) * dt) / SUBSTEP));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    if (b.ride.on) {
      if (b.ride.ny > RIDE.bumps) resolveWalls(set, b);
      b.afloat = false;
      rideStep(b, h, groundAt(set, b.x, b.z, b.y, 0.5, 0.2, ground).y);
      continue;
    }
    b.x += b.vx * h;
    b.z += b.vz * h;
    resolveWalls(set, b);
    b.y += b.vy * h;
    if (b.rides && set.curves.length && meetCurves(set, b)) continue;
    settle(set, b);
    b.afloat = b.grounded && ground.wet;
  }
  if (b.ride.on || b.ride.vert) return;
  levelOut(b, b.grounded ? RIDE.levelGround : b.axle > 0 ? RIDE.levelAir : RIDE.levelRobot, dt);
}
