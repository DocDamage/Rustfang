// Burning instead of dying, being saved from it, and being finished off.
import { Vector3 } from 'three';
import { EFFECTS, SHAKE } from '../config/effects.js';
import { executionOf, GASP } from '../config/finish.js';

const spot = new Vector3();
const BEAT = 0.42; // seconds between thumps of the pad while burning

export function createFinishEffects(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust, flame, cloud, jet } = kit;
  const tilt = () => rng.range(-0.2, 0.2);
  let beat = 0;

  const on = {
    gasp(f) {
      const { x, y, z } = f.body;
      rings.star(x, y + 2, z, 7, 0.26, EFFECTS.danger, 0);
      rings.ring(x, y + 0.6, z, 0, 1, 0, 9, 0.4, EFFECTS.flame);
      chunks(14, x, y + 2, z, EFFECTS.scrap, 13, y);
      gore.spill(10, x, y + 2, z, 10, y);
      for (let i = 0; i < 26; i++) {
        const a = rng.range(0, Math.PI * 2);
        flame(x + Math.sin(a), y + rng.range(0.4, 3), z + Math.cos(a), 1.8, 0.7, Math.sin(a) * 8, Math.cos(a) * 8);
      }
      if (feel.near(x, z) > 0.2) words.say('KRANG!', x, y + 5, z, 0.28, tilt());
      viewOf(f)?.flash(1);
      feel.own(f, 1, 'slam');
    },
    saved(f) {
      const { x, y, z } = f.body;
      rings.star(x, y + 2, z, 7, 0.28, EFFECTS.perfect, 0);
      rings.ring(x, y + 1.4, z, 0, 1, 0, 11, 0.42, EFFECTS.perfect);
      sparks(26, x, y + 2, z, 0, 0.8, 0, 15, EFFECTS.perfect, 0.3);
      viewOf(f)?.flash(1);
      feel.own(f, SHAKE.stick, 'perfect');
    },
    gaspBlast({ x, y, z, size }) {
      rings.ring(x, y + 0.5, z, 0, 1, 0, size * 2.2, 0.5, EFFECTS.danger);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        cloud(x + Math.sin(a) * 2, y + 1, z + Math.cos(a) * 2, 3, 0.9, Math.sin(a) * 15, Math.cos(a) * 15,
          i % 2 ? EFFECTS.soot : EFFECTS.smoke);
      }
    },
    finish({ by, target }) {
      const { x, y, z } = target.body;
      rings.ring(x, y + 2, z, Math.sin(by.yaw), 0, Math.cos(by.yaw), 9, 0.36, EFFECTS.danger);
      dust(10, x, y, z, 9, 1.3);
      for (const f of [by, target]) feel.own(f, SHAKE.heavy, 'clash');
    },
    finishBlow({ by, target, step, last }) {
      const [sin, cos] = [Math.sin(by.yaw), Math.cos(by.yaw)];
      const side = step % 2 ? 0.3 : -0.3;
      const x = target.body.x - sin * 0.6 + cos * side;
      const z = target.body.z - cos * 0.6 - sin * side;
      const y = target.body.y + (target.form === 'car' ? 1 : 2.9);
      if (!last) {
        rings.star(x, y, z, 3.4, 0.14, EFFECTS.star, rng.range(0, 6));
        sparks(14, x, y, z, sin, 0.4, cos, 14, EFFECTS.spark, 0.3);
        gore.burst(x, y, z, sin, cos, 0.7, target.body.y);
        chunks(4, x, y, z, EFFECTS.scrap, 9, target.body.y);
        if (feel.near(x, z) > 0.25) words.say(rng.pick(['WHAM!', 'KAPOW!', 'CLANG!']), x, y + 2, z, 0.2, tilt());
        for (const f of [by, target]) feel.own(f, SHAKE.heavy, 'heavy');
        return;
      }
      if (executionOf(by).way !== 'apart') return; // the others have their own ways of ending it
      // Out of the back: a jet of goo and parts chasing the engine.
      for (let i = 1; i < 4; i++) gore.spill(12, x + sin, y - 0.4, z + cos, 9 * i, target.body.y, { dx: sin, dz: cos });
      gore.spill(8, x + sin, y - 0.4, z + cos, 20, target.body.y, { oil: true, dx: sin, dz: cos });
      gore.burst(x + sin, y - 0.4, z + cos, sin, cos, 2, target.body.y);
      for (let i = 1; i < 4; i++) {
        const out = i * 2.2;
        rings.ring(x + sin * out, y - 0.4, z + cos * out, sin, 0, cos, 4 + i * 2, 0.28 + i * 0.07, EFFECTS.danger);
      }
      rings.star(x, y, z, 7, 0.3, EFFECTS.star, 0);
      sparks(44, x, y, z, sin, 0.4, cos, 26, EFFECTS.spark, 0.4);
      if (feel.near(x, z) > 0.12) words.say('KRAKOOM!', x, y + 3.4, z, 0.44, 0.1);
      feel.at(x, z, 1, 'tower');
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  function burn(f) {
    const view = viewOf(f);
    if (!view) return;
    const late = 1 - (f.gasp.until - world.time) / GASP.time; // fiercer all the time
    // The outline itself is on fire (see the page shader), so only a few loose licks and smoke are needed on top.
    if (rng.next() < 0.35 + late * 0.4) {
      view.spot(rng.range(-1.2, 1.2), rng.range(0.6, f.flip.p > 0.5 ? 4.2 : 1.9), rng.range(-1.2, 1.2), spot);
      flame(spot.x, spot.y, spot.z, 0.7 + late * 0.5, 0.42, f.body.vx * 0.3, f.body.vz * 0.3);
    }
    if (rng.next() < 0.2) jet(spot.x, spot.y + 1, spot.z, 0, 7, 0, 1.4, EFFECTS.soot, 0.9, -4);
  }

  return (dt) => {
    for (const f of world.fighters) if (f.alive && f.gasp.on) burn(f);
    beat -= dt;
    if (!world.hero?.gasp.on || beat > 0) return;
    beat = BEAT;
    feel.own(world.hero, SHAKE.light, 'land');
  };
}
