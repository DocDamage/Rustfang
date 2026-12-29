// Tyres in flight. A parry sends one back twice as hard.
import { HURT, SPAR } from '../config/evade.js';
import { bottomAt } from '../physics/land.js';
import { castSegment } from '../physics/queries.js';
import { gapTo } from './hits.js';

const COUNT = 8;

export const createTyres = () => Array.from({ length: COUNT }, () => ({
  life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, px: 0, py: 0, pz: 0, from: null, by: null, spin: 0,
}));

export function throwTyre(d, f, world) {
  const t = world.tyres.find((tyre) => tyre.life <= 0) ?? world.tyres[0];
  const { body: b } = f;
  Object.assign(t, { x: d.body.x, y: d.body.y + 3, z: d.body.z, life: SPAR.shotLife, from: d, by: null });
  const gap = Math.hypot(b.x - t.x, b.y + 1.6 - t.y, b.z - t.z);
  const time = gap / SPAR.shotSpeed;
  // Leads the target a little, but never perfectly.
  t.vx = (b.x + b.vx * time * 0.6 - t.x) / time;
  t.vy = (b.y + 1.6 - t.y) / time;
  t.vz = (b.z + b.vz * time * 0.6 - t.z) / time;
  t.px = t.x;
  t.py = t.y;
  t.pz = t.z;
  world.events.emit('throw', d);
}

function sendBack(t, f, world) {
  const home = t.from.body;
  const gap = Math.hypot(home.x - t.x, home.y + 2 - t.y, home.z - t.z) || 1;
  const speed = SPAR.shotSpeed * SPAR.returned;
  t.vx = ((home.x - t.x) / gap) * speed;
  t.vy = ((home.y + 2 - t.y) / gap) * speed;
  t.vz = ((home.z - t.z) / gap) * speed;
  t.by = f;
  t.life = SPAR.shotLife;
}

function meetFighters(t, world) {
  for (const f of world.fighters) {
    if (gapTo(f, t.x, t.y, t.z) > SPAR.shotRadius * 0.6) continue;
    const flat = Math.hypot(t.vx, t.vz) || 1;
    const hit = { from: null, damage: SPAR.damage, heavy: false, stop: 0.05, safe: HURT.safe, time: world.time,
      vx: (t.vx / flat) * SPAR.shotKnock[0], vy: SPAR.shotKnock[1], vz: (t.vz / flat) * SPAR.shotKnock[0] };
    const answer = f.guard(hit);
    if (answer === 'hit') f.takeHit(hit);
    if (answer === 'parried') sendBack(t, f, world);
    else if (answer === 'hit' || answer === 'blocked') t.life = 0;
  }
}

function meetTargets(t, world) {
  for (const target of world.targets) {
    if (!target.canBeHit() || gapTo(target, t.x, t.y, t.z) > SPAR.shotRadius) continue;
    const flat = Math.hypot(t.vx, t.vz) || 1;
    target.takeHit({ from: t.by, damage: SPAR.shotDamage, kind: 'launch', vx: (t.vx / flat) * 30, vy: 14,
      vz: (t.vz / flat) * 30, heavy: true, stop: 0.08, time: world.time });
    world.events.emit('returned', { by: t.by, x: t.x, y: t.y, z: t.z });
    t.life = 0;
    return;
  }
}

export function tickTyres(dt, world) {
  for (const t of world.tyres) {
    if (t.life <= 0) continue;
    t.life -= dt;
    t.px = t.x;
    t.py = t.y;
    t.pz = t.z;
    const nx = t.x + t.vx * dt;
    const ny = t.y + t.vy * dt;
    const nz = t.z + t.vz * dt;
    if (ny < bottomAt(world.colliders, nx, nz, ny) + 0.4 || castSegment(world.colliders,
      t.x, t.y, t.z, nx, ny, nz) < 1) {
      world.events.emit('tyreHit', t);
      t.life = 0;
      continue;
    }
    t.x = nx;
    t.y = ny;
    t.z = nz;
    t.spin += dt * 20;
    if (t.by) meetTargets(t, world);
    else meetFighters(t, world);
  }
}
