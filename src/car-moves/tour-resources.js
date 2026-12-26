import { TOUR } from '../config/tour.js';
import { clear, point, mark } from '../signature/drive.js';

export function pay(f, token, pressure) {
  const s = f.tour;
  if (f.def.id === 'backdraft') {
    if (s.pressure < pressure) return false;
    s.pressure -= pressure;
  }
  if (token && ['prismwrit', 'iron-tithe'].includes(f.def.id)) {
    if (!s.tokens) return false;
    s.tokens--;
    s.moving = 0;
  }
  return true;
}

export function echo(f, world) {
  for (const p of f.tour.path) if (p && p.tick % 6 === 0) mark(f, world, [p.x, p.y, p.z], 1.6, 'ghost');
}

export function ice(f, world, distance, life) {
  const p = point(f, distance);
  if (clear(f, world, p) < 1) return;
  f.tour.patch = { p, until: world.time + life };
}

export function updateTour(f, world, dt) {
  const { id } = f.def;
  if (!TOUR[id] || !f.alive) return;
  const s = f.tour;
  const b = f.body;
  if (b.grounded) s.vault = false;
  if (id === 'prismwrit') {
    s.path[world.tick % 48] = { x: b.x, y: b.y, z: b.z, form: f.form, tick: world.tick };
    if (!f.tactic.on && !f.super.on && !f.sign.on && Math.hypot(b.vx, b.vz) > 2 && s.tokens < 2) {
      s.moving += dt;
      if (s.moving >= 7) {
        s.tokens++;
        s.moving = 0;
      }
    }
  }
  if (id === 'backdraft' && !f.super.on && !f.tactic.on) s.pressure = Math.min(100, s.pressure + dt * 9);
  if (s.patch && world.time >= s.patch.until) s.patch = null;
  if (s.anchor > world.time) f.car.looseGrip = 0;
  if (!s.patch) return;
  const { p } = s.patch;
  if (world.tick % 8 === 0) mark(f, world, p, 3.5, 'warning');
  for (const t of world.fighters) {
    const { x, y, z, grounded } = t.body;
    if (grounded && Math.hypot(x - p[0], y + 1 - p[1], z - p[2]) < 3.5 && t.tour.anchor < world.time) {
      t.car.looseGrip = Math.max(t.car.looseGrip, 0.24);
    }
  }
}

export function credit(world, f) {
  if (f?.def?.id !== 'iron-tithe' || f.tour.credited > world.time) return;
  f.tour.tokens = Math.min(3, f.tour.tokens + 1);
  f.tour.credited = world.time + 3;
  mark(f, world, point(f, 1), 1.6);
}
