// Keeps fighters and standing dummies from occupying the same spot.
import { BOT, CAR } from '../core/fighter.js';

const GAP = 1.75;
const CARS = 2.9; // cars are longer than they are wide, so two of them keep further apart

export function separate(world) {
  for (const f of world.fighters) {
    if (f.parked || !f.alive || f.climb.active || f.dash.time > 0 || (f.form !== BOT && !world.bout)) continue;
    for (const t of world.targets) {
      if (t === f || !t.canBeHit() || t.state === 'air') continue;
      const dy = t.body.y - f.body.y;
      if (dy > 3.4 || dy < -3.4) continue;
      const dx = f.body.x - t.body.x;
      const dz = f.body.z - t.body.z;
      const gap = Math.hypot(dx, dz);
      const room = f.form === CAR && t.form === CAR ? CARS : GAP;
      if (gap >= room || gap < 1e-4) continue;
      const push = (room - gap) / gap;
      f.body.x += dx * push * 0.6;
      f.body.z += dz * push * 0.6;
    }
  }
}
