// Directed blows and changes of heading. All travel uses the normal swept body solver.
import { CAR } from '../core/fighter.js';
import { castSegment } from '../physics/queries.js';
import { brake, strikeAround } from './common.js';
import { tell } from './state.js';

export function drive(f, forward, sideways = 0) {
  const x = Math.sin(f.yaw);
  const z = Math.cos(f.yaw);
  f.body.vx = x * forward + z * sideways;
  f.body.vz = z * forward - x * sideways;
}

export function point(f, along, across = 0) {
  const x = Math.sin(f.yaw);
  const z = Math.cos(f.yaw);
  return [f.body.x + x * along + z * across, f.body.y + 1, f.body.z + z * along - x * across];
}

export function clear(f, world, p) {
  const { x, y, z } = f.body;
  return castSegment(world.colliders, x, y + 1, z, ...p);
}

export function mark(f, world, p, size = 1, what = 'cut') {
  const [x, y, z] = p;
  tell(f, what, world, { x, y, z, size });
}

function cut(f, spec, world, p, radius, pierce = false) {
  if (clear(f, world, p) < 0.99) return false;
  mark(f, world, p, radius);
  strikeAround(f, pierce ? { ...spec, pierce } : spec, p, radius, world, spec.name);
  return true;
}

function pass(speed, radius, pierce = false) {
  return {
    run(f, spec, dt, world) {
      drive(f, speed);
      const p = point(f, speed ? 2.4 : 3.4);
      return !cut(f, spec, world, p, radius, pierce) || f.body.wall.hit;
    },
  };
}

const dropping = {
  run(f, spec, dt, world) {
    if (!f.body.grounded) return false;
    brake(f);
    const d = (1 - f.sign.time / f.sign.long) * spec.range;
    return !cut(f, spec, world, point(f, d), 1.65);
  },
};

const breaker = {
  run(f, spec, dt, world) {
    drive(f, 24);
    const p = point(f, 2.5);
    if (clear(f, world, p) < 1) {
      if (f.form === CAR) world.ruin?.hurt(...p, 1.8, 18, f);
      return true;
    }
    return !cut(f, spec, world, p, 1.35);
  },
};

const iaido = {
  run(f, spec, dt, world) {
    if (f.form === CAR) drive(f, 34);
    const p = point(f, f.form === CAR ? 2.4 : 3);
    if (f.form === CAR) return !cut(f, spec, world, p, 0.46) || f.sign.met;
    for (const t of world.targets) {
      if (t === f || t.attack?.phase === 'recovery' || t.openUntil > world.time || t.tactic?.phase === 'rest'
        || t.sign?.phase === 'rest') continue;
      f.sign.hits.push(t);
    }
    return !cut(f, spec, world, p, 1.65) || f.sign.met;
  },
};

const orbit = {
  go(f, spec, world) {
    const target = world.targets.find((t) => t !== f && t.canBeHit()
      && Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z) < spec.range);
    if (target && f.form !== CAR) f.yaw = Math.atan2(target.body.x - f.body.x, target.body.z - f.body.z);
  },
  run(f, spec, dt, world) {
    if (f.form === CAR) drive(f, 17);
    const u = (1 - f.sign.time / spec.time) * Math.PI * 2;
    const p = point(f, -Math.cos(u) * 3 + (f.form === CAR ? 0 : 2), Math.sin(u) * 3);
    return !cut(f, spec, world, p, 1.15);
  },
};

const kama = {
  run(f, spec, dt, world) {
    const u = 1 - f.sign.time / spec.time;
    const p = point(f, Math.sin(u * Math.PI) * spec.range, f.form === CAR ? 0 : Math.sin(u * 6.28) * 2);
    if (world.shots.some((s) => s.life > 0 && s.by !== f && Math.hypot(s.x - p[0], s.y - p[1], s.z - p[2]) < 1)) {
      f.openUntil = world.time + 0.6;
      return true;
    }
    return !cut(f, spec, world, p, 1);
  },
};

function lance(long) {
  return {
    wind(f, spec, dt, world) {
      brake(f);
      const u = 1 - f.sign.time / f.sign.long;
      const p = point(f, u * (long && f.form === CAR ? spec.range : 6));
      if (clear(f, world, p) === 1) mark(f, world, p, 0.36, 'warning');
    },
    run(f, spec, dt, world) {
      if (!long && f.form === CAR) {
        drive(f, 32);
        f.body.vy = -14;
        return !cut(f, spec, world, point(f, 2), 0.95);
      }
      const end = long && f.form !== CAR ? 7 : spec.range;
      for (let i = 1; i <= end; i++) {
        if (!cut(f, spec, world, point(f, i), long ? 0.54 : 0.8, long) || !f.sign.on) break;
      }
      return true;
    },
  };
}

const shift = {
  run(f, spec, dt) {
    f.yaw -= (f.sign.way || 1) * dt * (f.form === CAR ? 5.4 : 1.7);
    drive(f, f.form === CAR ? 20 : 2, -(f.sign.way || 1) * 13);
    f.sign.met = true;
  },
};

const gyro = {
  go(f) {
    f.sign.gyro = false;
    f.sign.met = true;
  },
  run(f, spec, dt) {
    brake(f, 0);
    f.yaw -= (f.sign.way || 1) * Math.PI * dt / spec.time;
  },
};

const javelin = {
  go(f, spec, world, cmd) {
    const [x, y, z] = point(f, spec.range);
    const p = [x, y + Math.sin(cmd.aimPitch) * spec.range, z];
    const u = clear(f, world, p);
    if (u === 1) return;
    const b = f.body;
    f.sign.anchor = [b.x + (x - b.x) * u, b.y + 1 + (p[1] - y) * u, b.z + (z - b.z) * u];
    f.sign.met = true;
  },
  run(f, spec, dt, world) {
    if (!f.sign.met) return true;
    const p = f.sign.anchor;
    const [x, y, z] = point(f, 0);
    const far = Math.hypot(p[0] - x, p[1] - y, p[2] - z);
    if (far < 2 || clear(f, world, p) < 0.93) return true;
    const gain = 35 / far;
    f.body.vx = (p[0] - x) * gain;
    f.body.vy = (p[1] - y) * gain;
    f.body.vz = (p[2] - z) * gain;
    mark(f, world, p, 0.45, 'anchor');
  },
};

const halo = {
  run(f, spec, dt, world) {
    const robot = f.form !== CAR;
    if (!robot) drive(f, 18);
    cut(f, spec, world, point(f, robot ? 1 : -4), robot ? 3 : 1.4);
  },
  over(f, spec, world) {
    f.openUntil = world.time + spec.rest;
  },
};

export const both = (robot, car = robot) => ({ robot, car });
export const DRIVES = {
  daikatana: both(pass(0, 2.25, true), pass(36, 1.2)),
  fault: both(dropping), breaker: both(breaker), iaido: both(iaido),
  kusari: both(orbit), kama: both(kama), tanto: both({ ...pass(42, 0.74, true), go(f) { f.sign.drift = 0; } }),
  gyro: both(gyro), javelin: both(javelin), phase: both(shift), halo: both(halo),
  nodachi: both(lance(true)), naginata: both(lance(false)),
  feint: both({ ...pass(0, 1.56), met(f, hit) {
    return f.sign.phase === 'go' && !hit.shot && !hit.pierce ? 'parried' : '';
  } }, shift),
  updraft: both({
    run(f, spec, dt) {
      f.sign.lift -= dt;
      f.body.vy = f.form === CAR ? 8 : 14;
      f.body.grounded = false;
      return f.sign.lift <= 0;
    },
  }),
};
