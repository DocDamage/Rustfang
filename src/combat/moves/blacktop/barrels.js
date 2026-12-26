// Both forearms are exhaust pipes, and both are loaded.
import { COMBAT } from '../../../config/combat.js';
import { strikeSphere } from '../../hits.js';

const muzzle = (f, ahead) => ({ by: f, x: f.body.x + f.attack.dirX * ahead, y: f.body.y + 2.4,
  z: f.body.z + f.attack.dirZ * ahead, dirX: f.attack.dirX, dirZ: f.attack.dirZ });

export const doubleBarrel = { id: 'double_barrel', input: 'HHH', label: 'Double Barrel', kind: 'blast', startup: 0.2,
  active: 0.09, recovery: 0.5, chain: 0.56, damage: COMBAT.heavy + 4, reach: 2.5, radius: 2, knock: [56, 13],
  stop: 0.18, heavy: true, kick: 9, ownHits: true,
  onStrike(f, world) {
    const { attack: a, body: b } = f;
    strikeSphere(world, f, a.hits, this, b.x + a.dirX * this.reach, b.y + 2.2, b.z + a.dirZ * this.reach,
      this.radius);
    b.vx -= a.dirX * this.kick;
    b.vz -= a.dirZ * this.kick;
    world.events.emit('bothBarrels', muzzle(f, 2.2));
  } };

/** Chest first, engine running. They need a moment afterwards. */
export const engineBlock = { id: 'engine_block', input: 'HH', label: 'Engine Block', kind: 'knock', startup: 0.15,
  active: 0.09, recovery: 0.32, chain: 0.3, damage: COMBAT.heavy - 1, reach: 1.7, radius: 1.8, knock: [6, 1],
  stop: 0.15, heavy: true, dazed: 0.85, ownHits: true,
  onStrike(f, world) {
    const { attack: a, body: b } = f;
    if (!strikeSphere(world, f, a.hits, this, b.x + a.dirX * this.reach, b.y + 2.2, b.z + a.dirZ * this.reach,
      this.radius)) return;
    for (const t of a.hits) if (t.state === 'stagger') t.hurt.time = Math.max(t.hurt.time, this.dazed);
  } };

/** Held light: a shove of hot air, and a step back while they deal with it. Any shield keeps it out. */
export const hotExhaust = { id: 'hot_exhaust', input: 'K', label: 'Hot Exhaust', kind: '', startup: 0.13, active: 0.1,
  recovery: 0.24, chain: 0.28, damage: COMBAT.light - 1, reach: 3.1, radius: 2.4, knock: [30, 5], stop: 0.05,
  still: true, back: 17, ownHits: true,
  onStrike(f, world) {
    const { attack: a, body: b } = f;
    strikeSphere(world, f, a.hits, this, b.x + a.dirX * this.reach, b.y + 1.8, b.z + a.dirZ * this.reach, this.radius);
    b.vx = -a.dirX * this.back;
    b.vz = -a.dirZ * this.back;
    world.events.emit('hotAir', muzzle(f, 1.6));
  } };
