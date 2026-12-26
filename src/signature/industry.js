// Heavy equipment, salvage and small ordnance. Ultimate projectiles live in a separate pool.
import { CAR } from '../core/fighter.js';
import { ACT, isHeld } from '../core/input/actions.js';
import { lightFire } from '../weapons/napalm.js';
import { aheadness, brake, strike, strikeAround } from './common.js';
import { both, clear, drive, mark, point } from './drive.js';
import { unhook } from './fields.js';

function prop(f, world, min, max, loose = false) {
  let best = null;
  let near = 9;
  for (const i of world.props.items) {
    if (i.spec.size < min || i.spec.size > max || i.spec.sign) continue;
    if (!(i.state === 'loose' || i.state === 'lying' || (!loose && i.state === 'home'))) continue;
    const d = Math.hypot(f.body.x - i.x, f.body.y - i.y, f.body.z - i.z);
    if (d >= near || (!i.shape && clear(f, world, [i.x, i.y + 1, i.z]) < 0.99)) continue;
    near = d;
    best = i;
  }
  return best;
}

function line(f, world, range, exposed) {
  for (const t of world.targets) {
    if (t === f || !t.canBeHit()) continue;
    if (exposed && !(t.loss?.arm || t.loss?.wheel || t.state === 'stagger')) continue;
    if (Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z) > range) continue;
    if (clear(f, world, [t.body.x, t.body.y + 1, t.body.z]) < 1) continue;
    return t;
  }
  return null;
}

const boom = {
  go(f, spec, world) {
    const t = line(f, world, spec.range, true);
    const i = t ? null : prop(f, world, 1, 4);
    if (!i && !t) return;
    const b = t?.body ?? i;
    const d = Math.hypot(f.body.x - b.x, f.body.z - b.z) || 1;
    const x = (f.body.x - b.x) / d;
    const z = (f.body.z - b.z) / d;
    if (t) strike(f, t, spec, x, z, world, spec.name);
    else world.props.send(i, 'loose', x * 16, 3, z * 16);
    mark(f, world, [b.x, b.y + 1, b.z], 1.8, 'anchor');
  },
};

const anchor = {
  go(f, spec, world) {
    const item = prop(f, world, 2, 4);
    const target = line(f, world, spec.range, false);
    if (item && target && !target.isDummy) f.sign.link = { item, target, until: world.time + 2.6 };
  },
};

export function tickChain(f, world, dt) {
  const link = f.sign.link;
  if (!link) return;
  const { item, target: t, until } = link;
  const { x, y, z } = item;
  const d = Math.hypot(t.body.x - x, t.body.y - y, t.body.z - z);
  if (d > 12 || until < world.time || !t.alive || !f.alive || ['held', 'buried', 'gone'].includes(item.state)) {
    f.sign.link = null;
    return;
  }
  const k = Math.max(0, d - 4) * 24 * dt / (d || 1);
  t.body.vx += (x - t.body.x) * k;
  t.body.vz += (z - t.body.z) * k;
  if (world.tick % 4 === 0) {
    for (let u = 0; u < 1; u += 0.14) {
      mark(f, world, [x + (t.body.x - x) * u, y + 1, z + (t.body.z - z) * u], 0.24, 'chain');
    }
  }
}

const weight = {
  go(f, spec, world) {
    const car = f.form === CAR;
    const [x, y, z] = point(f, car ? -3 : 4);
    if (clear(f, world, [x, y, z]) < 1) return;
    const b = world.props.spawn('chunk', x, y + (car ? 0 : 7), z, 0, 0, 0);
    if (!b) return;
    const v = car ? -15 : 0;
    world.props.send(b, 'thrown', v * Math.sin(f.yaw), car ? 2 : 1, v * Math.cos(f.yaw), f);
    mark(f, world, [x, y - 0.6, z], 2.3, 'warning');
  },
};

