// A practice dummy: takes hits, flies, bounces off scenery, and always finds its way home.
import { COMBAT } from '../config/combat.js';
import { DUMMY } from '../config/dummies.js';
import { approach } from '../core/maths.js';
import { createBody, moveBody } from '../physics/body.js';
import { groundAt } from '../physics/queries.js';
import { TRAVEL } from '../config/travel.js';
import { createGrab } from './grip.js';
import { tickSparring } from './sparring.js';
import { createTie } from './tie.js';
import { createTravel, floats, sceneryDamage, setTravel, throughFloor, throughWall } from './travel.js';

const NEVER = -100;
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

export function createDummy(world, id, home) {
  const y = home.y ?? groundAt(world.colliders, home.x, home.z, 200, 0, 0.5, ground).y;
  const spot = { ...home, y };
  const body = createBody(spot.x, y, spot.z);
  Object.assign(body, { radius: DUMMY.radius, height: DUMMY.height, step: 0.5, snap: 0.5 });
  body.grounded = !home.wall;
  const d = {
    id, isDummy: true, home: spot, body, yaw: spot.yaw ?? 0, state: home.wall ? 'wall' : 'stand', time: 0, stop: 0,
    travel: createTravel(), armor: DUMMY.armor, hurtAt: NEVER, rammedAt: NEVER, wallHits: 0, from: null, kickX: 0,
    kickZ: 0, kickAt: NEVER,
    grab: createGrab(), tie: createTie(),
    prev: { x: spot.x, y, z: spot.z }, openUntil: NEVER, stunned: 0, movedAt: NEVER,
    spar: home.spar ? { kind: home.spar, wait: 1, wind: 0, hit: 0, done: false } : null,
    canBeHit: () => d.state !== 'gone' && d.state !== 'held',
    takeHit: (hit) => takeHit(d, hit, world),
    /** Knocked off balance by a parry, and thrown as well when `hit` is given. */
    reel: (seconds, hit) => {
      d.openUntil = world.time + seconds;
      d.stunned = seconds;
      if (hit) takeHit(d, { ...hit, damage: 10, heavy: true, stop: 0.16, time: world.time }, world);
      else setState(d, 'reel');
    },
    beHeld: (by) => {
      d.from = by;
      setState(d, 'held');
    },
    letGo: () => setState(d, 'air'),
    suffer: (damage, by) => {
      Object.assign(d, { armor: Math.max(1, d.armor - damage), hurtAt: world.time, from: by });
    },
  };
  return d;
}

function setState(d, state) {
  d.state = state;
  d.time = 0;
}

function takeHit(d, hit, world) {
  const b = d.body;
  d.armor -= hit.damage;
  d.hurtAt = hit.time;
  d.from = hit.from;
  if (hit.soft && d.armor > 0) return;
  if (d.spar) Object.assign(d.spar, { wind: 0, hit: 0, wait: 1 });
  d.stop = hit.stop;
  d.kickX = hit.vx;
  d.kickZ = hit.vz;
  d.kickAt = hit.time;
  d.wallHits = 0;
  setTravel(d, hit);
  if (d.armor <= 0) {
    world.events.emit('wrecked', d);
    setState(d, 'gone');
    return;
  }
  const clamped = d.state === 'wall';
  const airborne = d.state === 'air';
  if (clamped && !hit.heavy) return;
  b.vx = hit.vx;
  b.vz = hit.vz;
  if (hit.vy < -20 && b.grounded) {
    const dealt = throughFloor(d, -hit.vy, d.from, world);
    if (dealt < 0) b.vy = 9;
    else d.armor -= dealt;
  } else b.vy = airborne || clamped || hit.vy > 2 ? hit.vy : 0;
  const thrown = airborne || clamped || Math.abs(b.vy) > 2 || Math.hypot(b.vx, b.vz) > 14;
  if (thrown) b.grounded = false;
  setState(d, thrown ? 'air' : 'stagger');
}

