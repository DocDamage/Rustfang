// Short-lived marks and fields, at most one per fighter. A new life also clears them.
import { CAR } from '../core/fighter.js';
import { brake } from './common.js';
import { both, drive, mark, point } from './drive.js';

export function unhook(f, world, seconds) {
  for (const shot of world.shots) if (shot.life > 0 && shot.target === f) shot.target = null;
  if (f.sign) f.sign.muted = world.time + seconds;
}

function decoy(f, spec, world) {
  unhook(f, world, 0.8);
  for (const t of world.fighters) if (t.sign.trace?.target === f) t.sign.trace = null;
  for (const i of f.sign.on === 'shroud' ? [0] : [-1, 1]) {
    mark(f, world, point(f, 1, 2 * i), 1.6, 'ghost');
  }
}

const shroud = {
  go: decoy,
  run(f) {
    drive(f, f.form === CAR ? 20 : 4, (f.sign.way || 1) * 14);
  },
};

const bell = {
  go(f, spec, world) {
    for (const t of world.fighters) {
      if (Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z) > spec.range) continue;
      if (t !== f) {
        if (t.sign.muted > world.time) mark(f, world, [t.body.x, t.body.y + 1, t.body.z], 2, 'reveal');
        t.sign.muted = -1;
        t.sign.blind = world.time + 1.6;
      }
    }
    unhook(f, world, 0.5);
    for (const s of world.shots) if (Math.hypot(s.x - f.body.x, s.z - f.body.z) < spec.range) s.target = null;
    mark(f, world, point(f, 0), spec.range, 'bell');
  },
};

const scent = {
  go(f, spec, world) {
    let far = spec.range;
    for (const t of world.targets) {
      if (t === f || !t.canBeHit() || t.sign?.muted > world.time) continue;
      const d = Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z);
      if (d >= far) continue;
      f.sign.trace = { target: t, until: world.time + 4.5 };
      far = d;
    }
  },
};

function zone(f, world, kind, ahead, reach, life) {
  const [x, y, z] = point(f, ahead);
  f.sign.zone = { kind, x, y: y - 1, z, reach, until: world.time + life };
}

const banner = { go(f, spec, world) { zone(f, world, 'banner', 3, spec.range, 5); } };
const purge = {
  go(f, spec, world) {
    f.sign.grime = 0;
    zone(f, world, f.form === CAR ? 'oil' : 'smog', f.form === CAR ? -4 : 4, 5, 3.2);
  },
  run(f) { if (f.form === CAR) drive(f, 21); },
};

function gateBlock(f, hit, spec, world) {
  if (f.sign.phase !== 'go' || !hit.shot || hit.pierce) return '';
  const speed = Math.hypot(hit.vx, hit.vz);
  const angle = -(Math.sin(f.yaw) * hit.vx + Math.cos(f.yaw) * hit.vz) / (speed || 1);
  if (angle < (f.sign.on === 'gate' ? 0.58 : 0.24)) return '';
  if (f.sign.on === 'gate') {
    if (!f.sign.met) f.sign.time = Math.min(0.18, f.sign.time);
    f.sign.met = true;
  }
  mark(f, world, point(f, 1.8), 2.2, 'block');
  return 'blocked';
}

const gate = { met: gateBlock, run(f) { brake(f, 0); } };

export function tickFields(world) {
  for (const f of world.fighters) {
    const s = f.sign;
    if (!f.alive) continue;
    if (s.trace && world.tick % 7 === 0) {
      const t = s.trace.target;
      if (!t.canBeHit() || s.trace.until < world.time) s.trace = null;
      else if (f === world.hero) mark(f, world, [t.body.x, t.body.y + 0.2, t.body.z], 0.6, 'trail');
    }
    const a = s.zone;
    if (!a) continue;
    if (world.time > a.until) {
      s.zone = null;
      continue;
    }
    if (world.tick % 8 === 0) mark(f, world, [a.x, a.y + 0.2, a.z], a.reach, a.kind);
    for (const t of world.fighters) {
      if (!t.alive || Math.hypot(t.body.x - a.x, t.body.y - a.y, t.body.z - a.z) > a.reach) continue;
      if (a.kind === 'oil') t.car.looseGrip = 0.75;
      if (a.kind === 'smog') {
        unhook(t, world, 0.2);
        t.sign.blind = world.time + 0.2;
      }
      if (a.kind === 'banner' && t !== f && world.tick % 15 === 0) {
        mark(f, world, [t.body.x, t.body.y + 4, t.body.z], 1.8, 'reveal');
      }
    }
  }
}

export const FIELDS = {
  banner: both(banner), purge: both(purge), shroud: both(shroud), lattice: both(shroud),
  bell: both(bell), scent: both(scent), gate: both(gate), bulwark: both(gate),
};
