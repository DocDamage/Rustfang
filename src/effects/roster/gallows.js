// Gallows: hazard lights, chain sparks, and pieces coming off people that stay with him.
import { EFFECTS, SHAKE } from '../../config/effects.js';
import { listen } from './listen.js';

const VOLT = 0x7fc4ff;
const TURN = Math.PI * 2;

export default function gallows(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust, jet, cloud } = kit;
  const isHim = (f) => f?.def?.id === 'gallows';
  const tilt = () => rng.range(-0.18, 0.18);
  const loud = (x, z, least = 0.3) => feel.near(x, z) > least;
  let beat = 0;

  listen(world, {
    hit({ attacker: a, target: t, heavy, shot, x, y, z, dirX, dirZ }) {
      if (!isHim(a) || shot) return;
      sparks(heavy ? 14 : 5, x, y, z, dirX, 0.5, dirZ, 14, VOLT, 0.26);
      if (heavy && !t.isDummy) chunks(5, x, y, z, [t.def.signature, ...EFFECTS.scrap], 12, t.body.y);
    },
    hookOut(f) {
      const { x, y, z } = f.body;
      sparks(10, x, y + 2, z, Math.sin(f.yaw), 0.3, Math.cos(f.yaw), 18, VOLT, 0.24);
      feel.own(f, SHAKE.light, 'dash');
    },
    reelIn({ by: f, far }) {
      sparks(8, f.line.x, f.line.y, f.line.z, -f.dash.x, 0.4, -f.dash.z, 12, VOLT, 0.28);
      if (far > 6 && f === world.hero) words.say('FWIP!', f.body.x, f.body.y + 4.4, f.body.z, 0.16, tilt());
    },
    hooked({ by, target: t }) {
      const { x, y, z } = t.body;
      rings.star(x, y + 2, z, 5, 0.18, EFFECTS.star, rng.range(0, 6));
      sparks(20, x, y + 2, z, 0, 0.6, 0, 15, VOLT, 0.3);
      if (loud(x, z)) words.say('CLANG!', x, y + 5, z, 0.24, tilt());
      viewOf(t)?.flash(0.8);
      for (const f of [by, t]) feel.own(f, SHAKE.slam, 'slam');
    },
    /** Comes off with some of what was holding it on. */
    tornOff({ target: t }) {
      const { x, y, z } = t.body;
      chunks(9, x, y + 2.6, z, [t.def.signature, EFFECTS.cool], 15, y);
      gore.burst(x, y + 2.4, z, 0, 1, 1, y);
      gore.spill(8, x, y + 2.4, z, 10, y, { oil: true });
      if (loud(x, z)) words.say('KRUNCH!', x, y + 5.4, z, 0.26, tilt());
    },
    whirlClip({ target: t }) {
      const { x, y, z } = t.body;
      rings.star(x, y + 2, z, 4, 0.14, EFFECTS.star, rng.range(0, 6));
      chunks(6, x, y + 2, z, EFFECTS.scrap, 12, y);
      feel.own(t, SHAKE.heavy, 'heavy');
    },
    whirled({ by: f, target: t }) {
      const { x, y, z } = f.body;
      rings.ring(x, y + 1.6, z, 0, 1, 0, 10, 0.3, VOLT);
      if (loud(x, z, 0.15)) words.say('WHOOSH!', x, y + 5.6, z, 0.34, tilt());
      dust(14, x, y, z, 14, 1.6);
      for (const who of [f, t]) feel.own(who, SHAKE.slam, 'slam');
    },
    chained({ by: f, targets }) {
      const { x, y, z } = f.body;
      rings.ring(x, y + 1, z, 0, 1, 0, 40, 0.4, VOLT);
      for (const t of targets) {
        rings.star(t.body.x, t.body.y + 1.6, t.body.z, 5, 0.2, EFFECTS.star, rng.range(0, 6));
        sparks(16, t.body.x, t.body.y + 1.6, t.body.z, 0, 0.7, 0, 15, VOLT, 0.3);
        feel.own(t, SHAKE.slam, 'slam');
      }
      if (targets.length && loud(x, z, 0.12)) words.say('KRANG!', x, y + 5, z, 0.4, tilt());
      feel.own(f, SHAKE.heavy, 'slam');
    },
    whipped({ by: f, targets }) {
      for (const t of targets) {
        const { x, y, z } = t.body;
        rings.star(x, y + 2, z, 8, 0.24, EFFECTS.star, rng.range(0, 6));
        gore.burst(x, y + 2, z, Math.sin(f.yaw), Math.cos(f.yaw), 1.3, y);
        chunks(16, x, y + 2, z, [t.def?.signature ?? EFFECTS.cool, ...EFFECTS.scrap], 18, y);
      }
      const { x, y, z } = f.body;
      rings.ring(x, y + 0.6, z, 0, 1, 0, 22, 0.44, VOLT);
      dust(20, x, y, z, 18, 2);
      if (loud(x, z, 0.1)) words.say('KRAKOOM!', x, y + 6, z, 0.46, 0.1);
      feel.at(x, z, 0.9, 'slam');
    },
    ultGo({ by, kind }) {
      if (kind !== 'wrecking') return;
      const { x, y, z } = by.super;
      chunks(26, x, y, z, EFFECTS.rubble, 14, by.body.y);
      dust(16, x, y, z, 12, 2.4);
      if (loud(x, z, 0.15)) words.say('KRUNCH!', x, y + 4, z, 0.4, tilt());
      feel.own(by, SHAKE.slam, 'slam');
    },
    finishBlow({ by, target: t, step, last }) {
      if (!isHim(by)) return;
      const { x, y, z } = t.body;
      const [sin, cos] = [Math.sin(by.yaw), Math.cos(by.yaw)];
      const mid = y + 1.8;
      // Squeezed out at both ends of whichever way he is folding.
      for (const side of [-1, 1]) {
        const [dx, dz] = step % 2 ? [0, 0] : [cos * side, -sin * side];
        gore.spill(last ? 12 : 5, x, mid, z, last ? 15 : 9, y, { dx, dz });
      }
      chunks(last ? 26 : 9, x, mid, z, [t.def?.signature ?? EFFECTS.cool, ...EFFECTS.scrap], last ? 17 : 11, y);
      if (!last) return;
      gore.spill(10, x, mid, z, 13, y, { oil: true });
      rings.ring(x, mid, z, 0, 1, 0, 9, 0.3, VOLT);
      rings.star(x, mid, z, 8, 0.24, EFFECTS.star, 0);
      if (loud(x, z, 0.12)) words.say('KRUNCH!', x, y + 6, z, 0.44, 0);
      feel.at(x, z, 0.8, 'slam');
    },
  });

  return (dt) => {
    beat -= dt;
    if (beat > 0 || dt <= 0) return;
    beat = 0.035;
    for (const f of world.fighters) {
      if (!f.alive || !isHim(f)) continue;
      const { on, step, wind, hits } = f.super;
      const { x, y, z } = f.body;
      if (on === 'whirl' && step === 1) {
        const a = rng.range(0, TURN);
        jet(x + Math.sin(a) * 4, y + 0.2, z + Math.cos(a) * 4, Math.cos(a) * 9, 2, -Math.sin(a) * 9, 1.5, EFFECTS.dust,
          0.5);
      } else if (on === 'impound' && wind <= 0 && Array.isArray(hits)) {
        for (const t of hits) {
          if (t.state !== 'held' && !t.isDummy) continue;
          sparks(3, t.body.x, t.body.y + 0.3, t.body.z, -f.body.vx * 0.01, 0.6, -f.body.vz * 0.01, 14, EFFECTS.hotSpark,
            0.34);
          if (rng.next() < 0.3) gore.spill(1, t.body.x, t.body.y + 0.6, t.body.z, 4, t.body.y);
          jet(t.body.x, t.body.y, t.body.z, 0, 3, 0, 1.4, EFFECTS.dust, 0.5);
        }
      } else if (on === 'wrecking' && wind <= 0) {
        chunks(1, f.super.x, f.super.y - 1.6, f.super.z, EFFECTS.rubble, 7, y);
        if (rng.next() < 0.5) cloud(f.super.x, f.super.y, f.super.z, 1.8, 0.5, 0, 0, EFFECTS.dust);
      }
    }
  };
}
