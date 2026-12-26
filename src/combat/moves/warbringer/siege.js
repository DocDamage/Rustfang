import { COMBAT } from '../../../config/combat.js';
import { scar } from '../../../city/scars.js';
import { strikeSphere } from '../../hits.js';

function detonate(f, world) {
  const { body: b, attack: a } = f;
  const x = b.x + a.dirX * this.reach;
  const z = b.z + a.dirZ * this.reach;
  const y = b.y + this.height;
  strikeSphere(world, f, a.hits, this, x, y, z, this.radius, a.power);
  if (!a.move) return;
  scar(world, x, y, z, this.radius, this.wall, f);
  world.events.emit('siegeFire', { by: f, x, y, z, yaw: f.yaw });
}

export const artilleryFist = { id: 'artillery_fist', input: 'HH', label: 'Artillery Fist', kind: 'blast',
  startup: 0.23, active: 0.12, recovery: 0.42, chain: 0.52, damage: COMBAT.heavy + 3, reach: 2.8, radius: 2.6,
  knock: [45, 14], stop: 0.16, heavy: true, height: 2, wall: 25, ownHits: true, onStrike: detonate,
  holdInto: 'bunker_buster' };

export const bunkerBuster = { id: 'bunker_buster', input: 'HCH', label: 'Bunker Buster', kind: 'spike',
  startup: 0.25, active: 0.12, recovery: 0.48, chain: 0.58, damage: COMBAT.heavy + 5, reach: 2.3, radius: 3.8,
  knock: [12, -37], stop: 0.21, heavy: true, height: 0.6, wall: 95, ownHits: true, onStrike: detonate,
  onStart(f) { f.attack.power = 1 + f.attack.charge * 0.3; } };

export const tankTread = { id: 'tank_tread', input: 'DH', label: 'Tank Tread', kind: 'knock',
  startup: 0.12, active: 0.32, recovery: 0.38, chain: 0.57, damage: COMBAT.heavy, reach: 2.2, radius: 2.3,
  knock: [32, 7], stop: 0.12, braces: 0.7, heavy: true, speed: 21, tracks: true,
  onActive(f) {
    f.body.vx = f.attack.dirX * this.speed;
    f.body.vz = f.attack.dirZ * this.speed;
  } };

export const ironWall = { id: 'iron_wall', input: 'K', label: 'Iron Wall', kind: 'brace',
  startup: 0.05, active: 0.57, recovery: 0.26, chain: 0.65, damage: 0, reach: 0, radius: 0, knock: [0, 0],
  stop: 0, still: true, ownHits: true, braces: 0.35, soak: 0.25, perfect: 0.18, window: 0.65,
  onStrike(f, world) { world.events.emit('dugIn', { by: f, x: f.body.x, y: f.body.y, z: f.body.z, reach: 2 }); },
  onBraced(f, hit, world) {
    if (!hit.from || f.attack.time > this.startup + this.perfect) return;
    hit.from.openUntil = world.time + this.window;
    f.attack.time = this.chain;
    f.attack.string = 'H';
  } };
