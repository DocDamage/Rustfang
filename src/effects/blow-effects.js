// Punches, slams, crashes, landings and flips.
import { EFFECTS, SHAKE } from '../config/effects.js';
import { intensity } from './intensity.js';
import { ROBOT } from '../config/robot.js';

const BLOWS = ['WHAM!', 'BOOM!', 'KAPOW!', 'KRUNCH!'];

export function createBlowEffects(world, kit, { rings, words, feel, gore, options }, viewOf) {
  const { rng, sparks, chunks, dust } = kit;

  const on = {
    hit(h) {
      if (h.shot && h.damage < 2) return; // bullets have their own marks
      const big = h.heavy;
      rings.star(h.x, h.y, h.z, big ? 3.1 : 1.8, big ? 0.15 : 0.1, h.perfect ? EFFECTS.perfect : EFFECTS.star,
        rng.range(0, 6));
      sparks(big ? 18 : 8, h.x, h.y, h.z, h.dirX, h.up > 0 ? 0.8 : 0.1, h.dirZ, big ? 17 : 11, EFFECTS.spark,
        big ? 0.34 : 0.24);
      if (h.perfect) rings.ring(h.x, h.y, h.z, h.dirX, 0, h.dirZ, 5, 0.3, EFFECTS.perfect);
      if (big) chunks(4, h.x, h.y, h.z, h.target.isDummy ? EFFECTS.sack : EFFECTS.scrap, 9, h.target.body.y);
      if (feel.near(h.x, h.z) > 0.3 && (big || h.open) && !h.quiet) {
        words.say(rng.pick(BLOWS), h.x, h.y + 2, h.z, h.open ? 0.28 : 0.19, rng.range(-0.2, 0.2));
      }
      if (h.shot) return;
      if (big && !h.target.isDummy && !h.quiet && intensity(options) > 0.5) {
        gore.burst(h.x, h.y, h.z, h.dirX, h.dirZ, 0.8 * intensity(options), h.target.body.y);
      }
      feel.own(h.attacker, big ? SHAKE.heavy : SHAKE.light, big ? 'heavy' : 'light');
    },
    slam(e) {
      rings.ring(e.x, e.y, e.z, 0, 1, 0, 9 * e.power, 0.42, EFFECTS.star);
      rings.ring(e.x, e.y, e.z, 0, 1, 0, 6 * e.power, 0.3, EFFECTS.flame);
      dust(18, e.x, e.y, e.z, 15, 1.7);
      if (feel.near(e.x, e.z) > 0.3) words.say('BOOM!', e.x, e.y + 3, e.z, 0.26, 0.1);
      chunks(12, e.x, e.y, e.z, EFFECTS.scrap, 10, e.y);
      feel.at(e.x, e.z, SHAKE.slam, 'slam');
    },
    wallSlam(e) {
      rings.ring(e.x, e.y, e.z, e.nx, 0, e.nz, 4.5, 0.35, EFFECTS.star);
      dust(9, e.x, e.y, e.z, 7, 1.5);
      chunks(9, e.x, e.y, e.z, EFFECTS.scrap, 9, 0);
      feel.at(e.x, e.z, SHAKE.wall, 'heavy');
    },
    groundSlam(e) {
      rings.ring(e.x, e.y, e.z, 0, 1, 0, 5, 0.32, EFFECTS.star);
      dust(9, e.x, e.y, e.z, 9, 1.3);
      feel.at(e.x, e.z, SHAKE.wall);
    },
    dummyHome: (d) => dust(7, d.body.x, d.body.y, d.body.z, 4, 1.1),
    crash(f) {
      const w = f.impact;
      const x = f.body.x - w.nx * 1.6;
      const z = f.body.z - w.nz * 1.6;
      sparks(14, x, f.body.y + 0.9, z, w.nx, 0.4, w.nz, 12, EFFECTS.spark);
      dust(6, x, f.body.y + 0.6, z, 6, 1.2);
      feel.own(f, SHAKE.crash * Math.min(1.6, w.speed / 28), 'crash');
    },
    stick(f) {
      const { nx, nz, stickSpeed } = f.climb;
      const x = f.body.x - nx * 0.9;
      const z = f.body.z - nz * 0.9;
      rings.ring(x, f.body.y + 2.4, z, nx, 0, nz, 2 + stickSpeed * 0.07, 0.28, EFFECTS.dust);
      chunks(5 + Math.min(10, stickSpeed * 0.25), x, f.body.y + 2.4, z, EFFECTS.scrap, 7, 0);
      feel.own(f, SHAKE.stick * Math.min(1.8, 0.5 + stickSpeed / 30), 'stick');
    },
    land(f) {
      const speed = f.marks.landSpeed;
      if (speed < 7) return;
      const hard = speed > ROBOT.hardLanding;
      dust(hard ? 14 : 6, f.body.x, f.body.y, f.body.z, hard ? 12 : 7, hard ? 1.6 : 1);
      if (hard) rings.ring(f.body.x, f.body.y, f.body.z, 0, 1, 0, 6, 0.32, EFFECTS.dust);
      feel.own(f, SHAKE.land * Math.min(1.5, speed / 30), hard ? 'hardLand' : 'land');
    },
    flip(f) {
      sparks(10, f.body.x, f.body.y + 1.4, f.body.z, 0, 0.5, 0, 10, EFFECTS.spark, 0.2);
      if (f.body.grounded) dust(5, f.body.x, f.body.y, f.body.z, 7, 0.9);
      feel.own(f, SHAKE.flip, 'flip');
    },
    perfect(f) {
      rings.ring(f.body.x, f.body.y + 0.4, f.body.z, 0, 1, 0, 6, 0.4, EFFECTS.perfect);
      viewOf(f)?.flash(0.9);
      feel.own(f, 0, 'perfect');
    },
    dash(f) {
      dust(6, f.body.x, f.body.y + (f.climb.active ? 1.5 : 0), f.body.z, 5, 1.1);
      feel.own(f, 0, 'dash');
    },
    jump(f) {
      dust(f.marks.leap > 0.4 ? 14 : 5, f.body.x, f.body.y, f.body.z, f.marks.leap > 0.4 ? 12 : 6, 1.2);
      if (f.marks.leap > 0.4) rings.ring(f.body.x, f.body.y, f.body.z, 0, 1, 0, 5, 0.3, EFFECTS.dust);
      feel.own(f, 0, 'land');
    },
    wallHop: (f) => dust(8, f.body.x, f.body.y + 0.6, f.body.z, 6, 1.1, EFFECTS.smoke),
    scoop: (f) => feel.own(f, 0, 'heavy'),
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
}
