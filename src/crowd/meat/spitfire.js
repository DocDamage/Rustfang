// The passenger leaves a burning trail on the way past.
import { MEAT } from '../../config/crowd.js';
import { fly, sendFlyer, strikeWith } from '../../supers/flyers.js';
import { splash } from './splash.js';
import { specOf } from './spec.js';

export function shootBlacktop(f, spec, from, way, send) {
  send('spitfire', from, { vx: way.x * spec.speed, vy: way.y * spec.speed, vz: way.z * spec.speed },
    { trail: [], next: 0 });
}

export default function spitfire(s, dt, world) {
  const spec = MEAT.blacktop;
  if (s.age >= s.next) {
    s.next += 0.07;
    sendFlyer(world, s.by, 'lick', { x: s.x, y: s.y, z: s.z, life: spec.hot, hits: s.trail });
  }
  const stop = fly(s, dt, world);
  const hit = strikeWith(s, specOf('blacktop'), spec.radius, world);
  if (stop || s.hits.length || s.life <= 0) splash(s, hit, spec.wall, world);
}
