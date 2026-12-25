// On a wall, H: off the bricks and at somebody, heel first. With nobody to aim at he goes straight out and down.
import { COMBAT } from '../../../config/combat.js';
import { leaveWall } from '../../../robots/climb.js';

const OUT = 24;

export default { id: 'skidrift_kick', input: 'wH', label: 'Skidrift Kick', kind: 'knock', startup: 0.3, active: 0.2,
  recovery: 0.3, chain: 0.4, damage: COMBAT.heavy + 3, reach: 1.7, radius: 2.4, knock: [36, 11], stop: 0.16,
  heavy: true, range: 18, contact: 2,
  onStart(f, world) {
    const { attack: a, body: b, climb: c } = f;
    const { nx, nz } = c;
    leaveWall(f, world.time);
    if (!a.target || a.dirX * nx + a.dirZ * nz < -0.2) { // not through the wall he is hanging on
      Object.assign(a, { target: null, dirX: nx, dirZ: nz });
      Object.assign(b, { vx: nx * OUT, vz: nz * OUT, vy: 5 });
    }
    b.grounded = false;
    world.events.emit('skidOffWall', { by: f, x: b.x - nx * b.radius, y: b.y + 1, z: b.z - nz * b.radius, nx, nz });
  } };
