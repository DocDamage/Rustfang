// Three ways to stop a car, one to leave the lane, and one to land in it.
import { deliver } from '../../combat/hits.js';
import { seekTarget } from '../../combat/targeting.js';
import { ACT, wasPressed } from '../../core/input/actions.js';
import { faceTarget } from '../../supers/common.js';
import { sendFlyer } from '../../supers/flyers.js';
import { castSegment } from '../../physics/queries.js';
import { blow, brake, strikeRound } from '../common.js';

function charge(f, spec, world, speed, against) {
  const { body: b, tactic: s } = f;
  const [x, z] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  b.vx = x * speed;
  b.vz = z * speed;
  const hit = blow(spec, against ? spec.against : spec.damage);
  if (against && spec.hard) hit.knock = spec.hard;
  strikeRound(f, hit, b.x + x * spec.reach, b.y + 1, b.z + z * spec.reach, spec.radius, world, [x, z]);
  return s.hits.length > 0 || b.wall.hit;
}

function committed(f, t) {
  if (!t) return false;
  const b = t.body;
  return t.tactic?.phase === 'go' || t.attack?.phase === 'startup'
    || b.vx * Math.sin(f.yaw) + b.vz * Math.cos(f.yaw) < -8;
}

const apex = {
  start(f, spec, world) {
    const t = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), spec.seek);
    Object.assign(f.tactic, { target: t, against: committed(f, t) });
  },
  wind(f, spec, dt) {
    brake(f, 0.58);
    faceTarget(f, f.tactic.target, spec.pivot, dt);
  },
  run(f, spec, dt, world) {
    faceTarget(f, f.tactic.target, spec.turn, dt);
    return charge(f, spec, world, spec.speed, f.tactic.against);
  },
};

const straight = {
  wind(f) { f.car.jack = -0.17; },
  run(f, spec, dt, world, cmd) {
    f.yaw -= cmd.moveX * spec.turn * dt;
    return charge(f, spec, world, spec.pace * f.def.topSpeed, false);
  },
};

const bait = {
  wind(f) { brake(f, 0.4); },
  run(f, spec, dt, world, cmd) {
    const s = f.tactic;
    if (!s.speed) {
      brake(f, 0);
      if (!wasPressed(cmd, ACT.light | ACT.carMove)) return false;
      const [x, z] = [Math.sin(f.yaw), Math.cos(f.yaw)];
      const t = seekTarget(world, f, x, z, spec.near);
      Object.assign(s, { speed: spec.speed, time: spec.answer, target: t, against: committed(f, t) });
      const { body: b } = f;
      sendFlyer(world, f, 'rearSpike', { x: b.x - x * 2, y: b.y + 0.65, z: b.z - z * 2,
        vx: -x * spec.spike.speed, vz: -z * spec.spike.speed, life: spec.spike.life, yaw: f.yaw + Math.PI });
    }
    faceTarget(f, s.target, spec.turn, dt);
    return charge(f, spec, world, s.speed, s.against);
  },
};

const blackout = {
  run(f, spec, dt, world) {
    const { body: b, tactic: s } = f;
    b.vx = -Math.cos(f.yaw) * spec.speed * s.way;
    b.vz = Math.sin(f.yaw) * spec.speed * s.way;
    if ((s.speed -= dt) > 0) return;
    s.speed = spec.puffs;
    world.events.emit('tailSmoke', { x: b.x, y: b.y + 1, z: b.z, radius: spec.radius, life: spec.life });
  },
};

const sweep = {
  run(f, spec, dt, world) {
    const { body: b, tactic: s } = f;
    if (!b.grounded) {
      b.vy = Math.min(b.vy, -spec.drop);
      return;
    }
    if (!s.speed) Object.assign(s, { speed: spec.slide, time: spec.rake });
    b.vx = -Math.cos(f.yaw) * s.speed * s.way;
    b.vz = Math.sin(f.yaw) * s.speed * s.way;
    const yaw = f.yaw + spec.arc * (1 - 2 * s.time / spec.rake);
    const [x, z] = [Math.sin(yaw), Math.cos(yaw)];
    const y = b.y + 0.9;
    const reach = spec.range * castSegment(world.colliders, b.x, y, b.z, b.x + x * spec.range, y, b.z + z * spec.range);
    world.events.emit('bullet', { by: f, gun: 'twin', first: false, x0: b.x, y0: y, z0: b.z,
      x: b.x + x * reach, y, z: b.z + z * reach });
    for (const t of world.targets) {
      if (t === f || !t.canBeHit() || s.hits.includes(t) || Math.abs(t.body.y - b.y) > spec.high) continue;
      const [dx, dz] = [t.body.x - b.x, t.body.z - b.z];
      const along = dx * x + dz * z;
      if (along < 0 || along > reach || Math.abs(dx * z - dz * x) > t.body.radius + 0.6) continue;
      s.hits.push(t);
      deliver(world, f, t, { ...blow(spec), shot: true }, x, z);
    }
  },
};

export const BLACKTOP_MOVES = { apex_break: apex, full_throttle: straight, dead_stop: bait, blackout,
  street_sweep: sweep };
