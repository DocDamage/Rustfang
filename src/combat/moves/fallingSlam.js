// AIR H, or car jump, FLIP, H: dive fist-first and crack the ground.
import { MOVES } from '../../config/moves.js';
import { strikeSphere } from '../hits.js';

export default {
  id: 'fallingSlam', input: 'aH', label: 'Falling Slam', kind: 'launch', ...MOVES.fallingSlam, endsOnLanding: true,
  onStart(f) {
    f.body.vy = 7;
    if (f.car.jumped) f.combo.name = 'Car Drop Slam';
  },
  onActive(f) {
    f.body.vy = -this.dive;
    const t = f.attack.target;
    const pull = t && t.canBeHit() ? 7 : 0;
    f.body.vx = f.body.vx * 0.9 + (pull ? (t.body.x - f.body.x) * pull * 0.1 : 0);
    f.body.vz = f.body.vz * 0.9 + (pull ? (t.body.z - f.body.z) * pull * 0.1 : 0);
  },
  onLand(f, world) {
    const power = f.car.jumped ? 1.2 : 1;
    f.car.jumped = false;
    strikeSphere(world, f, f.attack.hits, this, f.body.x, f.body.y + 1, f.body.z,
      this.radius * Math.sqrt(power), power);
    world.events.emit('slam', { x: f.body.x, y: f.body.y, z: f.body.z, power, by: f });
  },
};
