import { deliver } from '../../combat/hits.js';
import { approach, clamp, lerp } from '../../core/maths.js';
import { castSegment } from '../../physics/queries.js';
import { boom } from '../../supers/common.js';
import { blow, brake, strikeRound } from '../common.js';

const pass = {
  go(f, spec) {
    f.tactic.distance = 0;
    if (spec.nose) f.yaw -= f.tactic.way * spec.nose;
    if (spec.speed) f.car.jack = 0.18;
  },
  run(f, spec, dt, world, cmd) {
    const { body: b, tactic: t } = f;
    if (b.wall.hit && b.wall.speed > 16) {
      boom(world, f, b.x, b.y + 0.9, b.z, 2, spec.wall, 'machCrash');
      brake(f, 0.15);
      return true;
    }
    f.yaw -= cmd.moveX * (spec.turn ?? 0) * dt;
    const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
    const speed = spec.speed ?? f.def.topSpeed * lerp(spec.from ?? spec.pace, spec.pace, 1 - t.time / spec.time);
    Object.assign(b, { vx: speed * sin, vz: speed * cos });
    const weak = t.distance < spec.runUp;
    const strike = weak ? { ...blow(spec, spec.short), knock: spec.shortKnock } : blow(spec);
    const x = b.x + sin * spec.reach;
    const z = b.z + cos * spec.reach;
    const y = b.y + 1;
    if (castSegment(world.colliders, b.x, y, b.z, x, y, z) >= 1) {
      strikeRound(f, strike, x, y, z, spec.radius, world, [sin, cos]);
    }
    t.distance += speed * dt;
    if (t.time <= 0) brake(f, spec.speed ? 0.2 : 0.42);
  },
};

const wash = {
  run(f, spec, dt, world) {
    const { body: b, tactic: t } = f;
    const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
    b.vx += sin * spec.push * dt;
    b.vz += cos * spec.push * dt;
    for (const foe of world.targets) {
      if (foe === f || t.hits.includes(foe) || !foe.canBeHit()) continue;
      const { x, y, z } = foe.body;
      const dx = b.x - x;
      const dz = b.z - z;
      const behind = sin * dx + cos * dz;
      if (behind <= 0 || behind > spec.long || Math.abs(y - b.y) > spec.high) continue;
      if (Math.abs(dx * cos - dz * sin) > 0.8 + spec.open * behind) continue;
      if (castSegment(world.colliders, b.x, b.y + 1, b.z, x, y + 1, z) < 1) continue;
      t.hits.push(foe);
      deliver(world, f, foe, blow(spec), -sin, -cos);
    }
  },
};

const drift = {
  go(f, spec) {
    Object.assign(f.body, { grounded: false, vy: spec.up, vx: Math.sin(f.yaw) * spec.ahead,
      vz: Math.cos(f.yaw) * spec.ahead });
  },
  run(f, spec, dt, world, cmd) {
    const b = f.body;
    if (b.grounded) {
      strikeRound(f, blow(spec), b.x, b.y + 1, b.z, spec.radius, world);
      boom(world, f, b.x, b.y + 0.2, b.z, spec.radius, spec.wall, 'machCrash');
      return true;
    }
    const twist = -cmd.moveX * dt * spec.steer;
    b.vx = clamp(b.vx + Math.cos(f.yaw) * twist, -spec.most, spec.most);
    b.vz = clamp(b.vz - Math.sin(f.yaw) * twist, -spec.most, spec.most);
    b.vy = approach(b.vy, -spec.sink, (spec.time - f.tactic.time < spec.sail ? spec.float : spec.sink) * dt);
  },
};

export const MACH_MOVES = { lance_run: pass, mach_breaker: pass, twin_burn: pass, jet_wash: wash,
  airborne_drift: drift };
