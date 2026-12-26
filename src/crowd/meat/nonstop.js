import { MEAT } from '../../config/crowd.js';
import { fly, strikeWith } from '../../supers/flyers.js';
import { splash } from './splash.js';
import { specOf } from './spec.js';

export function shootNonstop(f, spec, from, way, send) {
  const { speed } = spec;
  send('nonstop', from, { vx: way.x * speed, vy: way.y * speed, vz: way.z * speed },
    { yaw: Math.atan2(way.x, way.z), wakeHits: [] });
}

export default function nonstop(s, dt, world) {
  const spec = MEAT.machwraith;
  const stop = fly(s, dt, world);
  const hit = strikeWith(s, specOf('machwraith'), spec.radius, world);
  const direct = s.hits;
  s.hits = s.wakeHits;
  if (hit && !s.hits.includes(hit)) s.hits.push(hit);
  strikeWith(s, spec.shove, spec.wake, world);
  s.hits = direct;
  if (hit) s.target = hit;
  if (stop || s.life <= 0 || s.hits.length >= spec.through) {
    s.wakeHits.length = 0;
    splash(s, s.target, spec.wall, world);
  }
}
