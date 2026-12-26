// A passenger serves as the mortar round. He lands on the announced position, not the moving target.
import { MEAT } from '../../config/crowd.js';
import { burst, fly, strikeWith } from '../../supers/flyers.js';
import { splash } from './splash.js';
import { specOf } from './spec.js';

export function shootWarbringer(f, spec, from, way, send, world) {
  const t = way.target?.body;
  const gap = t ? Math.hypot(t.x - from.x, t.z - from.z) : spec.speed;
  const time = Math.min(1.6, Math.max(0.58, gap / spec.speed));
  const x = t ? t.x + t.vx * time * 0.6 : from.x + way.x * gap;
  const y = (t?.y ?? f.body.y) + 0.4;
  const z = t ? t.z + t.vz * time * 0.6 : from.z + way.z * gap;
  const mark = { x, y, z };
  f.marks.lob = world.time + 0.4;
  send('conscript', from, { vx: (x - from.x) / time, vy: (y - from.y) / time + spec.gravity * time / 2,
    vz: (z - from.z) / time }, { life: time, target: mark });
  world.events.emit('batteryMark', mark);
}

export default function conscript(s, dt, world) {
  const spec = MEAT.warbringer;
  s.vy -= spec.gravity * dt;
  if (!fly(s, dt, world) && s.life > 0) return;
  const hit = strikeWith(s, specOf('warbringer'), spec.blast, world);
  splash(s, hit, 0, world);
  burst(s, spec.blast, spec.wall, 'conscript', world);
}
