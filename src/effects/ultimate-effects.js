// Ultimates: the warning, the comet and its burning wake, the ring of fire, and what is left afterwards.
import { Vector3 } from 'three';
import { EFFECTS, SHAKE } from '../config/effects.js';
import { ULTIMATES } from '../config/ultimates.js';

const spot = new Vector3();
const { round } = ULTIMATES;
const TURN = Math.PI * 2;

export function createUltimateEffects(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust, flame, cloud, jet } = kit;
  const tilt = () => rng.range(-0.18, 0.18);
  let beat = 0;

  const on = {
    ultimate({ by, kind }) {
      const { x, y, z } = by.body;
      rings.star(x, y + 2, z, 9, 0.3, EFFECTS.danger, 0);
      rings.ring(x, y + 0.3, z, 0, 1, 0, 10, 0.45, EFFECTS.danger);
      dust(10, x, y, z, 10, 1.4);
      viewOf(by)?.flash(1);
      if (kind === 'round') {
        const { x: rx, y: ry, z: rz } = by.super;
        for (let i = 0; i < 3; i++) rings.ring(rx, ry + 0.15, rz, 0, 1, 0, round.ring, 0.3 + i * 0.12, EFFECTS.danger);
      }
      feel.own(by, SHAKE.heavy, 'slam');
      feel.at(x, z, SHAKE.light);
    },
    ultGo({ by, kind }) {
      const { x, y, z } = by.body;
      if (kind !== 'wheels') return;
      const [sin, cos] = [Math.sin(by.yaw), Math.cos(by.yaw)];
      for (let i = 0; i < 14; i++) {
        jet(x - sin * 2, y + 0.8, z - cos * 2, -sin * rng.range(6, 26), rng.range(0, 6), -cos * rng.range(6, 26), 1.8,
          i % 2 ? EFFECTS.soot : EFFECTS.smoke, 0.8);
      }
      rings.ring(x, y + 1.2, z, sin, 0, cos, 9, 0.35, EFFECTS.flameCore);
      if (feel.near(x, z) > 0.15) words.say('VROOM!', x, y + 4.5, z, 0.28, tilt());
      feel.own(by, SHAKE.slam, 'slam');
    },
    bell({ by, target, x, y, z }) {
      if (!target) {
        dust(12, x, y, z, 6, 1.2, EFFECTS.soot);
        if (feel.near(x, z) > 0.3) words.say('WHOOSH!', x, y + 3, z, 0.22, tilt());
        return;
      }
      rings.star(x, y + 2.6, z, 8, 0.2, EFFECTS.star, 0);
      rings.ring(x, y + 0.4, z, 0, 1, 0, round.ring * 1.6, 0.4, EFFECTS.flameCore);
      if (feel.near(x, z) > 0.15) words.say('CLANG!', x, y + 6, z, 0.34, tilt());
      for (const f of [by, target]) feel.own(f, SHAKE.slam, 'clash');
    },
    ultPunch({ by, target, step }) {
      const [sin, cos] = [Math.sin(by.yaw), Math.cos(by.yaw)];
      const side = step % 2 ? 0.45 : -0.45;
      const x = target.body.x - sin * 0.6 + cos * side;
      const z = target.body.z - cos * 0.6 - sin * side;
      const y = target.body.y + 2.4 + (step % 3) * 0.45;
      rings.star(x, y, z, 2.8, 0.1, EFFECTS.star, rng.range(0, 6));
      sparks(8, x, y, z, sin, 0.4, cos, 14, EFFECTS.spark, 0.28);
      if (step % 2) gore.burst(x, y, z, sin, cos, 0.45, target.body.y);
      else chunks(3, x, y, z, EFFECTS.scrap, 9, target.body.y);
      if (step % 3 === 0) viewOf(target)?.flash(0.5);
      for (const f of [by, target]) feel.own(f, SHAKE.light * 1.3, 'light');
    },
    ultEnd({ by, kind }) {
      const { x, y, z } = by.body;
      if (kind === 'round') {
        if (world.time - by.super.uppedAt > 0.1) return;
        const { x: rx, y: ry, z: rz } = by.super;
        for (let i = 0; i < 26; i++) {
          jet(rx, ry + 1 + i * 0.6, rz, 0, rng.range(30, 62), 0, 1.7, i % 3 ? EFFECTS.dust : EFFECTS.soot, 0.8);
          flame(rx + rng.range(-1, 1), ry + i * 0.5, rz + rng.range(-1, 1), 2.2, 0.7);
        }
        rings.star(x, y + 3, z, 13, 0.34, EFFECTS.star, 0);
        if (feel.near(x, z) > 0.1) words.say('KRAKOOM!', x, y + 6, z, 0.5, 0.1);
      } else if (kind === 'wheels') {
        rings.star(x, y + 2, z, 18, 0.4, EFFECTS.star, 0);
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TURN;
          cloud(x + Math.sin(a) * 3, y + 1.4, z + Math.cos(a) * 3, 4.4, 1.2, Math.sin(a) * 22, Math.cos(a) * 22,
            i % 2 ? EFFECTS.soot : EFFECTS.smoke);
        }
        if (feel.near(x, z) > 0.1) words.say('KRAKOOM!', x, y + 6, z, 0.5, 0.1);
      }
      if (kind === 'round' || kind === 'wheels') feel.at(x, z, 1, 'tower');
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  /** Fire wraps the nose and streams off behind; what it drops keeps burning on the road. */
  function comet(f) {
    const view = viewOf(f);
    if (!view) return;
    const heat = f.super.wind > 0 ? 1 - f.super.wind / ULTIMATES.wind : 1;
    const { vx, vz } = f.body;
    for (let i = 0; i < 2 + heat * 4; i++) {
      const a = rng.range(0, TURN);
      view.spot(Math.sin(a) * 1.6, 1 + Math.cos(a) * 1.1, rng.range(-2.6, 2.6), spot);
      flame(spot.x, spot.y, spot.z, 1.4 + heat * 1.3, 0.34, vx * 0.55, vz * 0.55);
    }
    if (f.super.wind > 0) return;
    view.spot(rng.range(-1, 1), 0.4, -2.4, spot);
    flame(spot.x, spot.y, spot.z, 2, 0.9);
    jet(spot.x, spot.y + 1, spot.z, vx * 0.1, 4, vz * 0.1, 1.8, EFFECTS.soot, 0.7);
    if (beat > 0) return;
    view.spot(0, 1.2, 3.4, spot);
    rings.ring(spot.x, spot.y, spot.z, Math.sin(f.yaw), 0, Math.cos(f.yaw), 4.6, 0.22, EFFECTS.flameCore);
    feel.own(f, SHAKE.light, 'land');
  }

  function ringOfFire(f) {
    const { x, y, z, wind, missed } = f.super;
    if (missed) return;
    const lit = wind > 0 ? 1 - wind / ULTIMATES.wind : 0.35; // it drops once the bell goes, so the fight can be seen
    for (let i = 0; i < 6; i++) {
      const a = rng.range(0, TURN);
      const r = round.ring + rng.range(-0.3, 0.3);
      flame(x + Math.sin(a) * r, y + 0.4, z + Math.cos(a) * r, 0.9 + lit * 1.6, 0.42);
    }
    if (beat <= 0) rings.ring(x, y + 0.15, z, 0, 1, 0, round.ring, 0.24, wind > 0 ? EFFECTS.danger : EFFECTS.flame);
  }

  return (dt) => {
    for (const f of world.fighters) {
      if (f.super.on === 'wheels') comet(f);
      else if (f.super.on === 'round') ringOfFire(f);
    }
    beat = beat <= 0 ? 0.11 : beat - dt;
  };
}
