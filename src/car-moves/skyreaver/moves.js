// The five things an aircraft does to people who are not one.
import { DRIVE } from '../../config/drive.js';
import { deliver } from '../../combat/hits.js';
import { seekTarget } from '../../combat/targeting.js';
import { lerp } from '../../core/maths.js';
import { sendFlyer } from '../../supers/flyers.js';
import { boom } from '../../supers/common.js';
import { floorAt, hang, mark, nearest, standing, wayTo } from '../../supers/sky/marks.js';
import { aimFrom, muzzleOf } from '../../weapons/aim.js';
import { bend, blow, brake, landed, rattle, strikeRound } from '../common.js';

const muzzle = { x: 0, y: 0, z: 0 };
const aim = { x: 0, y: 0, z: 0, target: null };
const nose = (f) => [Math.sin(f.yaw), Math.cos(f.yaw)];

/** Drawn across from the side the stick last leaned to. */
const plasmaSweep = {
  go(f, spec, world, cmd) {
    aimFrom(f, cmd, world, muzzleOf(f, 0, muzzle), spec.range, spec.cone, aim);
    Object.assign(f.tactic, { speed: 0, shots: [], line: Math.atan2(aim.x, aim.z), slope: aim.y, met: true });
  },
  run(f, spec, dt, world) {
    const s = f.tactic;
    brake(f, 0.94);
    while (s.speed < spec.bolts && spec.time - s.time >= (s.speed * spec.time) / spec.bolts) {
      const yaw = s.line + lerp(-spec.arc, spec.arc, s.speed / (spec.bolts - 1)) * s.way;
      muzzleOf(f, s.speed % 2 ? 1 : -1, muzzle);
      sendFlyer(world, f, 'skyBolt', { ...muzzle, vx: Math.sin(yaw) * spec.speed, vy: s.slope * spec.speed + spec.lift,
        vz: Math.cos(yaw) * spec.speed, yaw, life: spec.life, hits: s.shots });
      world.events.emit('skyShot', { by: f, x: muzzle.x, y: muzzle.y, z: muzzle.z, yaw });
      s.speed += 1;
    }
  },
};

/** Through them, not into them. */
const flyby = {
  start(f, spec, world) {
    f.tactic.target = seekTarget(world, f, ...nose(f), spec.bot[1] + 8);
    f.car.looseGrip = 0;
  },
  wind(f, spec, dt) {
    brake(f, 0.95);
    f.car.jack = 0.35;
    bend(f, f.tactic.target, 2.4, dt);
  },
  go(f, spec) {
    f.body.vy = spec.float;
    f.body.grounded = false;
  },
  run(f, spec, dt, world, cmd) {
    const { body: b, tactic: s } = f;
    f.yaw -= cmd.moveX * spec.turn * dt;
    if (!s.hits.length) bend(f, s.target, spec.turn, dt);
    const [sin, cos] = nose(f);
    Object.assign(b, { vx: sin * spec.speed, vz: cos * spec.speed });
    for (const side of [spec.span, 0, -spec.span]) {
      strikeRound(f, blow(spec), b.x + cos * side + sin * 0.6, b.y + 0.9, b.z - sin * side + cos * 0.6, spec.radius,
        world, [sin, cos]);
    }
    f.hitstop = Math.min(f.hitstop, 0.03);
    if (!b.wall.hit || b.wall.speed < spec.speed * 0.6) return false;
    boom(world, f, b.x + sin * 1.6, b.y + 1, b.z + cos * 1.6, 3, spec.wall, 'skyBolt');
    f.reel(spec.crash);
    return true;
  },
};

/** What comes down on a mark he has only pointed at. */
function strikeMark(spec, f) {
  return (s, world) => {
    for (const t of standing(world, f, s.x, s.y, s.z, spec.radius, 4)) {
      if (landed(deliver(world, f, t, { ...blow(spec), shot: true }, ...wayTo(f, t, s.x, s.z)))) f.tactic.met = true;
    }
    rattle(world, s.x, s.z, spec.radius + 1);
    boom(world, f, s.x, s.y + 0.4, s.z, spec.blast, spec.wall, 'skyBeam');
  };
}

/** Climbs where everybody can see him, and shines a light on somebody. */
const orbitalStrike = {
  go(f, spec, world) {
    const t = nearest(world, f, spec.seek);
    const [sin, cos] = nose(f);
    const spot = t ? t.body : { x: f.body.x + sin * spec.ahead, y: f.body.y, z: f.body.z + cos * spec.ahead };
    f.tactic.speed = f.body.y;
    f.tactic.mark = mark(world, f, spot, spec.radius, spec.warn, { look: 1, falls: strikeMark(spec, f) });
  },
  run(f, spec, dt, world) {
    const { tactic: s, body: b } = f;
    brake(f, 0.95);
    if (s.time > spec.time - spec.warn - 0.15) {
      hang(b, s.speed, spec.high, spec.climb, dt, DRIVE.gravity);
      return false;
    }
    return b.grounded;
  },
};

const vectorShift = {
  run(f, spec, dt, world) {
    const { body: b, tactic: s } = f;
    const [sin, cos] = nose(f);
    b.vx = -cos * s.way * spec.speed + sin * 5;
    b.vz = sin * s.way * spec.speed + cos * 5;
    if (!b.grounded) b.vy = DRIVE.gravity * dt;
    strikeRound(f, { ...blow(spec), heavy: false }, b.x, b.y + 0.9, b.z, spec.radius, world);
    if (s.time - dt <= 0) brake(f, 0.45);
  },
};

/** One spot, chosen before he drops, and never changed after. */
const skyfall = {
  start(f, spec, world) {
    const { body: b, tactic: s } = f;
    const [sin, cos] = nose(f);
    const t = nearest(world, f, spec.seek);
    const spot = t ? { x: t.body.x + t.body.vx * 0.3, y: t.body.y, z: t.body.z + t.body.vz * 0.3 }
      : { x: b.x + sin * spec.ahead, y: b.y, z: b.z + cos * spec.ahead };
    s.speed = floorAt(world, spot.x, spot.y, spot.z);
    s.mark = { x: spot.x, z: spot.z };
    b.vy = Math.max(b.vy, spec.up);
    b.grounded = false;
    mark(world, f, spot, spec.radius, spec.wind + spec.high / spec.dive + 0.12);
  },
  wind(f, spec, dt) {
    const { body: b, tactic: s } = f;
    const [dx, dz] = [s.mark.x - b.x, s.mark.z - b.z];
    const far = Math.hypot(dx, dz) || 1;
    const speed = Math.min(spec.glide, far / Math.max(dt, s.time));
    Object.assign(b, { vx: (dx / far) * speed, vz: (dz / far) * speed });
    hang(b, s.speed, spec.high, 22, dt, DRIVE.gravity);
  },
  run(f, spec, dt, world) {
    const { body: b, tactic: s } = f;
    brake(f, 0.8);
    if (!b.grounded) {
      b.vy = -spec.dive;
      return false;
    }
    s.met = strikeRound(f, blow(spec), b.x, b.y + 0.8, b.z, spec.radius, world) > 0;
    rattle(world, b.x, b.z, spec.radius + 1);
    boom(world, f, b.x, b.y + 0.3, b.z, spec.radius, spec.wall, 'skyfall');
    return true;
  },
};

export const SKYREAVER_MOVES = { plasma_sweep: plasmaSweep, flyby, orbital_strike: orbitalStrike,
  vector_shift: vectorShift, skyfall };
