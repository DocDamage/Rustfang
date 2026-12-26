// H H, H H H, and L H with the last one held: overhead, underfoot, and all the way through the wall behind them.
import { COMBAT } from '../../../config/combat.js';
import { lerp } from '../../../core/maths.js';
import { scar } from '../../../city/scars.js';
import { strikeSphere } from '../../hits.js';
import { throughFloor } from '../../travel.js';

export const coffinCrusher = { id: 'coffin_crusher', input: 'HH', label: 'Coffin Crusher', kind: 'spike', startup: 0.3,
  active: 0.1, recovery: 0.38, chain: 0.42, damage: COMBAT.heavy + 3, reach: 2.5, radius: 2.7, knock: [6, -34],
  stop: 0.19, heavy: true };

export const earthquakeStomp = { id: 'earthquake_stomp', input: 'HHH', label: 'Earthquake Stomp', kind: 'launch',
  startup: 0.3, active: 0.1, recovery: 0.42, chain: 0.52, damage: COMBAT.heavy, reach: 0, radius: 6.4, high: 1.8,
  knock: [15, 16], stop: 0.15, heavy: true, still: true, ownHits: true, breaks: 24,
  onStrike(f, world) {
    const { x, y, z } = f.body;
    // It goes along the ground: whoever is not standing on it does not feel it.
    for (const t of world.targets) if (Math.abs(t.body.y - y) > this.high) f.attack.hits.push(t);
    strikeSphere(world, f, f.attack.hits, this, x, y + 0.6, z, this.radius);
    scar(world, x, y + 0.3, z, 3, 60, f);
    world.props.shake((px, pz) => Math.hypot(px - x, pz - z) < this.radius + 2, 2);
    world.events.emit('quake', { by: f, x, y, z, reach: this.radius });
    if (!f.body.grounded || y < 2.5) return;
    f.travel.floors = 1; // up on something: it gives, and he goes down with it
    throughFloor(f, this.breaks, f, world);
    f.travel.floors = 0;
  } };

export const bigFinish = { id: 'big_finish', input: 'LHCH', label: 'Big Finish', kind: 'knock', startup: 0.2,
  active: 0.13, recovery: 0.44, chain: 0.5, damage: COMBAT.heavy + 3, reach: 2.9, radius: 2.6, knock: [46, 11],
  stop: 0.22, heavy: true,
  onStart(f) {
    f.attack.power = lerp(1, 1.4, f.attack.charge);
  } };
