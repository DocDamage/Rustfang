// What launch pads, boost strips, hoops and landed stunts look and feel like.
import { ARENA_LOOK as HUE } from '../config/arena-look.js';
import { EFFECTS, SHAKE } from '../config/effects.js';

export function createArenaEffects(world, kit, { rings, words, feel }, viewOf) {
  const { sparks, dust, flame, rng } = kit;
  const tilt = () => rng.range(-0.2, 0.2);

  const on = {
    pad(f) {
      const { x, y, z } = f.body;
      rings.ring(x, y + 0.3, z, 0, 1, 0, 9, 0.45, HUE.pad);
      rings.ring(x, y + 0.6, z, 0, 1, 0, 5, 0.3, HUE.padRing);
      sparks(22, x, y + 0.5, z, 0, 1.4, 0, 16, HUE.pad, 0.3);
      words.say('BOING!', x, y + 5, z, 0.26, tilt());
      feel.own(f, SHAKE.land, 'hardLand');
    },
    strip(f) {
      const { x, y, z } = f.body;
      const sin = Math.sin(f.yaw);
      const cos = Math.cos(f.yaw);
      for (let i = 0; i < 12; i++) {
        flame(x - sin * 2.4 + rng.range(-1, 1) * cos, y + 0.5, z - cos * 2.4 - rng.range(-1, 1) * sin, 1.2, 0.5,
          -sin * 12, -cos * 12);
      }
      dust(8, x, y, z, 9, 1.4);
      words.say('VROOM!', x, y + 4, z, 0.22, tilt());
      feel.own(f, SHAKE.crash, 'perfect');
    },
    hoop({ by: f, zone }) {
      const { x, middle, z, sin, cos } = zone;
      rings.ring(x, middle, z, sin, 0, cos, zone.hx * 2.2, 0.55, HUE.hoop);
      rings.star(x, middle, z, zone.hx * 1.1, 0.24, EFFECTS.star, rng.range(0, 6));
      sparks(34, x, middle, z, 0, 0.3, 0, 22, HUE.hoop, 0.4);
      viewOf(f)?.flash(0.6);
      feel.own(f, 0, 'perfect');
      if (f.body.grounded) dust(6, f.body.x, f.body.y, f.body.z, 8, 1.2);
    },
    stunt({ by: f, score }) {
      const { x, y, z } = f.body;
      const big = Math.min(1, score / 3000);
      rings.ring(x, y + 0.3, z, 0, 1, 0, 6 + big * 6, 0.45, f.def.signature);
      if (score > 900) sparks(16 + big * 24, x, y + 1, z, 0, 0.9, 0, 15, f.def.signature, 0.34);
      feel.own(f, 0, 'perfect');
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
}
