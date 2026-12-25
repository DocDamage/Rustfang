// Being hurt, shields, combo breaks, supers and wrecks.
import { EFFECTS, SHAKE } from '../config/effects.js';
import { BREAK } from '../config/evade.js';

const FIERY = new Set(['hellblock', 'greasetrap']); // whose supers start with a burst of flame

export function createBoutEffects(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust, flame, cloud } = kit;
  const tilt = () => rng.range(-0.22, 0.22);
  const speak = (f, word, up, size) => {
    const { x, y, z } = f.body;
    if (f === world.hero || feel.near(x, z) > 0.55) words.say(word, x, y + up, z, size, tilt());
  };

  const on = {
    hurt(f) {
      const { x, y, z } = f.body;
      const low = f.armor < f.def.armor * 0.5;
      gore.spill(3, x, y + 2, z, 8, y, { oil: true });
      if (low) gore.spill(4, x, y + 2, z, 8, y);
      if (f === world.hero) {
        rings.star(x, y + 2.4, z, 3.4, 0.16, EFFECTS.danger, rng.range(0, 6));
        viewOf(f)?.flash(0.7);
      }
      feel.own(f, SHAKE.hurt, 'hurt');
    },
    shield(f) {
      rings.ring(f.body.x, f.body.y + 1.4, f.body.z, 0, 1, 0, 4, 0.22, f.def.signature);
      feel.own(f, 0, 'dash');
    },
    blocked({ by: f }) {
      sparks(9, f.body.x, f.body.y + 2, f.body.z, 0, 0.3, 0, 12, f.def.signature, 0.24);
      speak(f, 'CLANG!', 4.5, 0.16);
      feel.own(f, SHAKE.stick, 'stick');
    },
    shattered({ by: f }) {
      const { x, y, z } = f.body;
      chunks(18, x, y + 2, z, [f.def.signature, EFFECTS.cool, 0xffffff], 13, y);
      rings.star(x, y + 2.2, z, 6, 0.24, EFFECTS.danger, rng.range(0, 6));
      speak(f, 'KRUNCH!', 5, 0.28);
      feel.own(f, SHAKE.slam, 'slam');
    },
    break(f) {
      const { x, y, z } = f.body;
      rings.ring(x, y + 1.6, z, 0, 1, 0, BREAK.radius * 1.5, 0.45, f.def.signature);
      rings.ring(x, y + 1.6, z, 0, 1, 0, BREAK.radius, 0.3, EFFECTS.star);
      sparks(24, x, y + 1.8, z, 0, 0.3, 0, 18, f.def.signature, 0.34);
      viewOf(f)?.flash(1);
      speak(f, 'KRANG!', 5, 0.28);
      feel.own(f, SHAKE.slam, 'slam');
    },
    super(f) {
      const { x, y, z } = f.body;
      rings.star(x, y + 2, z, 8, 0.32, f.def.signature, rng.range(0, 6));
      rings.ring(x, y + 0.4, z, 0, 1, 0, 9, 0.45, f.def.signature);
      sparks(26, x, y + 1.6, z, 0, 0.6, 0, 19, f.def.signature, 0.36);
      for (let i = 0; i < (FIERY.has(f.def.id) ? 24 : 0); i++) {
        const a = rng.range(0, Math.PI * 2);
        flame(x + Math.sin(a), y + 0.6, z + Math.cos(a), 1.6, 0.7, Math.sin(a) * 11, Math.cos(a) * 11);
      }
      speak(f, 'VROOM!', 5, 0.3);
      feel.own(f, SHAKE.slam, 'slam');
    },
    piston({ by: f, step, last, landed }) {
      if (!landed) return;
      const reach = last ? 2.6 : 2.1;
      const side = step % 2 ? 0.35 : -0.35;
      const x = f.body.x + Math.sin(f.yaw) * reach + Math.cos(f.yaw) * side;
      const z = f.body.z + Math.cos(f.yaw) * reach - Math.sin(f.yaw) * side;
      rings.star(x, f.body.y + 2.6, z, last ? 6 : 2.4, last ? 0.24 : 0.09, EFFECTS.star, rng.range(0, 6));
      sparks(last ? 26 : 8, x, f.body.y + 2.6, z, Math.sin(f.yaw), 0.2, Math.cos(f.yaw), 15, EFFECTS.spark, 0.3);
    },
    wrecked(d) {
      const { x, y, z } = d.body;
      rings.star(x, y + 2, z, d.isDummy ? 6 : 10, 0.24, EFFECTS.star, 0);
      dust(12, x, y + 1, z, 8, 1.9);
      if (d.isDummy) {
        chunks(26, x, y + 2, z, EFFECTS.sack, 14, y);
        feel.at(x, z, SHAKE.wreck);
        return;
      }
      rings.ring(x, y + 0.5, z, 0, 1, 0, 14, 0.6, EFFECTS.flame);
      chunks(34, x, y + 2, z, EFFECTS.scrap, 19, y);
      gore.spill(16, x, y + 2, z, 12, y, { oil: true });
      for (let i = 0; i < 4; i++) gore.burst(x, y + 2.2, z, Math.sin(i * 1.57), Math.cos(i * 1.57), 0.8, y);
      if (d.fate && d.fate.way !== 'apart') return; // what is left of them says enough
      for (let i = 0; i < 46; i++) {
        const a = rng.range(0, Math.PI * 2);
        const out = rng.range(2, 15);
        flame(x, y + rng.range(0.5, 3), z, 2.2, 0.8, Math.sin(a) * out, Math.cos(a) * out);
      }
      for (let i = 0; i < 9; i++) {
        const a = rng.range(0, Math.PI * 2);
        cloud(x + Math.sin(a) * 1.6, y + rng.range(0.5, 4), z + Math.cos(a) * 1.6, 2.6, 1.1, Math.sin(a) * 6,
          Math.cos(a) * 6, i % 3 ? EFFECTS.smoke : EFFECTS.soot);
      }
      if (feel.near(x, z) > 0.2) words.say('BOOM!', x, y + 5, z, 0.34, tilt());
      feel.at(x, z, 1, 'tower');
    },
    back(f) {
      const { x, y, z } = f.body;
      rings.star(x, y, z, 9, 0.3, f.def.signature, rng.range(0, 6));
      sparks(20, x, y, z, 0, 0.3, 0, 16, f.def.signature, 0.34);
    },
    mending(f) {
      const { x, y, z } = f.body;
      rings.ring(x, y + 0.4, z, 0, 1, 0, 5, 0.4, EFFECTS.mend);
      if (f === world.hero) words.say('CLINK!', x, y + 4.4, z, 0.16, tilt());
    },
    recover(f) {
      dust(5, f.body.x, f.body.y, f.body.z, 7, 0.9);
      feel.own(f, 0, 'perfect');
    },
    leapOff(f) {
      dust(12, f.body.x, f.body.y, f.body.z, 12, 1.6);
      speak(f, 'FWIP!', 4, 0.24);
      feel.own(f, SHAKE.land, 'hardLand');
    },
    crushed(f) {
      speak(f, 'KRUNCH!', 5, 0.34);
      feel.own(f, 1, 'tower');
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
}