function goHome(d, world) {
  const b = d.body;
  b.x = d.home.x;
  b.y = d.home.y;
  b.z = d.home.z;
  b.vx = 0;
  b.vy = 0;
  b.vz = 0;
  b.grounded = !d.home.wall;
  d.yaw = d.home.yaw ?? 0;
  d.armor = DUMMY.armor;
  d.prev.x = b.x;
  d.prev.y = b.y;
  d.prev.z = b.z;
  setState(d, d.home.wall ? 'wall' : 'stand');
  world.events.emit('dummyHome', d);
}

function hitScenery(d, world) {
  const b = d.body;
  const w = b.wall;
  if (!w.hit || w.speed < COMBAT.wallHitSpeed || d.wallHits >= COMBAT.wallHitsMax) return;
  d.wallHits += 1;
  const through = throughWall(d, d.from, world);
  if (through >= 0) {
    d.armor -= through;
    return;
  }
  const dealt = sceneryDamage(d.from, COMBAT.wallDamage);
  d.armor -= dealt;
  d.stop = 0.06;
  b.vx += w.nx * w.speed * DUMMY.bounce;
  b.vz += w.nz * w.speed * DUMMY.bounce;
  b.vy = Math.max(b.vy, 4);
  world.events.emit('wallSlam', {
    target: d, damage: dealt, x: b.x - w.nx, y: b.y + 2, z: b.z - w.nz, nx: w.nx, nz: w.nz, speed: w.speed,
  });
}

function fly(d, dt, world) {
  const b = d.body;
  b.vy -= (floats(d, world) ? TRAVEL.gravity : world.time - d.hurtAt < 0.7 ? COMBAT.juggleGravity
    : DUMMY.gravity) * dt;
  moveBody(world.colliders, b, dt);
  hitScenery(d, world);
  if (!b.grounded) return;
  const dealt = throughFloor(d, b.landSpeed, d.from, world);
  if (dealt >= 0) {
    d.armor -= dealt;
    return;
  }
  if (b.landSpeed > 24) {
    world.events.emit('groundSlam', { target: d, x: b.x, y: b.y, z: b.z, speed: b.landSpeed });
    b.vy = Math.min(9, b.landSpeed * 0.2);
    b.grounded = false;
    d.stop = 0.05;
    return;
  }
  setState(d, 'down');
}

function slide(d, dt, world) {
  const b = d.body;
  const speed = Math.hypot(b.vx, b.vz);
  const k = speed > 0.01 ? approach(speed, 0, DUMMY.friction * dt) / speed : 0;
  b.vx *= k;
  b.vz *= k;
  b.vy -= DUMMY.gravity * dt;
  moveBody(world.colliders, b, dt);
  if (!b.grounded) setState(d, 'air');
}

const awayFromHome = (d) => Math.hypot(d.body.x - d.home.x, d.body.y - d.home.y, d.body.z - d.home.z) > 1.5;

export function stepDummy(d, dt, world) {
  const b = d.body;
  d.prev.x = b.x;
  d.prev.y = b.y;
  d.prev.z = b.z;
  if (d.stop > 0) {
    d.stop -= dt;
    return;
  }
  d.time += dt;
  const quiet = world.time - d.hurtAt;
  if (quiet > DUMMY.regenDelay) d.armor = DUMMY.armor;
  if (d.state === 'gone') {
    if (d.time > DUMMY.respawnTime) goHome(d, world);
    return;
  }
  if (d.state === 'held') return;
  if (d.state === 'air') fly(d, dt, world);
  else if (d.state !== 'wall') {
    if (d.spar && d.state === 'stand') tickSparring(d, dt, world);
    slide(d, dt, world);
  }
  if (d.state === 'reel' && d.time > d.stunned) setState(d, 'stand');
  if (d.state === 'stagger' && d.time > DUMMY.staggerTime) setState(d, 'stand');
  if (d.state === 'down' && d.time > DUMMY.downTime) setState(d, 'stand');
  const quietFor = world.time - Math.max(d.hurtAt, d.movedAt);
  if (d.state === 'stand' && quietFor > DUMMY.returnDelay && awayFromHome(d)) goHome(d, world);
}
