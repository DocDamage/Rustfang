// The five things a trike with no brakes does to people, one of which is nothing at all.
import { scar } from '../../city/scars.js';
import { deliver, gapTo } from '../../combat/hits.js';
import { seekTarget } from '../../combat/targeting.js';
import { wrapAngle, yawOf } from '../../core/maths.js';
import { rebound } from '../../supers/rebound.js';
import { startTrick } from '../../traversal/tricks.js';
import { clearShot } from '../../weapons/aim.js';
import { bend, blow, brake, landed, strikeRound } from '../common.js';

const nose = (f) => [Math.sin(f.yaw), Math.cos(f.yaw)];

/** Marks everybody too far off the ground as already dealt with. */
function overIt(f, high, world) {
  for (const t of world.targets) {
    if (Math.abs(t.body.y - f.body.y) > high && !f.tactic.hits.includes(t)) f.tactic.hits.push(t);
  }
}

/** Round and round, blades out, and a little slower every time. */
const deathSpiral = {
  start(f, spec, world) {
    f.tactic.target = seekTarget(world, f, ...nose(f), spec.seek);
    f.tactic.speed = 0; // how many beats have gone by
  },
  wind: (f) => brake(f, 0.985),
  go(f, spec, world) {
    startTrick(f, 'flatspin', world, spec.time, spec.turns);
    f.car.jack = -0.12;
  },
  run(f, spec, dt, world) {
    const s = f.tactic;
    const { body: b } = f;
    brake(f, spec.keep);
    if (s.target?.canBeHit()) { // leans toward somebody, without the speed to follow them
      const [dx, dz] = [s.target.body.x - b.x, s.target.body.z - b.z];
      const far = Math.max(2, Math.hypot(dx, dz));
      b.vx += (dx / far) * spec.pull * dt;
      b.vz += (dz / far) * spec.pull * dt;
    }
    const beat = Math.floor((spec.time - s.time) / spec.beat);
    if (beat < s.speed) return false;
    s.speed = beat + 1;
    const last = s.time < spec.beat;
    s.hits.length = 0;
    overIt(f, spec.high, world);
    const blowNow = { ...blow(spec), heavy: last, knock: last ? spec.last : spec.knock };
    s.met = strikeRound(f, blowNow, b.x, b.y + 0.9, b.z, spec.radius, world) > 0 || s.met;
    s.hits.length = 0;
    f.hitstop = 0;
    world.events.emit('skidSpin', { by: f, x: b.x, y: b.y, z: b.z, reach: spec.radius });
    return false;
  },
};

/** One line, a foot off the road. */
const roadRazor = {
  start(f, spec, world) {
    f.tactic.target = seekTarget(world, f, ...nose(f), spec.bot[1] + 6);
    f.car.looseGrip = 0;
  },
  wind(f, spec, dt) {
    f.car.jack = -0.2;
    brake(f, 0.95);
    bend(f, f.tactic.target, 2, dt);
  },
  run(f, spec, dt, world, cmd) {
    const { body: b, tactic: s } = f;
    f.car.jack = -0.26;
    f.yaw -= cmd.moveX * spec.turn * dt;
    const [sin, cos] = nose(f);
    b.vx = sin * spec.speed;
    b.vz = cos * spec.speed;
    const [x, z] = [b.x + sin * spec.reach, b.z + cos * spec.reach];
    for (const t of world.targets) {
      if (t === f || s.hits.includes(t) || !t.canBeHit() || t.body.y - b.y > spec.high) continue;
      if (gapTo(t, x, b.y + 0.6, z) > spec.radius) continue;
      s.hits.push(t);
      const answer = deliver(world, f, t, blow(spec), sin, cos);
      if (answer === 'parried' || answer === 'clash') return true;
      if (!landed(answer)) continue;
      s.met = true;
      f.hitstop = Math.min(f.hitstop, 0.04); // through, not into
      Object.assign(f.combo, { name: spec.name, log: 'CAR' });
    }
    return b.wall.hit && b.wall.speed > 14;
  },
};

