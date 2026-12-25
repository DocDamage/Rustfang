// L L, dash, L: he leaves a picture of himself behind. It is a very good picture. It cannot do anything.
import { COMBAT } from '../../../config/combat.js';

export default { id: 'afterimage', input: 'LLDL', label: 'Afterimage', kind: 'knock', startup: 0.15, active: 0.1,
  recovery: 0.26, chain: 0.3, damage: COMBAT.light + 4, reach: 2.4, radius: 2.3, knock: [20, 8], stop: 0.09,
  heavy: true,
  onStart(f, world) {
    const { x, y, z } = f.body;
    world.events.emit('skidImage', { by: f, x, y, z, yaw: f.yaw });
  } };
