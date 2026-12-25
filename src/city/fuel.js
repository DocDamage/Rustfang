// The refinery's tanks. One that bursts goes up a moment later, burns the ground, and may well set off the next.
import { FUEL } from '../config/ruin.js';
import { deliver, gapTo } from '../combat/hits.js';
import { wound } from '../combat/victim.js';
import { lightFire } from '../weapons/napalm.js';
import { scar } from './scars.js';

const spec = { damage: 0, knock: [0, 0], stop: 0.1, shot: true, heavy: true, kind: 'blast' };

export function createFuel() {
  return { lit: [] };
}

function goUp({ x, y, z, by }, world) {
  const { reach, damage, knock, power, pools } = FUEL;
  world.events.emit('blast', { x, y: y + 2, z, size: reach, id: 'fuel', by });
  for (const t of world.targets) {
    if (!t.canBeHit()) continue;
    const gap = gapTo(t, x, y + 1, z);
    if (gap > reach) continue;
    const share = 1 - (gap / reach) * 0.6;
    const [dx, dz] = [t.body.x - x, t.body.z - z];
    const far = Math.hypot(dx, dz) || 1;
    if (!by || t === by) {
      if (!t.isDummy) wound(t, damage * share * 0.5, null, world);
      continue;
    }
    Object.assign(spec, { damage: damage * share, knock: [knock[0] * share, knock[1] * share] });
    deliver(world, by, t, spec, dx / far, dz / far);
  }
  for (let i = 0; i < pools; i++) {
    const turn = (i / pools) * Math.PI * 2 + world.rng.next();
    lightFire(world, x + Math.sin(turn) * reach * 0.5, y + 2, z + Math.cos(turn) * reach * 0.5, by);
  }
  scar(world, x, y + 3, z, reach * 0.8, power, by);
}

export function tickFuel(dt, world) {
  const { lit } = world.fuel;
  for (const tank of lit) {
    tank.wait -= dt;
    if (tank.wait <= 0) goUp(tank, world);
  }
  if (lit.some((tank) => tank.wait <= 0)) world.fuel.lit = lit.filter((tank) => tank.wait > 0);
}

/** Called once, when the world is made. */
export function watchFuel(world) {
  world.events.on('smashed', ({ box: b, by }) => {
    if (b.kind !== 'fuel') return;
    world.fuel.lit.push({ x: b.round.x, y: 0, z: b.round.z, by: by ?? null, wait: FUEL.wait });
    world.events.emit('fuelLit', { x: b.round.x, y: 2, z: b.round.z });
  });
}
