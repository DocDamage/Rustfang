// What happens to the public, on screen. The gore setting decides what they are full of.
import { EFFECTS, SHAKE } from '../config/effects.js';
import { listen } from './roster/listen.js';

const MUZZLE = { hellblock: 0xff7a1a, sawtooth: 0xf5c518, pallbearer: 0xbff5e6, gallows: 0x1f86ff,
  guttermaw: 0xa8e61d, greasetrap: 0xffb02e, tombhaul: 0xff7418, skidrift: 0xc4f4ff, skyreaver: 0x5cc8ff,
  blacktop: 0xc98a4a,
  machwraith: 0x12e6b8,
  warbringer: 0xf5c518 };
const CRUMBS = [0xe0a048, 0xc9822e, 0xffd070];

export function createCrowdEffects(world, kit, { rings, words, feel, gore }) {
  const { rng, sparks, chunks, dust, jet, flame } = kit;
  const tilt = () => rng.range(-0.2, 0.2);
  let quiet = 0; // when the next word may be said
  let beat = 0;

  function say(word, x, y, z, size, gap = 0.9) {
    if (world.time < quiet || feel.near(x, z) < 0.35) return;
    quiet = world.time + gap;
    words.say(word, x, y, z, size, tilt());
  }

  listen(world, {
    scooped({ by: f, x, y, z }) {
      dust(3, x, y, z, 5, 0.9);
      rings.star(x, y + 1.2, z, 2.2, 0.1, EFFECTS.star, rng.range(0, 6));
      feel.own(f, SHAKE.light, 'light');
      if (f === world.hero) say('FWIP!', x, y + 3.4, z, 0.17);
    },
    runOver({ by: f, x, y, z, speed }) {
      gore.burst(x, y + 1, z, f.body.vx / (speed || 1), f.body.vz / (speed || 1), 0.7, y);
      rings.star(x, y + 1, z, 2.8, 0.12, EFFECTS.star, rng.range(0, 6));
      feel.own(f, SHAKE.light, 'heavy');
      if (f === world.hero) say('SPLAT!', x, y + 3.6, z, 0.24);
    },
    mobbed({ person: p, target: f, kind, damage, x, y, z }) {
      const [dx, dz] = [-Math.sin(p.yaw), -Math.cos(p.yaw)];
      sparks(kind === 'own' ? 5 : 2, x, y, z, dx, 0.5, dz, 8, EFFECTS.star, 0.16);
      if (damage > 0) feel.own(f, SHAKE.light * 0.4, 'light');
      if (f === world.hero && kind === 'own') say('CLANG!', x, y + 2, z, 0.14, 1.6);
    },
    splat({ x, y, z, nx, nz, by, hard, target }) {
      const power = Math.min(1.5, 0.5 + hard / 50);
      gore.burst(x, y, z, -nx, -nz, power, target ? target.body.y : Math.max(0, y - 1));
      gore.spill(8 * power, x, y, z, 9, y - 1.5, { dx: nx * 0.5, dz: nz * 0.5 });
      if (hard > 25) say('SPLAT!', x, y + 2.8, z, by === world.hero || target === world.hero ? 0.32 : 0.22);
    },
    meatShot({ by: f, kind, x, y, z, vx, vz }) {
      const speed = Math.hypot(vx, vz) || 1;
      const [dx, dz] = [vx / speed, vz / speed];
      const hex = MUZZLE[f.def.id];
      jet(x, y, z, dx * 16, 1, dz * 16, 1.5, EFFECTS.dust, 0.3);
      sparks(6, x, y, z, dx, 0.3, dz, 17, hex, 0.26);
      rings.star(x, y, z, 2, 0.1, hex, rng.range(0, 6));
      feel.own(f, SHAKE.light, 'shoot');
      if (f.def.id === 'hellblock') for (let i = 0; i < 4; i++) flame(x, y, z, 1.2, 0.3, dx * 12, dz * 12);
      if (kind === 'snack') chunks(6, x, y, z, CRUMBS, 7, f.body.y);
      if (f === world.hero) say(kind === 'sling' ? 'BOING!' : 'WHOOSH!', x, y + 2.6, z, 0.2, 1.6);
    },
    meatBounce({ x, y, z }) {
      gore.spill(5, x, y, z, 8, 0);
      rings.ring(x, y, z, 0, 1, 0, 2.6, 0.2, MUZZLE.sawtooth);
    },
    blast({ id, x, y, z }) {
      if (id === 'snack') chunks(18, x, y, z, CRUMBS, 14, 0);
    },
    plop({ x, y, z }) {
      for (let i = 0; i < 7; i++) jet(x, y, z, rng.range(-3, 3), rng.range(7, 13), rng.range(-3, 3), 1, 0xb8d4dc, 0.5);
      rings.ring(x, y + 0.2, z, 0, 1, 0, 4, 0.5, 0xb8d4dc);
    },
  });

  /** Drips behind whoever is in the air. */
  return (dt) => {
    beat -= dt;
    if (beat > 0) return;
    beat = 0.05;
    for (const s of world.flyers) {
      if (s.life <= 0) continue;
      if (s.kind === 'body' || s.kind === 'sling') gore.spill(0.8, s.x, s.y, s.z, 2, 0);
      else if (s.kind === 'snack') flame(s.x, s.y, s.z, 1.1, 0.3, 0, 0);
    }
  };
}