/** Not aimed at anybody. It is only that they were standing behind him. */
const backfire = {
  go(f) {
    Object.assign(f.tactic, { met: true, speed: 0 });
  },
  wind() { /* does not so much as lift his foot */ },
  run(f, spec, dt, world) {
    const s = f.tactic;
    const { body: b } = f;
    if (s.speed >= spec.shots || spec.time - s.time < (s.speed * spec.time) / spec.shots) return false;
    s.speed += 1;
    const [sin, cos] = nose(f);
    const [x, y, z] = [b.x - sin * 1.4, b.y + 1.5, b.z - cos * 1.4];
    for (const t of world.targets) {
      if (t === f || !t.canBeHit()) continue;
      const [dx, dz] = [t.body.x - x, t.body.z - z];
      const far = Math.hypot(dx, dz);
      const off = Math.abs(wrapAngle(yawOf(dx, dz) - f.yaw - Math.PI));
      if (far > spec.range || off > spec.cone + 1 / Math.max(1, far) || Math.abs(t.body.y - b.y) > 4) continue;
      if (!clearShot(world, x, y, z, t.body.x, t.body.y + 1.2, t.body.z)) continue;
      deliver(world, f, t, { ...blow(spec), heavy: false }, dx / (far || 1), dz / (far || 1));
    }
    f.hitstop = 0;
    b.vx += sin * spec.kick;
    b.vz += cos * spec.kick;
    world.events.emit('skidBackfire', { by: f, x, y, z, dx: -sin, dz: -cos });
    return false;
  },
};

/** He was there a moment ago. */
const smokeBreak = {
  go(f, spec, world) {
    const { x, y, z } = f.body;
    f.smokeUntil = world.time + spec.hides;
    f.tactic.met = true;
    world.events.emit('skidSmoke', { by: f, x, y, z, time: spec.hides });
  },
  wind: (f) => brake(f, 0.97),
  run(f, spec) {
    const [sin, cos] = nose(f);
    const way = -f.tactic.way * spec.speed; // +1 is the driver's left
    f.body.vx = cos * way + sin * 10;
    f.body.vz = -sin * way + cos * 10;
    return false;
  },
};

/** Whichever wall he meets, he meant to. */
const pinball = {
  start(f, spec, world) {
    f.tactic.target = seekTarget(world, f, ...nose(f), spec.seek);
    f.tactic.speed = 0; // walls so far
  },
  wind(f) {
    f.body.vx *= 0.94;
    f.body.vz *= 0.94;
    f.car.jack = -0.15;
  },
  go(f, spec, world) {
    const { body: b, tactic: s } = f;
    bend(f, s.target, 60, 1 / 60);
    const [sin, cos] = nose(f);
    Object.assign(b, { vx: sin * spec.speed, vz: cos * spec.speed, vy: Math.max(b.vy, spec.lift), grounded: false });
    startTrick(f, 'flatspin', world, 0.5, 1);
  },
  run(f, spec, dt, world) {
    const { body: b, tactic: s } = f;
    b.vy += (spec.gravity + 6) * dt; // hangs a little longer than a trike should
    if (b.wall.hit && s.speed < spec.bounces && rebound(f, s.target, spec, world)) {
      s.speed += 1;
      b.vy = Math.max(b.vy, spec.hop);
      b.grounded = false;
      s.time = Math.max(s.time, 0.7);
      startTrick(f, 'flatspin', world, 0.4, s.speed % 2 ? -1 : 1);
    } else if (b.wall.hit && s.speed >= spec.bounces) return true;
    const long = Math.hypot(b.vx, b.vz) || 1;
    const [dx, dz] = [b.vx / long, b.vz / long];
    const worth = blow(spec, spec.damage + spec.bonus[s.speed]);
    if (strikeRound(f, worth, b.x + dx * spec.reach, b.y + 1.2, b.z + dz * spec.reach, spec.radius, world, [dx, dz])) {
      b.vx *= -0.25;
      b.vz *= -0.25;
      b.vy = spec.hop;
      return true;
    }
    return s.hits.length > 0 || (b.grounded && s.time < spec.time - 0.15);
  },
};

export const SKIDRIFT_MOVES = { death_spiral: deathSpiral, road_razor: roadRazor, backfire, smoke_break: smokeBreak,
  pinball };
