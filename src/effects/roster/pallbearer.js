// Pallbearer: grave mist, cold light, and black sludge that is not quite empty.
import { EFFECTS, SHAKE } from '../../config/effects.js';
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { listen } from './listen.js';

const COLD = 0xbff5e6;
const MIST = 0x9a8fa6;
const BLACK = [0x17131c, 0x241c2c, 0x0f0c14];
const TURN = Math.PI * 2;

export default function pallbearer(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust, jet, cloud } = kit;
  const isHim = (f) => f?.def?.id === 'pallbearer';
  const tilt = () => rng.range(-0.16, 0.16);
  const loud = (x, z, least = 0.3) => feel.near(x, z) > least;
  let beat = 0;

  function sludge(x, y, z, dx, dz, floor, power) {
    gore.spill(9 * power, x, y, z, 12, floor, { oil: true, dx: dx * 0.6, dz: dz * 0.6 });
    chunks(5 * power, x, y, z, BLACK, 10, floor);
  }

  /** Nothing there but the mist he left. */
  function puff(f, wide) {
    const { x, y, z } = f.body;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TURN;
      cloud(x + Math.sin(a) * 0.6, y + 0.6 + (i % 3) * 1.5, z + Math.cos(a) * 0.6, 1.5, 0.5, Math.sin(a) * wide,
        Math.cos(a) * wide, i % 2 ? MIST : EFFECTS.soot);
    }
    sparks(9, x, y + 2, z, 0, 0.6, 0, 9, COLD, 0.3);
  }

  listen(world, {
    hit({ attacker: a, target: t, heavy, shot, x, y, z, dirX, dirZ }) {
      if (!isHim(a) || shot || t.isDummy) return;
      sludge(x, y, z, dirX, dirZ, t.body.y, heavy ? 1.6 : 0.4);
      if (heavy) rings.star(x, y, z, 3.4, 0.14, COLD, rng.range(0, 6));
    },
    dash: (f) => isHim(f) && f.form === 'robot' && puff(f, 5),
    vanish: (f) => puff(f, 6),
    appear(f) {
      puff(f, 9);
      rings.ring(f.body.x, f.body.y + 2, f.body.z, 0, 1, 0, 5, 0.24, COLD);
    },
    casketOpen({ x, y, z }) {
      chunks(18, x, y, z, [0x5a3a2a, 0x7a5038, 0xc99a3a], 15, 0);
      rings.ring(x, y, z, 0, 1, 0, 9, 0.4, COLD);
      for (let i = 0; i < 7; i++) cloud(x, y, z, 2, 0.8, rng.range(-7, 7), rng.range(-7, 7), MIST);
      if (loud(x, z)) words.say('KRUNCH!', x, y + 3, z, 0.26, tilt());
      feel.at(x, z, SHAKE.slam, 'slam');
    },
    ghostBite({ target: t, x, y, z }) {
      rings.star(x, y, z, 4, 0.18, COLD, rng.range(0, 6));
      sparks(14, x, y, z, 0, 0.5, 0, 12, COLD, 0.34);
      viewOf(t)?.flash(0.7);
      feel.own(t, SHAKE.heavy, 'heavy');
    },
    reap({ by: f, count, healed }) {
      const { x, y, z } = f.body;
      rings.ring(x, y + 1.9, z, 0, 1, 0, SUPERS.reaping.radius * 2.1, 0.3, COLD);
      for (let i = 0; i < 16; i++) {
        const a = f.yaw - 2 + (i / 16) * 4;
        sparks(2, x + Math.sin(a) * 5.4, y + 1.9, z + Math.cos(a) * 5.4, Math.cos(a), 0.2, -Math.sin(a), 17, COLD, 0.3);
      }
      if (count && loud(x, z, 0.15)) words.say('SKRAANG!', x, y + 5.6, z, 0.36, tilt());
      feel.own(f, count ? SHAKE.slam : SHAKE.light, count ? 'slam' : 'heavy');
      if (!healed) return;
      rings.ring(x, y + 0.4, z, 0, 1, 0, 4, 0.6, EFFECTS.perfect);
      for (let i = 0; i < 12; i++) jet(x + rng.range(-1, 1), y + 0.4, z + rng.range(-1, 1), 0, 9, 0, 0.5, COLD, 0.6,
        -3);
    },
    cortege({ by: f, step }) {
      if (step === 0 && loud(f.body.x, f.body.z, 0.12)) words.say('VROOM!', f.body.x, f.body.y + 6, f.body.z, 0.4, 0);
      feel.at(f.body.x, f.body.z, SHAKE.slam, 'heavy');
    },
    ghostWall({ x, y, z }) {
      chunks(5, x, y + 2, z, EFFECTS.rubble, 10, 0);
      cloud(x, y + 2, z, 2, 0.6, 0, 0, MIST);
    },
    graveOpen({ targets, x, y, z }) {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TURN;
        chunks(1, x + Math.sin(a) * 9, y + 0.4, z + Math.cos(a) * 9, EFFECTS.rubble, 9, y);
        jet(x + Math.sin(a) * 9, y + 0.2, z + Math.cos(a) * 9, 0, 7, 0, 1.7, MIST, 0.8);
      }
      for (const t of targets) sludge(t.body.x, t.body.y + 0.6, t.body.z, 0, 0, t.body.y, 1);
      feel.at(x, z, SHAKE.slam, 'heavy');
    },
    graveCut({ x, y, z }) {
      rings.star(x, y + 2.4, z, 15, 0.3, COLD, 0);
      rings.ring(x, y + 0.6, z, 0, 1, 0, 24, 0.5, COLD);
      sludge(x, y + 1, z, 0, 0, y, 4);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TURN;
        cloud(x + Math.sin(a) * 4, y + 1, z + Math.cos(a) * 4, 3, 0.9, Math.sin(a) * 13, Math.cos(a) * 13, MIST);
      }
      if (loud(x, z, 0.1)) words.say('KRAKOOM!', x, y + 8, z, 0.5, 0.08);
      feel.at(x, z, 1, 'tower');
    },
    finishBlow({ by, target: t, step, last }) {
      if (!isHim(by)) return;
      const { x, y, z } = t.body;
      const [sin, cos] = [Math.sin(by.yaw), Math.cos(by.yaw)];
      if (step === 1) {
        for (let i = 0; i < 8; i++) chunks(2, x + sin, y + 0.3, z + cos, EFFECTS.rubble, 9, y);
        dust(10, x + sin, y, z + cos, 8, 1.4);
      } else if (step === 2) {
        rings.star(x, y + 3, z, 7, 0.2, EFFECTS.star, 0);
        gore.spill(12, x, y + 3, z, 9, y, { dx: -sin * 0.6, dz: -cos * 0.6 });
        if (loud(x, z)) words.say('KRANG!', x, y + 7, z, 0.34, tilt());
        feel.at(x, z, SHAKE.slam, 'slam');
      } else if (step > 2) {
        sparks(16, x - sin * 0.8, y + (last ? 1 : 4.6), z - cos * 0.8, -sin, 0.3, -cos, 13, EFFECTS.spark, 0.3);
      }
      if (!last) return;
      sludge(x - sin, y + 0.5, z - cos, -sin, -cos, y, 2); // it leaks
      for (let i = 0; i < 10; i++) jet(x + rng.range(-1.6, 1.6), y + 0.2, z + rng.range(-1.6, 1.6), 0, 6, 0, 1.5, MIST,
        1);
      if (loud(x, z, 0.12)) words.say('WHAM!', x, y + 7, z, 0.4, 0);
      feel.at(x, z, 0.8, 'slam');
    },
  });

  return (dt) => {
    beat -= dt;
    if (beat > 0 || dt <= 0) return;
    beat = 0.04;
    for (const s of world.flyers) {
      if (s.life <= 0) continue;
      if (s.kind === 'casket') jet(s.x, s.y, s.z, 0, 0.6, 0, 1.2, MIST, 0.7);
      else if (s.kind === 'ghost') sparks(1, s.x, s.y - 1, s.z, 0, 0.3, 0, 3, COLD, 0.4);
      else if (s.kind === 'cortege') jet(s.x - s.vx * 0.06, s.y + 0.6, s.z - s.vz * 0.06, s.vx * 0.3, 2, s.vz * 0.3, 2,
        COLD, 0.5);
    }
    for (const f of world.fighters) {
      if (!f.alive || !isHim(f)) continue;
      const { x, y, z, vx, vz, grounded } = f.body;
      const { on, wind } = f.super;
      if (on === 'grave') {
        const a = rng.range(0, TURN);
        const out = Math.sqrt(rng.next()) * ULTIMATES.grave.radius;
        jet(f.super.x + Math.sin(a) * out, f.super.y, f.super.z + Math.cos(a) * out, 0, 5, 0, 1.4, MIST, 0.8);
      } else if (on === 'procession' && wind > 0) {
        const out = rng.range(-7, 7);
        const back = ULTIMATES.procession.from * 0.7;
        jet(x - Math.sin(f.yaw) * back + Math.cos(f.yaw) * out, y + 0.3,
          z - Math.cos(f.yaw) * back - Math.sin(f.yaw) * out,
          0, 7, 0, 2.4, COLD, 0.6);
      } else if (f.form === 'robot' && grounded && Math.hypot(vx, vz) > 5) {
        jet(x - vx * 0.05, y + 0.1, z - vz * 0.05, 0, 0.7, 0, 0.8, MIST, 0.6); // he does not so much walk as arrive
      }
    }
  };
}
