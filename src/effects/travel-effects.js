// Fighters going through walls, floors and each other's afternoons: glass, brick, dust and speed.
import { EFFECTS, SHAKE } from '../config/effects.js';

export function createTravelEffects(world, kit, { rings, words, feel }) {
  const { rng, chunks, dust, cloud, sparks, jet } = kit;

  /** Brick and glass blown one way out of a wall. */
  function blowOut(x, y, z, dx, dz, bays) {
    const wide = bays * 1.6;
    for (let i = 0; i < 4 + bays * 2; i++) {
      const side = rng.range(-wide, wide);
      const [px, pz] = [x + dz * side, z + dx * side];
      chunks(5, px, rng.range(y - 1.8, y + 2.6), pz, EFFECTS.rubble, 9, y - 2.2);
      chunks(3, px, rng.range(y - 1, y + 3), pz, EFFECTS.glass, 11, y - 2.2);
      cloud(px + dx * 1.5, y + rng.range(-1, 1.5), pz + dz * 1.5, 3, 0.8, dx * 12, dz * 12);
    }
  }

  const on = {
    breach({ x, y, z, nx, nz, leaving, bays, inner }) {
      if (inner) return;
      const way = leaving ? 1 : -1;
      blowOut(x, y, z, nx * way, nz * way, bays.length);
      rings.ring(x, y, z, nx, 0, nz, 7, 0.32, EFFECTS.star);
      if (feel.near(x, z) > 0.35) words.say('KRUNCH!', x, y + 3, z, 0.27, rng.range(-0.2, 0.2));
      feel.at(x, z, SHAKE.slam, 'slam');
    },
    wallBreak: ({ target }) => feel.own(target, SHAKE.hurt, 'hurt'),
    punch({ x, y, z }) {
      rings.ring(x, y + 0.2, z, 0, 1, 0, 7, 0.3, EFFECTS.star);
      chunks(22, x, y, z, EFFECTS.rubble, 10, y - 6);
      for (let i = 0; i < 6; i++) {
        const a = rng.range(0, Math.PI * 2);
        cloud(x + Math.sin(a) * 1.5, y + 0.4, z + Math.cos(a) * 1.5, 2.6, 0.7, Math.sin(a) * 9, Math.cos(a) * 9);
      }
      if (feel.near(x, z) > 0.35) words.say('BOOM!', x, y + 3, z, 0.25, rng.range(-0.2, 0.2));
      feel.at(x, z, SHAKE.slam, 'slam');
    },
    breakOut(f) {
      feel.own(f, SHAKE.heavy, 'crash');
    },
    chase({ by, wheels }) {
      const { x, y, z } = by.body;
      rings.ring(x, y + 1.6, z, Math.sin(by.yaw), 0, Math.cos(by.yaw), 6, 0.3, EFFECTS.cool);
      dust(8, x, y, z, 9, 1.3);
      if (feel.near(x, z) > 0.5) words.say(wheels ? 'VROOM!' : 'WHOOSH!', x, y + 4, z, 0.17, rng.range(-0.15, 0.15));
      feel.own(by, SHAKE.stick, 'dash');
    },
    caught({ by }) {
      feel.own(by, SHAKE.light, 'stick');
    },
    plunge({ by, target }) {
      const { x, y, z } = target.body;
      sparks(22, x, y + 2, z, 0, 0.6, 0, 15, EFFECTS.spark, 0.3);
      chunks(10, x, y + 1, z, EFFECTS.rubble, 8, 0);
      if (feel.near(x, z) > 0.3) words.say('WHOOSH!', x, y + 4, z, 0.2, -0.12);
      for (const f of [by, target]) feel.own(f, SHAKE.stick, 'stick');
    },
    plungeEnd({ by }) {
      const { x, y, z } = by.body;
      sparks(14, x, y + 2, z, 0, 0.3, 0, 14, EFFECTS.spark, 0.28);
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  /** Dust trails off anybody who has just been knocked through something. */
  return () => {
    for (const t of world.targets) {
      if (t.state !== 'air' || world.time > t.travel.floatUntil + 0.25) continue;
      const { x, y, z, vx, vz } = t.body;
      if (rng.next() < 0.6) jet(x, y + 1.8, z, vx * 0.15, 1, vz * 0.15, 1.5, EFFECTS.dust, 0.6);
    }
  };
}
