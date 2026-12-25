// What parkour, dodges, parries, signature gear and a full style meter look like.
import { Vector3 } from 'three';
import { EFFECTS, SHAKE } from '../config/effects.js';
import { TRAVERSAL } from '../config/traversal.js';
import { isBlazing } from '../combat/style.js';
import { CAR } from '../core/fighter.js';

const spot = new Vector3();

/** `kit` makes bits, `out` is { rings, words, feel }, `viewOf(f)` returns a fighter's picture. */
export function createMoveEffects(world, kit, { rings, words, feel }, viewOf) {
  const { sparks, chunks, dust, jet, flame, rng } = kit;
  const under = (f, n, speed, size, hex) => dust(n, f.body.x, f.body.y, f.body.z, speed, size, hex);
  const ringUnder = (f, size, hex, lift = 0) => (
    rings.ring(f.body.x, f.body.y + lift, f.body.z, 0, 1, 0, size, 0.34, hex));
  const tilt = () => rng.range(-0.22, 0.22);
  /** Words are only for what the player does, or what happens right beside them. */
  const speak = (f, ...rest) => {
    if (f === world.hero || feel.near(rest[1], rest[3]) > 0.75) words.say(...rest);
  };

  const on = {
    airFlip(f) {
      ringUnder(f, 3.4, EFFECTS.star, 0.6);
      under(f, 6, 7, 1);
      feel.own(f, 0, 'dash');
    },
    gear(f) {
      ringUnder(f, 4.4, f.def.signature, 1.6);
      sparks(10, f.body.x, f.body.y + 2, f.body.z, 0, 0.2, 0, 10, f.def.signature, 0.26);
      feel.own(f, 0, 'flip');
    },
    hook(f) {
      const { x, y, z } = f.gear;
      sparks(14, x, y, z, 0, 0, 0, 12, EFFECTS.spark, 0.3);
      chunks(5, x, y, z, EFFECTS.scrap, 6, 0);
      speak(f, 'FWIP!', x, y, z, 0.12, tilt());
      feel.own(f, 0, 'stick');
    },
    bounce(f) {
      ringUnder(f, 6, f.def.signature);
      under(f, 9, 10, 1.3);
      speak(f, 'BOING!', f.body.x, f.body.y + 4, f.body.z, 0.15, tilt());
      feel.own(f, SHAKE.land, 'hardLand');
    },
    slide(f) {
      under(f, 6, 6, 1.1);
      feel.own(f, 0, 'dash');
    },
    roll: (f) => under(f, 7, 6, 1),
    wallRun(f) {
      dust(6, f.body.x - f.climb.nx, f.body.y + 1, f.body.z - f.climb.nz, 5, 1);
      feel.own(f, 0, 'dash');
    },
    barSwing(f) {
      const { x, y, z } = f.swing;
      sparks(9, x, y, z, 0, 0.3, 0, 8, EFFECTS.spark, 0.2);
      feel.own(f, 0, 'stick');
    },
    rope: (f) => feel.own(f, 0, 'stick'),
    letGo(f) {
      ringUnder(f, 3.6, EFFECTS.star, 2);
      feel.own(f, 0, 'dash');
    },
    dodge(f) {
      under(f, 7, 8, 1);
      feel.own(f, 0, 'dash');
    },
    nearMiss(f) {
      ringUnder(f, 7, EFFECTS.cool, 1.6);
      viewOf(f)?.flash(0.7);
      speak(f, 'WHOOSH!', f.body.x, f.body.y + 5, f.body.z, 0.25, tilt());
      feel.own(f, 0, 'perfect');
    },
    parry({ by: f, perfect }) {
      const x = f.body.x + Math.sin(f.yaw) * 1.7;
      const y = f.body.y + 3;
      const z = f.body.z + Math.cos(f.yaw) * 1.7;
      rings.star(x, y, z, perfect ? 6.5 : 4.4, 0.3, EFFECTS.cool, rng.range(0, 6));
      rings.ring(x, y, z, Math.sin(f.yaw), 0, Math.cos(f.yaw), perfect ? 9 : 6, 0.5, EFFECTS.star);
      sparks(perfect ? 34 : 18, x, y, z, 0, 0.2, 0, 19, EFFECTS.spark, 0.34);
      speak(f, 'KRANG!', x, y + 2.4, z, perfect ? 0.36 : 0.27, tilt());
      viewOf(f)?.flash(0.6);
      feel.own(f, SHAKE.heavy, 'slam');
    },
    warn(d) {
      rings.star(d.body.x, d.body.y + 4.9, d.body.z, 1.5, 0.45, EFFECTS.danger, 0);
    },
    throw: (d) => dust(4, d.body.x, d.body.y + 3, d.body.z, 5, 0.9),
    tyreHit(t) {
      dust(7, t.x, t.y, t.z, 7, 1);
      chunks(5, t.x, t.y, t.z, [0x2c2933, 0x3d3945], 8, 0);
    },
    returned(e) {
      rings.star(e.x, e.y, e.z, 5, 0.24, EFFECTS.star, 0);
      speak(e.by, 'KAPOW!', e.x, e.y + 2, e.z, 0.25, tilt());
    },
    rankUp({ by: f, rank }) {
      ringUnder(f, 4 + rank * 1.4, rank >= 4 ? EFFECTS.flame : EFFECTS.star, 0.3);
      if (rank < 4) return;
      for (let i = 0; i < 26; i++) {
        const a = rng.range(0, Math.PI * 2);
        flame(f.body.x + Math.sin(a) * 1.4, f.body.y + 0.4, f.body.z + Math.cos(a) * 1.4, 1.3, 0.7, Math.sin(a) * 9,
          Math.cos(a) * 9);
      }
      feel.own(f, 0, 'perfect');
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  const wash = {
    rockets(f, x, y, z) {
      for (const side of [-0.7, 0.7]) {
        jet(x + Math.cos(f.yaw) * side - Math.sin(f.yaw) * 0.9, y + 2,
        z - Math.sin(f.yaw) * side - Math.cos(f.yaw) * 0.9,
          -f.body.vx * 0.2, -17, -f.body.vz * 0.2, 0.8, EFFECTS.smoke);
      }
    },
    skates(f, x, y, z) {
      const wall = f.climb.active;
      if (!wall && !f.body.grounded) return;
      const px = wall ? x - f.climb.nx * 0.9 : x;
      const pz = wall ? z - f.climb.nz * 0.9 : z;
      sparks(4, px, y + (wall ? 2 : 0.15), pz, -Math.sin(f.yaw), 0.6, -Math.cos(f.yaw), 11, EFFECTS.spark, 0.26);
    },
    hover(f, x, y, z) {
      const a = rng.range(0, Math.PI * 2);
      jet(x + Math.sin(a) * 1.2, y + 1.2, z + Math.cos(a) * 1.2, Math.sin(a) * 9, -14, Math.cos(a) * 9, 1.1,
        EFFECTS.dust, 0.5);
      if (rng.next() < 0.5) chunks(1, x, y + 0.6, z, [f.def.signature, ...EFFECTS.scrap], 7, y - 2);
    },
    wings(f, x, y, z) {
      const side = rng.next() < 0.5 ? 3 : -3;
      jet(x + Math.cos(f.yaw) * side, y + 2.6, z - Math.sin(f.yaw) * side, 0, 0, 0, 0.45, EFFECTS.wisp, 0.6);
    },
    meatball(f, x, y, z) {
      if (rng.next() < 0.4) jet(x, y + 2, z, 0, 0, 0, 0.8, EFFECTS.dust, 0.4);
    },
  };

  /** Fire that follows a fighter whose style meter is full: off the shoulders, or along the tyre tracks. */
  function burn(f, view) {
    if (f.form === CAR) {
      if (!f.body.grounded || Math.hypot(f.body.vx, f.body.vz) < 6) return;
      for (const [side, along] of view.rear) {
        view.spot(side, 0.2, along, spot);
        flame(spot.x, spot.y, spot.z, 0.95, 0.75);
      }
      return;
    }
    view.handAt(rng.next() < 0.5 ? 'handL' : 'handR', spot);
    flame(spot.x, spot.y, spot.z, 0.75, 0.4, f.body.vx * 0.5, f.body.vz * 0.5);
    view.handAt('chest', spot);
    flame(spot.x + rng.range(-0.9, 0.9), spot.y + rng.range(0, 0.8), spot.z + rng.range(-0.6, 0.6), 0.95, 0.45,
      f.body.vx * 0.45, f.body.vz * 0.45);
  }

  /** Called about thirty times a second while playing. */
  return (view) => {
    const f = view.fighter;
    const { x, y, z } = view.motion;
    if (f.gear.on) wash[TRAVERSAL[f.def.id].gear]?.(f, x, y, z);
    if (f.slide.on) sparks(3, x, y + 0.15, z, -Math.sin(f.yaw), 0.3, -Math.cos(f.yaw), 10, EFFECTS.spark, 0.22);
    if (f.climb.active && f.climb.run > 0) {
      dust(1, x - f.climb.nx * 0.9, y + 0.6, z - f.climb.nz * 0.9, 2, 0.8);
    }
    if (isBlazing(f)) burn(f, view);
  };
}
