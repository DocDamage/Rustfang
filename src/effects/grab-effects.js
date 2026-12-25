// Picking things up, swinging them, throwing them and breaking them, and everything that comes off along the way.
import { EFFECTS, SHAKE } from '../config/effects.js';
import { HEAVY } from '../config/props.js';

const LOOKS = {
  bus: [0xb0904a, 0xa9c6cc, 0x2b2731, 0xd9cfae], dumpster: [0x6d7a5c, 0x4a4752, 0x6d5580], chunk: EFFECTS.rubble,
  bench: [0x9a7d57, 0x6f583f], crates: [0x9a7d57, 0x6f583f], planter: [0x8d877c, 0x5d6b45],
};

export function createGrabEffects(world, kit, { rings, words, feel }, viewOf) {
  const { rng, chunks, dust, cloud, sparks, jet } = kit;
  const colorsOf = (item) => LOOKS[item?.kind] ?? EFFECTS.scrap;

  const on = {
    grab({ by, item }) {
      const { x, y, z } = item;
      dust(item.spec.size * 4, x, y, z, 6, 1.1);
      chunks(item.spec.size * 3, x, y + 0.3, z, item.kind === 'chunk' ? EFFECTS.rubble : EFFECTS.scrap, 7, y);
      if (item.spec.size > 1) rings.ring(x, y + 0.2, z, 0, 1, 0, 2 + item.spec.size, 0.3, EFFECTS.star);
      if (item.spec.size >= HEAVY && feel.near(x, z) > 0.4) words.say('KRANG!', x, y + 5, z, 0.2, 0.14);
      feel.own(by, SHAKE.stick, 'stick');
    },
    grabbed({ by, target }) {
      const { x, y, z } = target.body;
      rings.star(x, y + 1.6, z, 3, 0.2, EFFECTS.star);
      dust(10, x, y - 1, z, 8, 1.2);
      if (feel.near(x, z) > 0.35) words.say('CLANG!', x, y + 4, z, 0.22, rng.range(-0.2, 0.2));
      for (const f of [by, target]) feel.own(f, SHAKE.heavy, 'heavy');
    },
    propSwing({ by, x, y, z, large, item, foe }) {
      const view = viewOf(by);
      if (!view) return;
      dust(large ? 10 : 4, x, y, z, large ? 11 : 7, large ? 1.7 : 1);
      if (item) chunks(large ? 12 : 5, x, y + 1.6, z, colorsOf(item), large ? 10 : 7, y);
      if (foe) sparks(16, x, y + 1.6, z, Math.sin(by.yaw), 0.4, Math.cos(by.yaw), 15, EFFECTS.spark, 0.28);
      if (large) {
        rings.ring(x, y + 0.2, z, 0, 1, 0, 8, 0.3, EFFECTS.star);
        feel.at(x, z, SHAKE.slam, 'slam');
      } else feel.own(by, SHAKE.light, 'light');
    },
    propThrow({ by, item, foe }) {
      const { x, y, z } = by.body;
      rings.ring(x + Math.sin(by.yaw) * 2, y + 3, z + Math.cos(by.yaw) * 2, Math.sin(by.yaw), 0, Math.cos(by.yaw), 5,
        0.26, EFFECTS.cool);
      const heavy = foe || item.spec.size >= HEAVY;
      if (heavy && feel.near(x, z) > 0.4) words.say('WHOOSH!', x, y + 5, z, 0.2, rng.range(-0.15, 0.15));
      feel.own(by, heavy ? SHAKE.heavy : SHAKE.light, 'heavy');
    },
    propBreak({ item, x, y, z, large }) {
      const colors = colorsOf(item);
      chunks(large ? 34 : 13, x, y + 0.8, z, colors, large ? 14 : 9, Math.max(0, y - 3));
      sparks(large ? 26 : 10, x, y + 1, z, 0, 0.7, 0, large ? 20 : 13, EFFECTS.spark, 0.3);
      dust(large ? 12 : 5, x, y, z, large ? 12 : 6, large ? 2 : 1.1);
      if (!large) return;
      for (let i = 0; i < 7; i++) {
        const a = rng.range(0, Math.PI * 2);
        cloud(x + Math.sin(a) * 2, y + 0.8, z + Math.cos(a) * 2, 3, 0.8, Math.sin(a) * 10, Math.cos(a) * 10);
      }
      rings.star(x, y + 1.6, z, 6, 0.22, EFFECTS.star);
      if (feel.near(x, z) > 0.25) words.say('KRUNCH!', x, y + 4, z, 0.3, rng.range(-0.2, 0.2));
      feel.at(x, z, SHAKE.slam, 'slam');
    },
    struggle({ target, by }) {
      const { x, y, z } = target.body;
      sparks(9, x, y + 0.8, z, 0, 0.4, 0, 11, EFFECTS.spark, 0.24);
      for (const f of [target, by]) feel.own(f, SHAKE.light, 'stick');
    },
    burstFree({ by, from }) {
      const { x, y, z } = by.body;
      rings.star(x, y + 1.8, z, 5, 0.24, EFFECTS.perfect);
      rings.ring(x, y + 1.8, z, Math.sin(by.yaw), 0, Math.cos(by.yaw), 8, 0.34, EFFECTS.cool);
      dust(12, x, y, z, 12, 1.4);
      if (feel.near(x, z) > 0.3) words.say('BOING!', x, y + 4, z, 0.24, 0.16);
      for (const f of [by, from]) feel.own(f, SHAKE.heavy, 'heavy');
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  /** Whatever is in the air to hurt somebody leaves a trail, so it can be seen coming. */
  return () => {
    for (const item of world.props.awake) {
      if (item.state !== 'thrown') continue;
      const { x, y, z, vx, vy, vz, spec } = item;
      const wide = spec.bulk * 0.6;
      jet(x + rng.range(-wide, wide), y + 1 + rng.range(-wide, wide) * 0.5, z + rng.range(-wide, wide), vx * 0.1,
        vy * 0.1, vz * 0.1, 0.7 + spec.bulk * 0.5, EFFECTS.dust, 0.4);
    }
  };
}
