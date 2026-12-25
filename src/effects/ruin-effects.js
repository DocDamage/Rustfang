// Buildings giving way: glass, brick, dust, and the long groan of the tower.
import { EFFECTS, SHAKE } from '../config/effects.js';
import { TOWER } from '../config/ruin.js';
import { tipped } from '../city/tower-plan.js';

const EVERY = 0.05;
const spot = { x: 0, y: 0, z: 0 };

export function createRuinEffects(world, kit, { rings, words, feel }) {
  const { rng, chunks, dust, cloud, jet, sparks } = kit;
  const waits = new WeakMap(); // seconds until each tower sheds something again

  /** Somewhere on the outside of a box between two heights. */
  function onWall(b, low, high) {
    const along = rng.next();
    const y = rng.range(low, high);
    if (rng.next() < 0.5) return [b.x0 + (b.x1 - b.x0) * along, y, rng.next() < 0.5 ? b.z0 - 0.4 : b.z1 + 0.4];
    return [rng.next() < 0.5 ? b.x0 - 0.4 : b.x1 + 0.4, y, b.z0 + (b.z1 - b.z0) * along];
  }

  const on = {
    scar(s) {
      if (s.power < 3 || feel.near(s.x, s.z) <= 0.05) return;
      const big = Math.min(1, s.power / 30);
      chunks(4 + big * 12, s.x, s.y, s.z, EFFECTS.rubble, 6 + big * 7, 0);
      chunks(3 + big * 8, s.x, s.y, s.z, EFFECTS.glass, 7, 0);
      dust(3 + big * 5, s.x, s.y, s.z, 5, 1.2 + big);
    },
    smashed({ box: b, vx, vz }) {
      const [x, z] = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2];
      for (let i = 0; i < 12; i++) {
        cloud(rng.range(b.x0, b.x1), rng.range(0.5, b.y1), rng.range(b.z0, b.z1), 5.5, 1.5, vx * 0.25, vz * 0.25);
      }
      for (let i = 0; i < 6; i++) {
        chunks(9, rng.range(b.x0, b.x1), rng.range(1, b.y1), rng.range(b.z0, b.z1), EFFECTS.rubble, 14, 0);
        chunks(4, rng.range(b.x0, b.x1), rng.range(1, b.y1), rng.range(b.z0, b.z1), EFFECTS.glass, 12, 0);
      }
      if (feel.near(x, z) > 0.4) words.say('KRUNCH!', x, 6, z, 0.34, rng.range(-0.15, 0.15));
      feel.at(x, z, SHAKE.slam, 'slam');
    },
    fell({ shape: s }) {
      for (let i = 0; i < 8; i++) {
        cloud(rng.range(s.minX, s.maxX), rng.range(1, s.maxY), rng.range(s.minZ, s.maxZ), 4, 1.3);
      }
      chunks(16, s.cx, s.maxY, s.cz, EFFECTS.rubble, 9, 0);
    },
    towerHurt({ box: b, stage }) {
      for (let i = 0; i < 6 + stage * 5; i++) {
        const [x, y, z] = onWall(b, 4, b.y1);
        cloud(x, y, z, 3, 1.6);
        chunks(4, x, y, z, EFFECTS.rubble, 5, 0);
      }
      feel.at((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, SHAKE.heavy, 'heavy');
    },
    towerGroans({ box: b }) {
      const [x, z] = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2];
      words.say('KRUNCH!', x, 22, z, 0.3, -0.1);
      feel.at(x, z, SHAKE.tower, 'tower');
    },
    towerBreaks({ plan }) {
      const { frame, stop } = plan;
      for (let up = 4; up < 52; up += 5) {
        tipped(frame, 0, up, rng.range(-frame.wide, frame.wide), stop, spot);
        for (let i = 0; i < 3; i++) cloud(spot.x + rng.range(-6, 6), spot.y, spot.z + rng.range(-6, 6), 8, 2.4);
        chunks(8, spot.x, spot.y, spot.z, EFFECTS.rubble, 15, 0);
      }
      words.say('BOOM!', spot.x, spot.y + 4, spot.z, 0.34, 0.1);
      feel.at(spot.x, spot.z, 1, 'tower');
    },
    pieceLands({ piece, tower }) {
      const { frame } = tower.plan;
      const [x, z] = [frame.x + frame.dx * piece.s, frame.z + frame.dz * piece.s];
      for (let i = 0; i < 9; i++) {
        const a = rng.range(0, Math.PI * 2);
        cloud(x + Math.sin(a) * 6, piece.y + 1.5, z + Math.cos(a) * 6, 8, 2.6, Math.sin(a) * 13, Math.cos(a) * 13);
      }
      rings.ring(x, piece.y + 0.6, z, 0, 1, 0, 20, 0.7, EFFECTS.dust);
      chunks(20, x, piece.y + 2, z, EFFECTS.rubble, 17, piece.y);
      feel.at(x, z, SHAKE.tower, 'tower');
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  /** Dust and bits that keep coming off the tower once it is badly hurt. */
  function shed(tower, dt) {
    if (tower.phase === 'down' || (tower.phase === 'stand' && !tower.stage)) return;
    const wait = (waits.get(tower) ?? 0) - dt;
    waits.set(tower, wait > 0 ? wait : tower.phase === 'stand' ? 0.42 / tower.stage : EVERY);
    if (wait > 0) return;
    const { box: b, phase } = tower;
    if (phase === 'fall' || phase === 'break') {
      const { frame } = tower.plan;
      tipped(frame, -rng.next() * frame.deep * 2, rng.range(0, 50), rng.range(-frame.wide, frame.wide), tower.angle,
        spot);
      cloud(spot.x, Math.max(1, spot.y), spot.z, 6, 1.8);
      chunks(3, spot.x, spot.y, spot.z, EFFECTS.rubble, 6, 0);
      return;
    }
    const [x, y, z] = onWall(b, phase === 'groan' ? TOWER.stump - 2 : 6, phase === 'groan' ? 16 : b.y1 - 2);
    jet(x, y, z, 0, -4, 0, 1.7, EFFECTS.dust, 1.1, 9);
    if (rng.next() < 0.4) chunks(2, x, y, z, EFFECTS.rubble, 3, 0);
    if (phase !== 'groan') return;
    cloud(x, y, z, 3.4, 1.4);
    if (rng.next() < 0.5) sparks(6, x, y, z, 0, 0.4, 0, 9, EFFECTS.spark, 0.24);
    feel.at(x, z, 0.07, 'hold');
  }
  return (dt) => { for (const tower of world.ruin?.towers ?? []) shed(tower, dt); };
}