const spine = {
  go(f, spec, world) {
    if (f.form !== CAR) f.sign.braces = -0.99;
    else {
      const i = prop(f, world, 3, 4);
      if (!i) return;
      world.props.send(i, 'loose', 0, 2, 0);
      f.sign.target = i;
    }
  },
  run(f, spec, dt, world) {
    if (f.form !== CAR) return brake(f, 0);
    const i = f.sign.target;
    if (!i || i.state !== 'loose') return true;
    const [x, y, z] = point(f, -3);
    if (Math.hypot(i.x - x, i.z - z) > 12) return true;
    drive(f, 28 - i.spec.size * 3);
    i.vx = (x - i.x) * 5;
    i.vz = (z - i.z) * 5;
    if (i.y < y) i.vy = 2;
    for (const s of world.shots) {
      if (s.life > 0 && Math.hypot(s.x - i.x, s.y - i.y, s.z - i.z) < i.spec.bulk) {
        s.life = 0;
        world.props.smash(i);
        return true;
      }
    }
  },
};

const kiln = {
  go(f, spec, world) {
    f.sign.heat = 0;
    for (const t of world.fighters) {
      const a = t.sign.zone;
      if (a?.kind === 'oil' && Math.hypot(a.x - f.body.x, a.z - f.body.z) < spec.range) t.sign.zone = null;
    }
    for (let i = 2; i < spec.range; i++) {
      const p = point(f, i);
      if (clear(f, world, p) < 1) break;
      strikeAround(f, spec, p, i * 0.42, world, spec.name);
      mark(f, world, p, i * 0.42, 'fire');
    }
  },
};

const griddle = {
  go(f, spec, world) {
    const p = point(f, f.form === CAR ? -3 : 1);
    if (clear(f, world, p) === 1) lightFire(world, ...p, f);
  },
};

function intercept(f, world, way) {
  for (const shot of world.shots) {
    if (shot.by === f || shot.life <= 0 || !['homing', 'fire', 'ricochet'].includes(shot.id)) continue;
    if (Math.hypot(shot.x - f.body.x, shot.y - f.body.y - 1, shot.z - f.body.z) > 5) continue;
    if (aheadness(f, shot.x, shot.z) < 0.05) continue;
    mark(f, world, [shot.x, shot.y, shot.z], 1.4, 'catch');
    if (way === 'scrap') shot.life = 0;
    else {
      const a = f.yaw + (way === 'tengu' ? Math.PI * 0.5 : 0);
      const spit = way === 'menpo';
      Object.assign(shot, { target: way === 'tongs' ? shot.by : null, by: f, age: 0, vy: spit ? 5 : 0,
        vx: Math.sin(a) * (spit ? 22 : 36), vz: Math.cos(a) * (spit ? 22 : 36) });
      if (spit) {
        shot.life = 0.65;
        shot.gear = { ...shot.gear, gravity: 19 };
      }
    }
    return true;
  }
  return false;
}

const catchOne = {
  run(f, spec, dt, world) {
    if (intercept(f, world, f.sign.on)) return true;
    const item = prop(f, world, 1, 2, true);
    if (!item) return false;
    world.props.send(item, 'thrown', Math.sin(f.yaw) * 24, 6, Math.cos(f.yaw) * 24, f);
    return true;
  },
};

const scrap = {
  go(f, spec, world) {
    const item = prop(f, world, 1, 2, true);
    if (!item) return;
    f.sign.charge = item.spec.size + 1;
    world.props.use(item);
  },
  run(f, spec, dt, world, cmd) {
    if (!f.sign.charge) return true;
    if (intercept(f, world, 'scrap')) f.sign.charge--;
    if (isHeld(cmd, ACT.signature)) return false;
    for (let i = 0; i < f.sign.charge; i++) {
      const p = point(f, 4, (i - (f.sign.charge - 1) / 2) * 2);
      if (clear(f, world, p) < 1) continue;
      strikeAround(f, spec, p, 1.5, world, spec.name);
      mark(f, world, p);
    }
    return true;
  },
};

const tengu = {
  run(f, spec, dt, world) { return intercept(f, world, 'tengu'); },
};
const airBrake = {
  go(f, spec, world) { unhook(f, world, 0.5); },
  run(f, spec, dt) {
    brake(f);
    f.yaw += dt * 6 * (f.sign.way || 1);
  },
};

export const INDUSTRY = {
  boom: both(boom), anchor: both(anchor), weight: both(weight), spine: both(spine),
  kiln: both(kiln), griddle: both(griddle), menpo: both(catchOne), tongs: both(catchOne),
  scrap: both(scrap), tengu: both(tengu, airBrake),
};
