// Tombhaul: earth, stone dust, and rings that go along the ground.
import { EFFECTS, SHAKE } from '../../config/effects.js';
import { Vector3 } from 'three';
import { listen } from './listen.js';

const VIOLET = 0x8a3ff0;
const FIRE = 0xff7418;
const SOIL = [0x4a3222, 0x6a4a30, 0x2c2018];
const BONE = 0xe9dfc4;
const at = new Vector3();

export default function tombhaul(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust, jet, cloud, flame } = kit;
  const isHim = (f) => f?.def?.id === 'tombhaul';
  const tilt = () => rng.range(-0.18, 0.18);
  const loud = (x, z, least = 0.3) => feel.near(x, z) > least;
  let beat = 0;

  /** Everything within `reach` that was lying on the ground is not any more. */
  function heave(x, y, z, reach) {
    rings.ring(x, y + 0.25, z, 0, 1, 0, reach * 2, 0.4, VIOLET);
    rings.ring(x, y + 0.15, z, 0, 1, 0, reach * 1.4, 0.3, EFFECTS.dust);
    chunks(Math.round(reach * 2.5), x, y + 0.3, z, [...SOIL, ...EFFECTS.rubble], 8 + reach, y);
    dust(Math.round(reach * 1.6), x, y, z, 5 + reach, 1.8);
    for (let i = 0; i < reach * 2; i++) {
      const a = rng.range(0, Math.PI * 2);
      const far = reach * rng.range(0.5, 0.95);
      jet(x + Math.sin(a) * far, y + 0.1, z + Math.cos(a) * far, 0, rng.range(7, 14), 0, 0.9, SOIL[i % 3], 0.4);
    }
    feel.at(x, z, Math.min(1, reach * 0.09), 'slam');
  }

  function flash(x, y, z, size) {
    for (let i = 0; i < size * 2; i++) flame(x + rng.range(-1, 1), y - 0.4, z + rng.range(-1, 1), 1.8, 0.5, 0, 0);
    sparks(Math.round(size * 4), x, y, z, 0, 1, 0, 18, FIRE, 0.3);
    chunks(Math.round(size * 3), x, y, z, [BONE, ...SOIL], 14, y - 1);
  }

  listen(world, {
    hit({ attacker: a, heavy, shot, x, y, z, dirX, dirZ }) {
      if (!isHim(a) || shot) return;
      sparks(heavy ? 9 : 3, x, y, z, dirX, 0.6, dirZ, 13, FIRE, 0.28);
      chunks(heavy ? 9 : 3, x, y, z, [0xa49f98, 0x7c7872, 0x5f7a3a], 11, a.body.y);
    },
    land(f) {
      if (!isHim(f) || f.body.landSpeed < 13) return;
      const { x, y, z } = f.body;
      rings.ring(x, y + 0.2, z, 0, 1, 0, 9, 0.3, EFFECTS.dust);
      chunks(12, x, y + 0.3, z, EFFECTS.rubble, 12, y);
    },
    carMove({ by: f, id }) {
      if (!isHim(f)) return;
      const { x, y, z } = f.body;
      if (id === 'grave_rush' || id === 'skullshot') return;
      for (const side of [-1, 1]) jet(x + Math.cos(f.yaw) * side * 1.4, y + 0.5, z - Math.sin(f.yaw) * side * 1.4, side,
        2,
        0, 1.2, 0xe8e2d8, 0.35);
    },
    skullOut({ by: f, x, y, z }) {
      flash(x, y, z, 3);
      cloud(x, y, z, 1.8, 0.6, Math.sin(f.yaw) * 5, Math.cos(f.yaw) * 5, 0xb9b0a4);
      if (loud(x, z)) words.say('THOOM!', x, y + 2, z, 0.24, tilt());
      feel.own(f, SHAKE.light, 'dash');
    },
    quake({ by: f, x, y, z, reach }) {
      heave(x, y, z, reach);
      if (reach > 5 && loud(x, z)) words.say('BOOM!', x, y + 3, z, 0.3, tilt());
      feel.own(f, SHAKE.slam * 0.6, 'slam');
    },
    carCrash({ by: f, x, y, z }) {
      chunks(18, x, y, z, EFFECTS.rubble, 14, y - 1);
      dust(8, x, y - 1, z, 9, 2);
      feel.own(f, SHAKE.slam, 'slam');
    },
    shrugged({ f }) {
      const { x, y, z } = f.body;
      sparks(10, x + Math.sin(f.yaw) * 2.6, y + 1.3, z + Math.cos(f.yaw) * 2.6, 0, 1, 0, 14, 0xffffff, 0.3);
      if (loud(x, z)) words.say('NOPE.', x, y + 3.4, z, 0.2, tilt());
    },
    highway(f) {
      const { x, y, z } = f.body;
      dust(16, x, y, z, 14, 2.2);
      rings.ring(x, y + 1.2, z, Math.sin(f.yaw), 0, Math.cos(f.yaw), 7, 0.3, VIOLET);
      if (loud(x, z)) words.say('VRRROOOM!', x, y + 3.5, z, 0.34, tilt());
      feel.own(f, SHAKE.slam * 0.7, 'dash');
    },
    buried({ x, y, z }) {
      heave(x, y, z, 7);
      rings.star(x, y + 1, z, 7, 0.2, EFFECTS.star, 0);
      gore.spill(6, x, y + 1, z, 10, y);
      if (loud(x, z, 0.15)) words.say('SIX FEET!', x, y + 4.5, z, 0.4, tilt());
    },
    tyreHop({ x, y, z }) {
      dust(3, x, y - 1, z, 5, 1);
      if (loud(x, z, 0.5)) words.say('BOING!', x, y + 1.4, z, 0.16, tilt());
    },
    ploughed({ x, y, z }) {
      chunks(6, x, y + 1, z, [...EFFECTS.rubble, ...SOIL], 17, y);
      dust(4, x, y, z, 12, 2.4);
    },
    ultGo({ by: f, kind }) {
      if (kind !== 'crusher' && kind !== 'crawl') return;
      const { x, y, z } = f.body;
      heave(x, y, z, 8);
      if (loud(x, z, 0.12)) words.say(kind === 'crawl' ? 'RRRAAAGH!' : 'HOOOONK!', x, y + 5, z, 0.46, tilt());
    },
    blast({ id, x, y, z }) {
      if (id === 'skull' || id === 'highway' || id === 'crusher') {
        flash(x, y, z, id === 'skull' ? 5 : 7);
        if (loud(x, z, 0.25)) words.say('KRAKOOM!', x, y + 3, z, 0.32, tilt());
      } else if (id === 'tyre') chunks(9, x, y, z, [0x2a282d], 11, y - 1);
    },
    finishBlow({ by: f, target: t, step, last }) {
      if (!isHim(f)) return;
      const { x, y, z } = t.body;
      if (step === 2) {
        if (loud(x, z, 0.12)) words.say('HEH. HEH. HEH.', f.body.x, f.body.y + 5.4, f.body.z, 0.26, tilt());
        return;
      }
      heave(x, y, z, last ? 7 : 2.5 + step);
      gore.spill(last ? 14 : 5, x, y + 1.4, z, last ? 14 : 9, y);
      if (!last) return;
      rings.star(x, y + 1.6, z, 8, 0.24, EFFECTS.star, 0);
      if (loud(x, z, 0.12)) words.say('R.I.P.', x, y + 6, z, 0.46, 0);
    },
  });

  /** Dirt off the back wheels, and fire where the blower is. */
  function churn(f, much) {
    const { x, y, z } = f.body;
    const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
    for (const side of [-1.3, 1.3]) {
      jet(x - sin * 2 + cos * side, y + 0.5, z - cos * 2 - sin * side, -sin * 9, rng.range(4, 9), -cos * 9, 1.3,
        SOIL[Math.floor(rng.next() * 3)], 0.5);
      if (much) {
        flame(x + sin * 1.4 + cos * side * 0.5, y + 3, z + cos * 1.4 - sin * side * 0.5, 1.3, 0.3, 0, 0);
        dust(1, x + cos * side * 1.4, y, z - sin * side * 1.4, 7, 2);
      }
    }
  }

  return (dt) => {
    beat -= dt;
    if (beat > 0 || dt <= 0) return;
    beat = 0.035;
    for (const s of world.flyers) {
      if (s.life <= 0) continue;
      if (s.kind === 'skull') {
        flame(s.x - s.vx * 0.02, s.y - 0.4, s.z - s.vz * 0.02, 1.4, 0.4, 0, 0);
        jet(s.x, s.y, s.z, -s.vx * 0.1, 1, -s.vz * 0.1, 0.9, VIOLET, 0.35);
      } else if (s.kind === 'tyre' && rng.next() < 0.6) dust(1, s.x, s.y - 1, s.z, 4, 1);
    }
    for (const f of world.fighters) {
      if (!f.alive || !isHim(f)) continue;
      const { on, wind } = f.super;
      if ((on === 'highway' || on === 'crusher') && wind <= 0) churn(f, true);
      else if (f.tactic.on === 'grave_rush' && f.tactic.phase === 'go') churn(f, false);
      else if (f.attack.move?.id === 'tire_grinder' && viewOf(f)?.partAt('frontWheelL', at)) {
        jet(at.x, at.y, at.z, 0, 6, 0, 0.7, SOIL[1], 0.35);
        sparks(1, at.x, at.y, at.z, 0, 1, 0, 9, FIRE, 0.22);
      }
    }
  };
}
