// The five things a monster truck does to people.
import { scar } from '../../city/scars.js';
import { seekTarget } from '../../combat/targeting.js';
import { clamp, clamp01, lerp } from '../../core/maths.js';
import { startTrick } from '../../traversal/tricks.js';
import { aimFrom, muzzleOf } from '../../weapons/aim.js';
import { sendFlyer } from '../../supers/flyers.js';
import { bend, blow, brake, rattle, strikeRound } from '../common.js';

const muzzle = { x: 0, y: 0, z: 0 };
const aim = { x: 0, y: 0, z: 0, target: null };
const nose = (f) => [Math.sin(f.yaw), Math.cos(f.yaw)];

/** Loud, slow, and shaped like a skull. */
const skullshot = {
  start: (f) => { f.car.jack = -0.12; },
  go(f, spec, world, cmd) {
    aimFrom(f, cmd, world, muzzleOf(f, 0, muzzle), spec.range, spec.cone, aim);
    const at = { x: muzzle.x, y: muzzle.y + 0.7, z: muzzle.z };
    sendFlyer(world, f, 'skull', { ...at, vx: aim.x * spec.speed, vy: aim.y * spec.speed + spec.lift,
      vz: aim.z * spec.speed, yaw: Math.atan2(aim.x, aim.z), life: spec.life, target: aim.target });
    const back = f.shootsBack ? -1 : 1;
    const [sin, cos] = nose(f);
    f.body.vx -= sin * spec.kick * back;
    f.body.vz -= cos * spec.kick * back;
    f.tactic.met = true; // what the shell does is its own business
    world.events.emit('skullOut', { by: f, ...at });
  },
};

/** The faster he was going when he put his foot down, the more it is worth. */
const graveRush = {
  start(f, spec, world) {
    const [sin, cos] = nose(f);
    f.tactic.speed = Math.max(0, f.body.vx * sin + f.body.vz * cos);
    f.tactic.target = seekTarget(world, f, sin, cos, spec.bot[1] + 8);
    f.car.looseGrip = 0;
  },
  wind(f, spec, dt) {
    brake(f, 0.97);
    bend(f, f.tactic.target, 1.3, dt);
  },
  run(f, spec, dt, world, cmd) {
    const s = f.tactic;
    const { body: b } = f;
    f.yaw -= cmd.moveX * spec.turn * dt;
    const speed = Math.max(spec.least, f.def.topSpeed * spec.pace * lerp(0.75, 1, clamp01(s.speed / f.def.topSpeed)));
    const [sin, cos] = nose(f);
    b.vx = sin * speed;
    b.vz = cos * speed;
    const damage = lerp(...spec.damage, clamp01(s.speed / f.def.topSpeed));
    if (strikeRound(f, blow(spec, damage), b.x + sin * spec.reach, b.y + 1.2, b.z + cos * spec.reach, spec.radius,
      world,
      [sin, cos])) {
      brake(f, 0.45);
      return true;
    }
    if (s.hits.length) return true; // somebody raised a shield
    if (!b.wall.hit || b.wall.speed < 12) return false;
    scar(world, b.x + sin * 2, b.y + 1.4, b.z + cos * 2, 3, spec.wall, f);
    world.events.emit('carCrash', { by: f, x: b.x + sin * 2, y: b.y + 1.4, z: b.z + cos * 2 });
    b.vx = -sin * 6;
    b.vz = -cos * 6;
    return true;
  },
};

/** Down on the springs, up off the road, and then all of it at once. */
const tirequake = {
  wind(f, spec) {
    const k = 1 - f.tactic.time / spec.wind;
    f.car.jack = k < 0.55 ? -0.3 : 0.7;
    brake(f, 0.8);
  },
  go(f, spec, world) {
    const { x, y, z } = f.body;
    f.car.jack = -0.3;
    for (const t of world.targets) if (t.body.y - y > spec.high) f.tactic.hits.push(t); // over it
    f.tactic.met = strikeRound(f, blow(spec), x, y + 0.8, z, spec.radius, world) > 0;
    f.tactic.hits.length = 0;
    scar(world, x, y + 0.4, z, spec.radius * 0.4, spec.wall, f);
    rattle(world, x, z, spec.radius + 2);
    world.events.emit('quake', { by: f, x, y, z, reach: spec.radius });
  },
};

/** Over the roof, over the wheels, over whoever is there. */
const rollingDeath = {
  go(f, spec, world) {
    startTrick(f, 'barrel', world, spec.time, -f.tactic.way);
    f.body.vy = 6;
    f.body.grounded = false;
  },
  run(f, spec, dt, world) {
    const { body: b } = f;
    const [sin, cos] = nose(f);
    const way = -f.tactic.way * spec.speed; // +1 is the driver's left
    b.vx = cos * way + sin * 4;
    b.vz = -sin * way + cos * 4;
    strikeRound(f, blow(spec), b.x, b.y + 1.2, b.z, spec.radius, world);
    if (!b.wall.hit || b.wall.speed < 14) return false;
    scar(world, b.x, b.y + 1.4, b.z, 2.4, spec.wall, f);
    return true;
  },
};

/** Wherever he is when he runs out of up. */
const monsterHop = {
  start(f) {
    if (!f.body.grounded) f.tactic.time = 0.02;
  },
  wind(f) {
    f.car.jack = -0.3;
    if (f.body.grounded) brake(f, 0.92);
  },
  go(f, spec, world) {
    const { body: b } = f;
    const [sin, cos] = nose(f);
    f.tactic.target = seekTarget(world, f, sin, cos, spec.bot[1] + 6);
    f.car.jack = 0.6;
    b.vy = b.grounded ? spec.up : Math.max(b.vy, spec.up * 0.6);
    b.vx += sin * spec.ahead * 0.6;
    b.vz += cos * spec.ahead * 0.6;
    b.grounded = false;
    f.tactic.speed = b.y;
  },
  run(f, spec, dt, world, cmd) {
    const { body: b, tactic: s } = f;
    const [sin, cos] = nose(f);
    // By the stick if it is held, and toward somebody if it is not.
    let [x, z] = [sin * cmd.moveY - cos * cmd.moveX, cos * cmd.moveY + sin * cmd.moveX];
    if (Math.hypot(x, z) < 0.3 && s.target?.canBeHit()) {
      [x, z] = [s.target.body.x - b.x - b.vx * 0.25, s.target.body.z - b.z - b.vz * 0.25];
      const far = Math.max(3, Math.hypot(x, z));
      [x, z] = [x / far, z / far];
    }
    b.vx = clamp(b.vx + x * spec.steer * dt, -spec.most, spec.most);
    b.vz = clamp(b.vz + z * spec.steer * dt, -spec.most, spec.most);
    if (b.vy < 3) b.vy -= spec.sink * dt;
    if (!b.grounded || s.time > spec.time - 0.12) return false;
    f.car.jack = -0.3;
    s.met = strikeRound(f, blow(spec), b.x, b.y + 0.8, b.z, spec.radius, world) > 0;
    scar(world, b.x, b.y + 0.4, b.z, 2.6, spec.wall, f);
    rattle(world, b.x, b.z, spec.radius + 1);
    world.events.emit('quake', { by: f, x: b.x, y: b.y, z: b.z, reach: spec.radius });
    brake(f, 0.3);
    return true;
  },
};

export const TOMBHAUL_MOVES = { skullshot, grave_rush: graveRush, tirequake, rolling_death: rollingDeath,
  monster_hop: monsterHop };
