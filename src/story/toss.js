// A shattered cabin is still a platform until a robot hurls it. The current light is never removed.
import { ACT } from '../core/input/actions.js';

export function tossCabin(world, e, cmd, dt) {
  const { state: s, boss } = e;
  const hero = world.hero;
  if (s.toss) {
    const flight = s.toss;
    const t = Math.min(1, flight.progress + dt / 0.72);
    const target = boss.body;
    flight.progress = t;
    flight.x = flight.fromX * (1 - t) + t * target.x;
    flight.z = flight.fromZ * (1 - t) + t * target.z;
    flight.y = flight.fromY * (1 - t) + t * (target.y + 2) + Math.sin(t * Math.PI) * 8;
    if (t >= 1) {
      s.toss = null;
      world.events.emit('slam', { x: target.x, y: target.y, z: target.z, power: 0.78, by: hero });
      boss.suffer(42, hero);
    }
    return;
  }
  if (!cmd || !s.broken || hero.form !== 'robot' || hero.state !== 'ok' || hero.hold.target) return;
  const h = hero.body;
  for (let i = 0; i < 2 * s.broken; i += 2) {
    if (s.spent.has(i)) continue;
    const p = s.posts[i];
    if (Math.abs(h.y - p.maxY) > 3 || Math.hypot(h.x - p.cx, h.z - p.cz) > 5.4) continue;
    if (!s.warning) e.hint = 'Grab to throw the broken cabin';
    if (!(cmd.pressed & ACT.grab)) return;
    cmd.pressed &= ~ACT.grab;
    s.spent.add(i);
    s.toss = { i, x: p.cx, z: p.cz, y: p.maxY, fromX: p.cx, fromZ: p.cz, fromY: p.maxY, progress: 0 };
    p.minY = -105;
    p.maxY = -100;
    if (h.grounded) Object.assign(h, { grounded: false, vy: 12 });
    return;
  }
}
