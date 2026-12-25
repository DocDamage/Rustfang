// Dinner Rush: the roof opens, and everything on the menu goes up at once. It comes down where they are going.
import { ULTIMATES } from '../config/ultimates.js';
import { footingAt } from '../physics/queries.js';
import { sendFlyer } from '../supers/flyers.js';
import { placeSpot } from './catch.js';
import { endUltimate } from './share.js';

const { dinner } = ULTIMATES;
const MENU = 5; // different dishes
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

export function startDinner(f, world) {
  placeSpot(f, dinner.seek, dinner.ahead, world);
  Object.assign(f.super, { step: 0, time: 0, hits: [] }); // everyone hit so far, once for every dish
}

export function windDinner(f) {
  f.body.vx *= 0.92;
  f.body.vz *= 0.92;
}

function serve(f, world) {
  const s = f.super;
  const { rng } = world;
  const { body: b } = f;
  const turn = rng.next() * Math.PI * 2;
  // The first few land all round, and the rest close in.
  const out = Math.sqrt(rng.next()) * dinner.spread * (s.step < 4 ? 1 : 0.8);
  const [x, z] = [s.x + Math.sin(turn) * out, s.z + Math.cos(turn) * out];
  const from = { x: b.x, y: b.y + 3.7, z: b.z };
  const time = dinner.flight + rng.next() * 0.25;
  const { y } = footingAt(world.colliders, x, z, s.y + 4, 0.5, 0.3, 0, ground);
  sendFlyer(world, f, 'dish', { ...from, vx: (x - from.x) / time, vz: (z - from.z) / time,
    vy: (y - from.y + 0.5 * dinner.gravity * time * time) / time, life: time + 1.2, look: s.step % MENU,
    hits: s.hits, yaw: turn, target: { x, y, z, at: world.time + time } });
  world.events.emit('dishUp', { by: f, x: from.x, y: from.y, z: from.z });
}

export function runDinner(f, cmd, dt, world) {
  const s = f.super;
  const { body: b } = f;
  s.time -= dt;
  // He keeps driving. Somebody has to.
  f.yaw -= cmd.moveX * dinner.steer * dt;
  const go = Math.max(-0.4, cmd.throttle - cmd.brake) * f.def.topSpeed * dinner.pace;
  b.vx += (Math.sin(f.yaw) * go - b.vx) * Math.min(1, dt * 4);
  b.vz += (Math.cos(f.yaw) * go - b.vz) * Math.min(1, dt * 4);
  const { target: t } = s;
  if (t?.canBeHit()) {
    const [dx, dz] = [t.body.x + t.body.vx * 0.5 - s.x, t.body.z + t.body.vz * 0.5 - s.z];
    const far = Math.hypot(dx, dz);
    const step = Math.min(1, (dinner.follow * dt) / (far || 1));
    s.x += dx * step;
    s.z += dz * step;
    s.y += (t.body.y - s.y) * Math.min(1, dt * 3);
  }
  while (s.time <= 0 && s.step < dinner.bombs) {
    serve(f, world);
    s.step += 1;
    s.time += dinner.gap;
  }
  if (s.step >= dinner.bombs) endUltimate(f, world);
}
