// Grease Trap: flame, steam, and a fine mist of what was in the fryer.
import { EFFECTS, SHAKE } from '../../config/effects.js';
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { Vector3 } from 'three';
import { listen } from './listen.js';

const PINK = 0xff3f9e;
const GREASE = [0xffb02e, 0xd99a4a, 0x7a3a26];
const STEAM = 0xe8e2d8;
const TURN = Math.PI * 2;
const door = new Vector3();

export default function greasetrap(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust, jet, cloud, flame } = kit;
  const isHim = (f) => f?.def?.id === 'greasetrap';
  const tilt = () => rng.range(-0.18, 0.18);
  const loud = (x, z, least = 0.3) => feel.near(x, z) > least;
  let beat = 0;

  function splash(x, y, z, count, floor) {
    chunks(count, x, y, z, GREASE, 13, floor);
    for (let i = 0; i < count / 3; i++) flame(x + rng.range(-1.4, 1.4), y - 0.6, z + rng.range(-1.4, 1.4), 1.6, 0.7, 0,
      0);
  }

  /** What comes out of the door. */
  function blaze(f) {
    if (!viewOf(f)?.partAt('oven', door)) return;
    const [x, y, z] = [door.x + Math.sin(f.yaw) * 0.6, door.y, door.z + Math.cos(f.yaw) * 0.6];
    for (let i = 0; i < 5; i++) {
      const a = f.yaw + rng.range(-1, 1) * SUPERS.greasefire.half * 0.8;
      const speed = rng.range(20, 32);
      const far = rng.next();
      flame(x + Math.sin(a) * far * 10, y - 0.6 - far * 0.9, z + Math.cos(a) * far * 10, 1 + far * 2.4, 0.4,
        Math.sin(a) * speed * 0.4, Math.cos(a) * speed * 0.4);
      jet(x, y, z, Math.sin(a) * speed, rng.range(-1, 3), Math.cos(a) * speed, 1 + rng.next(), i % 2 ? 0xffb02e
        : 0xff7a1a,
        0.42);
    }
    chunks(1, x, y, z, GREASE, 16, f.body.y);
  }

  listen(world, {
    hit({ attacker: a, heavy, shot, x, y, z, dirX, dirZ }) {
      if (!isHim(a) || shot) return;
      sparks(heavy ? 9 : 3, x, y, z, dirX, 0.6, dirZ, 12, 0xffb02e, 0.26);
      chunks(heavy ? 8 : 3, x, y, z, GREASE, 11, a.body.y);
      if (heavy) dust(4, x, a.body.y, z, 9, 1.4);
    },
    land(f) {
      if (!isHim(f) || f.form !== 'robot' || f.body.landSpeed < 13) return;
      const { x, y, z } = f.body;
      chunks(12, x, y + 0.3, z, EFFECTS.rubble, 12, y);
      rings.ring(x, y + 0.2, z, 0, 1, 0, 8, 0.3, EFFECTS.dust);
    },
    wallTorn({ by: f, x, y, z, nx, nz }) {
      chunks(9, x + nx, y, z + nz, EFFECTS.rubble, 9, 0);
      jet(x + nx, y, z + nz, nx * 6, 1, nz * 6, 1.6, EFFECTS.dust, 0.5);
      feel.own(f, SHAKE.light, 'hold');
    },
    cookerBounce({ x, y, z }) {
      rings.ring(x, y, z, 0, 1, 0, 3.4, 0.2, PINK);
      sparks(8, x, y, z, 0, 1, 0, 9, 0xffd070, 0.24);
      if (loud(x, z)) words.say('BOING!', x, y + 2, z, 0.2, tilt());
    },
    fried({ target: t }) {
      const { x, y, z } = t.body;
      splash(x, y + 1.6, z, 9, y);
      viewOf(t)?.flash(0.7);
      if (loud(x, z)) words.say('WHOOSH!', x, y + 4.8, z, 0.24, tilt());
    },
    dishUp({ by: f, x, y, z }) {
      jet(x, y, z, 0, 14, 0, 1.4, STEAM, 0.4);
      sparks(5, x, y, z, 0, 1, 0, 16, 0xffb02e, 0.24);
      feel.own(f, SHAKE.light, 'dash');
    },
    ultGo({ by: f, kind }) {
      if (kind !== 'special') return;
      const { x, y, z } = f.body;
      rings.ring(x, y + 0.3, z, 0, 1, 0, 12, 0.4, PINK);
      dust(22, x, y, z, 17, 2.4);
      chunks(20, x, y + 0.4, z, EFFECTS.rubble, 16, y);
      if (loud(x, z, 0.15)) words.say('BOING!', x, y + 4, z, 0.44, tilt());
    },
    served({ by: f, x, y, z }) {
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TURN;
        jet(x, y + 0.4, z, Math.sin(a) * 24, 3, Math.cos(a) * 24, 2.6, i % 2 ? EFFECTS.dust : 0xffb02e, 0.85);
      }
      rings.ring(x, y + 0.6, z, 0, 1, 0, ULTIMATES.special.wave.reach * 2, 0.85, PINK);
      rings.ring(x, y + 0.4, z, 0, 1, 0, ULTIMATES.special.wave.reach * 1.7, 0.95, 0xffd070);
      chunks(40, x, y + 1, z, [...EFFECTS.rubble, ...GREASE], 24, y);
      splash(x, y + 1, z, 14, y);
      if (loud(x, z, 0.08)) words.say('KRAKOOM!', x, y + 6, z, 0.6, 0.08);
      feel.at(x, z, 1, 'slam');
      feel.own(f, SHAKE.slam, 'slam');
    },
    blast({ id, x, y, z }) {
      if (id === 'cooker') {
        splash(x, y, z, 24, 0);
        for (let i = 0; i < 9; i++) cloud(x, y, z, 2.4, 0.9, rng.range(-8, 8), rng.range(-8, 8), STEAM);
        if (loud(x, z, 0.15)) words.say('KRAKOOM!', x, y + 4, z, 0.4, tilt());
        feel.at(x, z, 0.7, 'slam');
      } else if (id === 'dinner') splash(x, y, z, 7, 0);
    },
    finishBlow({ by: f, target: t, step, last }) {
      if (!isHim(f)) return;
      const { x, y, z } = t.body;
      if (step === 1) gore.spill(5, x, y + 1.8, z, 9, y);
      if (step === 3) chunks(16, x, y + 3.4, z, [0xfffaf0], 3, y); // salt
      else splash(x, y + 1.4, z, last ? 20 : 8, y);
      if (!last) return;
      rings.star(x, y + 1.8, z, 8, 0.24, EFFECTS.star, 0);
      gore.spill(12, x, y + 1.6, z, 13, y);
      if (loud(x, z, 0.12)) words.say('KAPOW!', x, y + 6, z, 0.42, 0);
      feel.at(x, z, 0.8, 'slam');
    },
  });

  return (dt) => {
    beat -= dt;
    if (beat > 0 || dt <= 0) return;
    beat = 0.035;
    for (const s of world.flyers) {
      if (s.life <= 0) continue;
      if (s.kind === 'cooker') jet(s.x, s.y + 1, s.z, -s.vx * 0.1, 7, -s.vz * 0.1, 0.9 + s.age * 0.5, STEAM, 0.4);
      else if (s.kind === 'dish' && rng.next() < 0.6) flame(s.x, s.y, s.z, 1.3, 0.35, 0, 0);
    }
    for (const f of world.fighters) {
      if (!f.alive || !isHim(f)) continue;
      const { on, step, wind } = f.super;
      if (on === 'greasefire' && step > 0) blaze(f);
      else if (on === 'special' && step === 2) {
        jet(f.body.x, f.body.y + 3, f.body.z, 0, 20, 0, 3, 0xffb02e, 0.3);
      } else if (f.grillUntil > world.time && viewOf(f)?.partAt('oven', door)) {
        jet(door.x, door.y + 0.8, door.z, 0, 3.5, 0, 0.8, STEAM, 0.6);
        if (rng.next() < 0.25) sparks(2, door.x, door.y + 0.6, door.z, 0, 1, 0, 5, 0xffb02e, 0.2);
      } else if (wind > 0 && on === 'dinner') jet(f.body.x, f.body.y + 3, f.body.z, 0, 8, 0, 1.6, STEAM, 0.5);
    }
  };
}
