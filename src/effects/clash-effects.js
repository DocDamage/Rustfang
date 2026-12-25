// Fists locked: sparks pouring out from between two fighters, the signal, and the one who goes flying.
import { EFFECTS, SHAKE } from '../config/effects.js';

export function createClashEffects(world, kit, { rings, words, feel, backdrops }) {
  const { rng, sparks, dust, cloud, chunks } = kit;
  const both = ({ by, target }, shake, name) => {
    feel.own(by, shake, name);
    feel.own(target, shake, name);
  };

  world.events.on('clash', (e) => {
    const { x, y, z, by } = e;
    backdrops.clash(by, e.target, () => by.alive && by.tie.kind === 'clash' && by.tie.with === e.target);
    rings.ring(x, y, z, Math.sin(by.yaw), 0, Math.cos(by.yaw), 12, 0.4, EFFECTS.cool);
    sparks(40, x, y, z, 0, 0.4, 0, 22, EFFECTS.spark, 0.36);
    if (e.wheels) chunks(18, x, y - 1, z, EFFECTS.scrap, 12, y - 2.4);
    if (feel.near(x, z) > 0.2) words.say('SKRAANG!', x, y + 3, z, 0.32, rng.range(-0.12, 0.12));
    both(e, SHAKE.slam, 'clash');
    feel.at(x, z, SHAKE.light, null);
  });

  world.events.on('clashCue', (e) => {
    const { by, target } = e;
    const [x, y, z] = [(by.body.x + target.body.x) / 2, by.body.y + 2.4, (by.body.z + target.body.z) / 2];
    rings.star(x, y, z, 5, 0.3, EFFECTS.perfect);
    rings.ring(x, y, z, 0, 1, 0, 10, 0.3, EFFECTS.perfect);
    both(e, SHAKE.stick, 'cue');
  });

  world.events.on('clashEnd', (e) => {
    const { x, y, z, by } = e;
    if (by) backdrops.burst(x, y + 0.6, z, 15, by.def.signature);
    else rings.star(x, y, z, 7, 0.28, EFFECTS.star);
    rings.ring(x, y - 2, z, 0, 1, 0, 14, 0.45, EFFECTS.star);
    dust(16, x, y - 2.4, z, 16, 2);
    for (let i = 0; i < 8; i++) {
      const a = rng.range(0, Math.PI * 2);
      cloud(x + Math.sin(a) * 2, y - 1.6, z + Math.cos(a) * 2, 2.6, 0.7, Math.sin(a) * 14, Math.cos(a) * 14);
    }
    if (feel.near(x, z) > 0.2) words.say(by ? 'KRAKOOM!' : 'BOING!', x, y + 3, z, 0.34, rng.range(-0.15, 0.15));
    feel.at(x, z, SHAKE.slam, 'slam');
  });

  /** Metal grinding on metal for as long as it lasts, worse every moment. */
  return () => {
    for (const f of world.fighters) {
      const { tie } = f;
      if (tie.kind !== 'clash' || !tie.lead) continue;
      const other = tie.with.body;
      const [x, y, z] = [(f.body.x + other.x) / 2, f.body.y + 2.5, (f.body.z + other.z) / 2];
      const strain = Math.min(1, (world.time - tie.at) / 0.6);
      const [sx, sz] = [Math.cos(f.yaw), -Math.sin(f.yaw)];
      const side = rng.next() < 0.5 ? 1 : -1;
      sparks(1 + Math.round(strain * 3), x, y, z, sx * side, 0.7, sz * side, 13 + strain * 8, EFFECTS.spark, 0.26);
      if (rng.next() < 0.5) dust(1, x + rng.range(-2, 2), f.body.y, z + rng.range(-2, 2), 5, 1);
      both({ by: f, target: tie.with }, 0.1 + strain * 0.1, 'strain');
    }
  };
}
