// Guttermaw: everything leans toward him, then everything comes back.
import { EFFECTS, SHAKE } from '../../config/effects.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { listen } from './listen.js';

const LIME = 0xa8e61d;
const DIRT = [0x3f4a26, 0x5a4a34, 0x2a282d];
const DIGEST = 1.5; // seconds between the last bite and the burp

export default function guttermaw(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust, jet, cloud } = kit;
  const isHim = (f) => f?.def?.id === 'guttermaw';
  const tilt = () => rng.range(-0.18, 0.18);
  const loud = (x, z, least = 0.3) => feel.near(x, z) > least;
  const meals = [];
  let beat = 0;

  const front = (f, far) => [f.body.x + Math.sin(f.yaw) * far, f.body.y + 1.7, f.body.z + Math.cos(f.yaw) * far];

  function chew(f, power) {
    const [x, y, z] = front(f, 1.7);
    gore.spill(5 * power, x, y, z, 9, f.body.y);
    chunks(6 * power, x, y, z, EFFECTS.scrap, 10, f.body.y);
  }

  /** Air and grit on its way in. */
  function draw(f, reach, count) {
    const [mx, my, mz] = front(f, 1.6);
    for (let i = 0; i < count; i++) {
      const a = f.yaw + rng.range(-0.75, 0.75);
      const far = rng.range(0.4, 1) * reach;
      const [x, y, z] = [f.body.x + Math.sin(a) * far, f.body.y + rng.range(0.2, 3.6), f.body.z + Math.cos(a) * far];
      const time = 0.3;
      jet(x, y, z, (mx - x) / time, (my - y) / time, (mz - z) / time, rng.range(0.5, 1.2),
        i % 3 ? EFFECTS.dust : LIME, time);
    }
    if (rng.next() < 0.3) chunks(1, mx, my, mz, DIRT, 5, f.body.y);
  }

  listen(world, {
    hit({ attacker: a, heavy, shot, x, y, z, dirX, dirZ }) {
      if (!isHim(a) || shot) return;
      sparks(heavy ? 10 : 4, x, y, z, dirX, 0.4, dirZ, 11, LIME, 0.24);
      chunks(heavy ? 7 : 3, x, y, z, DIRT, 9, a.body.y);
    },
    swallowed({ by: f, x, y, z }) {
      sparks(9, x, y, z, 0, 0.5, 0, 9, LIME, 0.26);
      rings.star(x, y, z, 2.6, 0.12, EFFECTS.star, rng.range(0, 6));
      if (f === world.hero) words.say('FWIP!', f.body.x, f.body.y + 4.6, f.body.z, 0.18, tilt());
    },
    spat({ by: f, x, y, z }) {
      const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
      jet(x, y, z, sin * 14, 1, cos * 14, 1.5, 0xc9d79a, 0.3);
      sparks(5, x, y, z, sin, 0.2, cos, 16, LIME, 0.24);
      feel.own(f, SHAKE.light, 'dash');
    },
    jawsShut({ by: f, count }) {
      const [x, y, z] = front(f, 2);
      rings.star(x, y, z, 5, 0.18, EFFECTS.star, rng.range(0, 6));
      if (count) chew(f, 2);
      if (loud(x, z)) words.say(count ? 'KRUNCH!' : 'CLANG!', x, y + 3.6, z, count ? 0.34 : 0.22, tilt());
      feel.own(f, SHAKE.slam, 'slam');
    },
    inhale: ({ by }) => draw(by, 7, 14),
    swept({ by: f, target: t }) {
      const { x, y, z } = t.body;
      rings.star(x, y + 1.8, z, 6, 0.18, EFFECTS.star, rng.range(0, 6));
      chunks(14, x, y + 1.4, z, [t.def?.signature ?? EFFECTS.cool, ...EFFECTS.scrap, ...DIRT], 17, y);
      gore.burst(x, y + 1.6, z, Math.sin(f.yaw), Math.cos(f.yaw), 1.1, y);
      if (loud(x, z, 0.15)) words.say('WHAM!', x, y + 5, z, 0.32, tilt());
      feel.own(f, SHAKE.heavy, 'heavy');
      if (!t.isDummy) feel.own(t, SHAKE.slam, 'slam');
    },
    gulped({ by: f, target: t }) {
      const [x, y, z] = front(f, 1.6);
      viewOf(t)?.flash(0.8);
      chew(f, 1.6);
      if (loud(x, z, 0.12)) words.say('KRUNCH!', x, y + 4.4, z, 0.38, tilt());
      feel.own(t, SHAKE.slam, 'slam');
    },
    spatOut({ by: f }) {
      const [x, y, z] = front(f, 3);
      rings.ring(x, y, z, Math.sin(f.yaw), 0, Math.cos(f.yaw), 9, 0.3, LIME);
      dust(18, x, f.body.y, z, 14, 2);
      gore.spill(8, x, y, z, 14, f.body.y, { oil: true });
      if (loud(x, z, 0.12)) words.say('KAPOW!', x, y + 4.6, z, 0.46, tilt());
      feel.at(x, z, 0.9, 'slam');
    },
    blast({ id, x, y, z }) {
      if (id === 'salvo') chunks(6, x, y, z, DIRT, 11, 0);
      else if (id === 'trash') {
        chunks(40, x, y, z, [...DIRT, ...EFFECTS.scrap, LIME], 22, 0);
        for (let i = 0; i < 9; i++) cloud(x, y, z, 2.4, 0.9, rng.range(-7, 7), rng.range(-7, 7), 0x8a9a5a);
        if (loud(x, z, 0.1)) words.say('KRAKOOM!', x, y + 5, z, 0.5, tilt());
      }
    },
    finishBlow({ by: f, step, last }) {
      if (!isHim(f)) return;
      if (step === 0) draw(f, 6, 16);
      else chew(f, last ? 3 : 1.4);
      if (!last) return;
      const [x, y, z] = front(f, 2);
      rings.star(x, y, z, 7, 0.22, EFFECTS.star, 0);
      if (loud(x, z, 0.12)) words.say('KRUNCH!', x, y + 4.4, z, 0.4, 0);
      feel.at(x, z, 0.6, 'slam');
    },
    /** Whatever is left of anybody he beats near enough to reach goes the same way. */
    killed({ target: t, by }) {
      if (!isHim(by) || by === t || t.isDummy || !by.alive) return;
      const near = Math.hypot(t.body.x - by.body.x, t.body.z - by.body.z) < 16;
      if (near) meals.push({ by, id: t.def.id, at: world.time + DIGEST, x: t.body.x, y: t.body.y + 1.4, z: t.body.z });
    },
  });

  function digest() {
    for (let i = meals.length - 1; i >= 0; i--) {
      const { by: f, id, at, x, y, z } = meals[i];
      if (!f.alive) meals.splice(i, 1);
      else if (world.time < at) {
        const [mx, my, mz] = front(f, 1.4);
        if (at - world.time > 0.4) for (let n = 0; n < 2; n++) {
          jet(x + rng.range(-2, 2), y, z + rng.range(-2, 2), (mx - x) * 3, (my - y) * 3 + 1, (mz - z) * 3,
            rng.range(0.5, 1), n ? 0x8c1420 : EFFECTS.soot, 0.33);
        }
      } else {
        meals.splice(i, 1);
        const [mx, my, mz] = front(f, 1.8);
        world.events.emit('burped', { by: f, id, x: mx, y: my, z: mz, yaw: f.yaw });
        for (let n = 0; n < 5; n++) jet(mx, my, mz, Math.sin(f.yaw) * 5, 1 + n * 0.5, Math.cos(f.yaw) * 5, 1.5,
          0x8a9a5a, 0.7);
        if (loud(mx, mz)) words.say('BOING!', mx, my + 3.6, mz, 0.24, tilt());
      }
    }
  }

  return (dt) => {
    beat -= dt;
    if (beat > 0 || dt <= 0) return;
    beat = 0.035;
    digest();
    for (const f of world.fighters) {
      if (!f.alive || !isHim(f)) continue;
      const { on, step, wind, hits } = f.super;
      const { x, y, z } = f.body;
      if (on === 'returns' && !hits) draw(f, 13, 2);
      else if (on === 'vortex' && step === 0) draw(f, 16, 4);
      else if (on === 'swallow' && wind <= 0 && step === 0) draw(f, 21, 6);
      else if (on === 'cleaning' && wind <= 0) {
        const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
        for (let i = 0; i < 3; i++) {
          const side = rng.range(-1, 1) * ULTIMATES.cleaning.half;
          jet(x + cos * side + sin * 3, y + 0.3, z - sin * side + cos * 3, sin * 9 + cos * side, rng.range(2, 6),
            cos * 9 - sin * side, rng.range(1, 2), i ? EFFECTS.dust : 0x8a9a5a, 0.55);
        }
        chunks(2, x + sin * 3, y + 0.5, z + cos * 3, DIRT, 13, y);
      } else if (f.climb.active && f.climb.up > 2 && rng.next() < 0.3) {
        cloud(x - f.climb.nx, y + 3.2, z - f.climb.nz, 0.8, 0.3, f.climb.nx * 4, f.climb.nz * 4, EFFECTS.dust);
      }
    }
  };
}
