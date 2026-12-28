import {mountedContact} from '../combat/mounted-contact.js';
import { gapTo } from '../combat/hits.js';
import { ULTIMATES } from '../config/ultimates.js';
import { castSegment } from '../physics/queries.js';
import { boom, hold, landed } from '../supers/common.js';
import { sendFlyer } from '../supers/flyers.js';
import { placeSpot } from './catch.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { redline_run: road, redline_dive: sky } = ULTIMATES;

// Damage follows the moving body, even if a wall cuts the route short.
function strike(f, world, spec, final) {
  const { body: b, super: s } = f;
  const radius = final ? spec.radius : spec.wide;
  const part = final ? spec.last ?? spec.part : spec.part;
  const kick = final ? spec.lastKnock ?? spec.knock : spec.knock;
  for (const t of world.targets) {
    if (f === t || !t.canBeHit() || s.hits.includes(t) || gapTo(t, b.x, b.y + 1, b.z) > radius) continue;
    const contact=mountedContact(world,f,t,b.x, b.y + 1, b.z,radius);
    if(contact===null)continue;
    const { x, y, z } = t.body;
    if (castSegment(world.colliders, b.x, b.y + 1, b.z, x, y + 1, z) < 1) continue;
    s.hits.push(t);
    const length = Math.hypot(x - b.x, z - b.z) || 1;
    const answer = land(world, f, t, part, kick, spec.stop, (x - b.x) / length, (z - b.z) / length, contact);
    if (landed(answer)) countHit(f, shareOf(t, part), spec.name);
  }
  f.hitstop = 0;
}

function end(f, world, spec) {
  const b = f.body;
  strike(f, world, spec, true);
  boom(world, f, b.x, b.y + 1, b.z, spec.blast, spec.burst ?? spec.wall, 'machCrash');
  b.vx *= 0.15;
  b.vz *= 0.15;
  endUltimate(f, world);
}

function begin(f, spec, world) {
  placeSpot(f, spec.seek, spec.ahead, world);
  Object.assign(f.super, { step: 0, time: 0, hits: [], shots: 0 });
}

const wait = (f) => hold(f, 0);

export const redlineRun = {
  start(f, world) {
    begin(f, road, world);
    const s = f.super;
    s.route = Math.atan2(s.x - f.body.x, s.z - f.body.z);
    s.time = road.late;
    s.elapsed = 0;
  },
  wind: wait,
  run(f, cmd, dt, world) {
    const { body: b, super: s } = f;
    s.elapsed += dt;
    if (s.elapsed >= road.limit) return endUltimate(f, world);
    const final = s.step >= road.lines - 1;
    const offset = final ? 0 : road.out * (s.step % 2 ? -1 : 1);
    const dx = s.x + Math.sin(s.route) * offset - b.x;
    const dz = s.z + Math.cos(s.route) * offset - b.z;
    f.yaw = Math.atan2(dx, dz);
    s.time -= dt;
    if (s.time > 0) return wait(f);
    const far = Math.hypot(dx, dz);
    const speed = Math.min(road.pace, far / dt);
    b.vx = Math.sin(f.yaw) * speed;
    b.vz = Math.cos(f.yaw) * speed;
    if (!final) strike(f, world, road, false);
    const crash = b.wall.hit && b.wall.speed > 20;
    if (far > road.pace * dt && !crash && s.time > -1) return;
    b.vx = b.vz = 0;
    s.hits.length = 0;
    if (final || crash || s.time <= -1) return end(f, world, road);
    s.step++;
    s.time = road.spin;
    world.events.emit('machPass', f);
  },
};

function launch(f, world) {
  const { body: b, super: s } = f;
  const yaw = s.shots * Math.PI / 3;
  const dx = s.x - b.x + Math.sin(yaw) * sky.scatter;
  const dz = s.z - b.z + Math.cos(yaw) * sky.scatter;
  const dy = s.y - b.y;
  const speed = sky.dart.speed / (Math.hypot(dx, dy, dz) || 1);
  sendFlyer(world, f, 'machDart', { x: b.x, y: b.y + 1, z: b.z, vx: dx * speed, vy: dy * speed, vz: dz * speed,
    target: s.target, life: sky.dart.life });
  s.shots++;
  world.events.emit('machLaunch', f);
}

export const redlineDive = {
  start(f, world) { begin(f, sky, world); },
  wind(f, dt) { hold(f, dt); },
  run(f, cmd, dt, world) {
    const { body: b, super: s } = f;
    s.time += dt;
    if (s.step === 0) {
      b.grounded = false;
      b.vy = sky.rise;
      if (s.time >= sky.up) Object.assign(s, { step: 1, time: 0 });
    } else if (s.step === 1) {
      b.vy = 0;
      const gap = Math.hypot(s.x - b.x, s.z - b.z);
      const k = Math.min(sky.chase / (gap || 1), 1 / dt);
      b.vx = (s.x - b.x) * k;
      b.vz = (s.z - b.z) * k;
      if (s.shots < sky.shots && s.time >= s.shots * sky.every) launch(f, world);
      if (s.time > sky.shots * sky.every + sky.lock) Object.assign(s, { step: 2, time: 0 });
    } else {
      const left = Math.max(dt, sky.fall - s.time);
      const gap = Math.hypot(s.x - b.x, s.z - b.z);
      const k = Math.min(1 / left, sky.fastest / (gap || 1));
      b.vx = (s.x - b.x) * k;
      b.vz = (s.z - b.z) * k;
      b.vy = Math.min(-20, (s.y - b.y) / left);
      if (b.grounded || s.time > sky.longest) return end(f, world, sky);
    }
  },
};
