// The five things a tank does to a street.
import { scar } from '../../city/scars.js';
import { seekTarget } from '../../combat/targeting.js';
import { clamp01, lerp } from '../../core/maths.js';
import { ACT, wasPressed } from '../../core/input/actions.js';
import { sendFlyer } from '../../supers/flyers.js';
import { minesOf } from '../../weapons/field-mines.js';
import { fireRound, fireShell, spotTarget, train } from '../../weapons/turret.js';
import { bend, blow, brake, rattle, strikeRound } from '../common.js';

const nose = (f) => [Math.sin(f.yaw), Math.cos(f.yaw)];

/** Rolls on at `pace`, whichever pedal is down, and turns no quicker than tracks turn. */
function crawl(f, cmd, pace, turn, dt) {
  f.yaw -= cmd.moveX * turn * dt;
  const go = Math.max(-0.6, Math.min(1, cmd.throttle - cmd.brake)) * pace;
  const [sin, cos] = nose(f);
  const k = Math.min(1, dt * 5);
  f.body.vx += (sin * go - f.body.vx) * k;
  f.body.vz += (cos * go - f.body.vz) * k;
}

/** Halt. Traverse. Fire. He could do it in his sleep, and possibly does. */
const siegeShot = {
  start(f, spec, world) {
    f.tactic.target = spotTarget(world, f, f.yaw, spec.range, spec.cone);
    f.turret = f.yaw;
  },
  wind(f, spec, dt) {
    brake(f, 0.9);
    train(f, f.tactic.target, spec.aim, dt, 0.25);
  },
  go(f, spec, world) {
    fireShell(f, spec, 0, f.tactic.target, world);
    f.tactic.met = true; // what the shell does is its own business
  },
};

/** Not fast. It does not have to be. */
const trackedCharge = {
  start(f, spec, world) {
    const [sin, cos] = nose(f);
    f.tactic.speed = Math.max(0, f.body.vx * sin + f.body.vz * cos);
    f.tactic.target = seekTarget(world, f, sin, cos, spec.bot[1] + 6);
    f.car.looseGrip = 0;
  },
  wind(f, spec, dt) {
    brake(f, 0.95);
    bend(f, f.tactic.target, 1.1, dt);
  },
  run(f, spec, dt, world, cmd) {
    const { body: b, tactic: s } = f;
    f.yaw -= cmd.moveX * spec.turn * dt;
    const run = clamp01(s.speed / f.def.topSpeed);
    const speed = Math.max(spec.least, f.def.topSpeed * spec.pace * lerp(0.8, 1, run));
    const [sin, cos] = nose(f);
    b.vx = sin * speed;
    b.vz = cos * speed;
    const [x, y, z] = [b.x + sin * spec.reach, b.y + 1.1, b.z + cos * spec.reach];
    if (strikeRound(f, blow(spec, lerp(...spec.damage, run)), x, y, z, spec.radius, world, [sin, cos])) {
      brake(f, 0.6); // through them, not to them
      return true;
    }
    if (s.hits.length) return true; // somebody raised a shield
    if (!b.wall.hit || b.wall.speed < 10) return false;
    scar(world, x, y + 0.3, z, 3, spec.wall, f);
    world.events.emit('carCrash', { by: f, x, y, z });
    b.vx = -sin * 5;
    b.vz = -cos * 5;
    return true;
  },
};

/** Out of the racks at the back, one, two, three. Never more than six on the road: he has to sign for them. */
const minefield = {
  go(f, spec, world) {
    const old = minesOf(f, world);
    for (const s of old.slice(0, Math.max(0, old.length + spec.count - spec.most))) {
      s.life = 0;
      world.events.emit('mineSpent', { by: f, x: s.x, y: s.y, z: s.z });
    }
    const [sin, cos] = nose(f);
    for (let i = 0; i < spec.count; i++) {
      const yaw = f.yaw + Math.PI + (i - (spec.count - 1) / 2) * spec.fan;
      const at = { x: f.body.x - sin * 1.9, y: f.body.y + 0.9, z: f.body.z - cos * 1.9 };
      sendFlyer(world, f, 'landmine', { ...at, vx: Math.sin(yaw) * spec.speed, vy: spec.up,
        vz: Math.cos(yaw) * spec.speed, yaw, life: spec.life });
      world.events.emit('mineOut', { by: f, ...at });
    }
    f.tactic.met = true;
  },
};

/** To one side, and it keeps on. The hull can go where it likes meanwhile. */
const suppressingFire = {
  start(f, spec, world) {
    // moveX is right for the driver, and right is a smaller yaw.
    const side = f.yaw - f.tactic.way * (Math.PI / 2);
    f.tactic.target = spotTarget(world, f, side, spec.range, 1.2);
    f.turret = f.yaw;
    f.tactic.speed = 0; // rounds so far
  },
  wind(f, spec, dt, world, cmd) {
    this.aim(f, spec, dt);
    crawl(f, cmd, f.def.topSpeed * spec.pace, spec.turn * 0.4, dt);
  },
  aim(f, spec, dt) {
    const { target: t, way } = f.tactic;
    if (t?.canBeHit()) train(f, t, spec.aim, dt, 0.06);
    else f.turret = f.yaw - way * Math.min(Math.PI / 2, Math.abs(f.turret - f.yaw) + spec.aim * dt);
  },
  run(f, spec, dt, world, cmd) {
    const s = f.tactic;
    this.aim(f, spec, dt);
    crawl(f, cmd, f.def.topSpeed * spec.pace, spec.turn, dt);
    if ((spec.time - s.time) * spec.rate < s.speed) return false;
    s.speed += 1;
    if (fireRound(f, spec, world)) s.met = true;
    return false;
  },
};

/** Down on the springs, skirts to the road. Press again to pack up. */
const fortressMode = {
  start(f, spec, world) {
    f.tactic.target = spotTarget(world, f, f.yaw, spec.bot[1], 1.2);
    f.tactic.speed = f.body.grounded ? 1 : 0; // whether he is down yet
  },
  wind(f) {
    f.car.jack = -0.32;
    if (f.body.grounded) brake(f, 0.85);
  },
  run(f, spec, dt, world, cmd) {
    const { body: b, tactic: s } = f;
    f.car.jack = -0.32;
    s.met = true;
    if (!b.grounded) {
      b.vy -= spec.sink * dt;
      return false;
    }
    if (!s.speed) this.settle(f, spec, world);
    s.speed = 1;
    crawl(f, cmd, spec.pace, spec.turn, dt);
    return spec.time - s.time > spec.least && wasPressed(cmd, ACT.light | ACT.carMove);
  },
  /** He came down from somewhere, and brought all of himself. */
  settle(f, spec, world) {
    const { x, y, z } = f.body;
    strikeRound(f, blow(spec), x, y + 0.8, z, spec.radius, world);
    scar(world, x, y + 0.4, z, 2.4, spec.wall, f);
    rattle(world, x, z, spec.radius + 1);
    world.events.emit('dugIn', { by: f, x, y, z, reach: spec.radius });
  },
};

export const WARBRINGER_MOVES = { siege_shot: siegeShot, tracked_charge: trackedCharge, minefield,
  suppressing_fire: suppressingFire, fortress_mode: fortressMode };
