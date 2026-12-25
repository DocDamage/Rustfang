// Grease Trap: battered, fried and lobbed. The filling is under pressure.
import { MEAT } from '../../config/crowd.js';
import { gapTo } from '../../combat/hits.js';
import { burst, fly, strikeWith } from '../../supers/flyers.js';
import { splash } from './splash.js';
import { specOf } from './spec.js';

const LOFT = 0.62; // share of the speed that goes up when there is nobody to aim at

/** High enough to come down on somebody, whatever is in between. */
export function shootSnack(f, spec, from, way, send) {
  const { speed, gravity } = spec;
  const { target: t } = way;
  const top = { x: from.x, y: from.y + 1.6, z: from.z };
  if (!t) {
    const flat = Math.hypot(way.x, way.z) || 1;
    send('snack', top, { vx: (way.x / flat) * speed * 0.78, vy: speed * LOFT, vz: (way.z / flat) * speed * 0.78 }, {});
    return;
  }
  const far = Math.hypot(t.body.x - top.x, t.body.z - top.z);
  const time = Math.max(0.55, far / (speed * 0.85));
  // Where they will be by then, if they carry on as they are.
  const [x, z] = [t.body.x + t.body.vx * time * 0.7, t.body.z + t.body.vz * time * 0.7];
  send('snack', top, { vx: (x - top.x) / time, vy: (t.body.y + 1 - top.y) / time + (gravity * time) / 2,
    vz: (z - top.z) / time }, { target: t });
}

export default function snack(s, dt, world) {
  const { gravity, radius, blast, wall } = MEAT.greasetrap;
  s.vy -= gravity * dt;
  const stopped = fly(s, dt, world);
  const near = world.targets.some((t) => t !== s.by && t.canBeHit() && gapTo(t, s.x, s.y, s.z) < radius);
  if (!stopped && !near && s.life > 0) return;
  const hit = strikeWith(s, specOf('greasetrap'), blast * 0.75, world);
  splash(s, hit, 0, world);
  burst(s, blast, wall, 'snack', world);
}
