// Sawtooth: sparks off everything, and a perfectly straight line up the nearest wall.
import { Vector3 } from 'three';
import { EFFECTS, SHAKE } from '../../config/effects.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { listen } from './listen.js';

const spot = new Vector3();
const TURN = Math.PI * 2;
const HOT = 0xffe08a;

export default function sawtooth(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust, jet } = kit;
  const isHim = (f) => f?.def?.id === 'sawtooth';
  const tilt = () => rng.range(-0.16, 0.16);
  const loud = (x, z, least = 0.3) => feel.near(x, z) > least;
  let beat = 0;

  /** A cut: a flat line of light, sparks along it, and the line it leaves on the wall behind. */
  function slice(x, y, z, dx, dz, floor, power = 1) {
    for (let i = -4; i <= 4; i++) {
      sparks(1, x - dz * i * 0.4, y + i * 0.12, z + dx * i * 0.4, dx, 0.3, dz, 16 * power, HOT, 0.26);
    }
    gore.line(x, y, z, dx, dz, floor);
  }

  listen(world, {
    hit({ attacker: a, target: t, heavy, shot, x, y, z, dirX, dirZ }) {
      if (!isHim(a) || shot || t.isDummy) return;
      if (heavy) slice(x, y, z, dirX, dirZ, t.body.y);
      else sparks(5, x, y, z, dirX, 0.4, dirZ, 12, HOT, 0.2);
    },
    dashCut({ target: t, dirX, dirZ }) {
      const { x, y, z } = t.body;
      rings.star(x, y + 2, z, 3, 0.1, EFFECTS.hotSpark, rng.range(0, 6));
      sparks(12, x, y + 2, z, dirX, 0.5, dirZ, 18, HOT, 0.26);
    },
    sawBounce(s) {
      sparks(20, s.x, s.y, s.z, Math.sign(s.vx) * 0.4, 0.5, Math.sign(s.vz) * 0.4, 17, HOT, 0.32);
      rings.star(s.x, s.y, s.z, 3, 0.12, EFFECTS.star, rng.range(0, 6));
      chunks(4, s.x, s.y, s.z, EFFECTS.rubble, 7, 0);
      if (s.bounces === 1 && loud(s.x, s.z)) words.say('SKRAANG!', s.x, s.y + 2.4, s.z, 0.22, tilt());
      feel.at(s.x, s.z, SHAKE.light, 'light');
    },
    sawBite({ target: t, x, y, z }) {
      rings.star(x, y, z, 6, 0.2, EFFECTS.star, 0);
      const { by } = t.credit ?? {};
      const [dx, dz] = by ? [t.body.x - by.body.x, t.body.z - by.body.z] : [0, 1];
      const gap = Math.hypot(dx, dz) || 1;
      slice(x, y + 0.6, z, dx / gap, dz / gap, t.body.y, 1.4);
      gore.burst(x, y + 0.6, z, dx / gap, dz / gap, 1, t.body.y);
      feel.own(t, SHAKE.slam, 'slam');
    },
    cycloneBite(f) {
      const { x, y, z } = f.body;
      rings.ring(x, y + 1.8, z, 0, 1, 0, 8, 0.2, HOT);
      sparks(20, x, y + 1.8, z, 0, 0.2, 0, 24, HOT, 0.3);
      for (let i = 0; i < 3; i++) gore.spill(3, x, y + 2, z, 16, y);
      feel.own(f, SHAKE.light, 'heavy');
    },
    sawWall(f) {
      const { x, y, z, wall } = f.body;
      chunks(7, x - wall.nx, y + 2, z - wall.nz, EFFECTS.rubble, 13, 0);
      dust(2, x - wall.nx, y + 2, z - wall.nz, 7, 1.6);
      sparks(14, x - wall.nx, y + 1, z - wall.nz, wall.nx, -0.4, wall.nz, 24, HOT, 0.34);
      feel.at(x, z, SHAKE.heavy, 'heavy');
    },
    ultGo({ by, kind }) {
      if (kind !== 'buzzsaw') return;
      const { x, y, z } = by.body;
      rings.ring(x, y + 2, z, Math.cos(by.yaw), 0, -Math.sin(by.yaw), 10, 0.3, HOT);
      if (loud(x, z, 0.15)) words.say('SKRAANG!', x, y + 6, z, 0.4, tilt());
      feel.own(by, SHAKE.slam, 'slam');
    },
    flicker({ from, x, y, z }) {
      const [dx, dy, dz] = [x - from.x, y - from.y - 1.6, z - from.z];
      const steps = Math.min(26, Math.ceil(Math.hypot(dx, dz) * 1.4));
      for (let i = 0; i < steps; i++) {
        const k = i / steps;
        sparks(1, from.x + dx * k, from.y + 1.6 + dy * k, from.z + dz * k, 0, 0, 0, 4, HOT, 0.3);
      }
      dust(4, from.x, from.y, from.z, 9, 1);
      rings.star(x, y, z, 3.4, 0.09, EFFECTS.hotSpark, rng.range(0, 6));
    },
    sheathe(f) {
      const { x, y, z } = f.body;
      rings.ring(x, y + 2.4, z, 0, 1, 0, 2.6, 0.3, EFFECTS.cool);
      if (loud(x, z)) words.say('FWIP!', x, y + 5, z, 0.18, 0);
    },
    cutsLand({ targets }) {
      for (const t of targets) {
        const { x, y, z } = t.body;
        rings.star(x, y + 2, z, 9, 0.26, EFFECTS.star, rng.range(0, 6));
        rings.ring(x, y + 2, z, 0, 1, 0, 11, 0.4, HOT);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TURN + 0.3;
          slice(x, y + 1.4 + (i % 3) * 0.7, z, Math.sin(a), Math.cos(a), y, 1.5);
        }
        gore.burst(x, y + 2, z, 0, 1, 1.2, y);
        chunks(12, x, y + 2, z, EFFECTS.scrap, 15, y);
        viewOf(t)?.flash(1);
        feel.own(t, SHAKE.slam, 'slam');
      }
      const [t] = targets;
      if (t && loud(t.body.x, t.body.z, 0.1)) words.say('KRAKOOM!', t.body.x, t.body.y + 6, t.body.z, 0.44, 0.1);
      if (t) feel.at(t.body.x, t.body.z, 0.9, 'tower');
    },
    finishBlow({ by, target: t, last }) {
      if (!isHim(by)) return;
      const { x, y, z } = t.body;
      const [sin, cos] = [Math.sin(by.yaw), Math.cos(by.yaw)];
      // It comes out of the top of him, and both ways out of the middle.
      for (let i = 0; i < 5; i++) sparks(4, x, y + 1 + i * 0.8, z, 0, 1.6, 0, 19, HOT, 0.36);
      for (const side of [-1, 1]) gore.spill(last ? 14 : 4, x, y + 2.4, z, 14, y, { dx: cos * side, dz: -sin * side });
      if (!last) return;
      for (const side of [-1, 1]) {
        gore.line(x, y + 2.4, z, cos * side, -sin * side, y);
        gore.spill(8, x, y + 2, z, 12, y, { oil: true, dx: cos * side, dz: -sin * side });
      }
      rings.ring(x, y + 2.2, z, cos, 0, -sin, 13, 0.4, HOT);
      rings.star(x, y + 2.4, z, 9, 0.3, EFFECTS.star, 0);
      if (loud(x, z, 0.12)) words.say('SKRAANG!', x, y + 6, z, 0.44, 0);
      feel.at(x, z, 0.9, 'slam');
    },
  });

  return (dt) => {
    beat -= dt;
    if (beat > 0 || dt <= 0) return;
    beat = 0.03;
    for (const s of world.flyers) {
      if (s.life <= 0 || s.kind !== 'saw') continue;
      sparks(2, s.x - s.vx * 0.014, s.y - 0.6, s.z - s.vz * 0.014, -s.vx * 0.01, 0.4, -s.vz * 0.01, 14, HOT, 0.26);
    }
    for (const f of world.fighters) {
      if (!f.alive || !isHim(f)) continue;
      const { on, wind } = f.super;
      const { x, y, z, vx, vz } = f.body;
      if (on === 'cyclone') {
        const a = world.time * 21;
        for (const side of [0, Math.PI]) {
          sparks(2, x + Math.sin(a + side) * 3, y + 1.4, z + Math.cos(a + side) * 3, Math.cos(a + side), 0.2,
            -Math.sin(a + side), 15, HOT, 0.26);
        }
        jet(x, y + 0.3, z, rng.range(-7, 7), 3, rng.range(-7, 7), 1, EFFECTS.dust, 0.5);
      } else if (on === 'buzzsaw') {
        viewOf(f)?.spot(0, 0.2, wind > 0 ? 0 : -1.6, spot);
        const push = wind > 0 ? 1 - wind / ULTIMATES.wind : 1;
        sparks(5, spot.x, spot.y, spot.z, -vx * 0.012, 0.9, -vz * 0.012, 26 * push, HOT, 0.4);
        jet(spot.x, spot.y, spot.z, -vx * 0.2, 5, -vz * 0.2, 1.5, EFFECTS.dust, 0.6);
      }
    }
  };
}
