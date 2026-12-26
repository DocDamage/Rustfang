// Skidrift: tyre smoke, blue-white current, and a word or two about how slow you are.
import { Vector3 } from 'three';
import { EFFECTS, SHAKE } from '../../config/effects.js';
import { listen } from './listen.js';

const RED = 0xde2230;
const LIVE = 0xc4f4ff;
const LEMON = 0xffe11a;
const SMOKE = [0xd8d4dc, 0xb7b1bd, 0x9a94a2];
const at = new Vector3();

export default function skidrift(world, kit, { rings, words, feel, gore }, viewOf) {
  const { rng, sparks, chunks, dust, jet, cloud, flame } = kit;
  const isHim = (f) => f?.def?.id === 'skidrift';
  const tilt = () => rng.range(-0.18, 0.18);
  const loud = (x, z, least = 0.3) => feel.near(x, z) > least;
  let beat = 0;

  /** A cut with the mains in it. */
  function zap(x, y, z, dx, dz, power = 1) {
    sparks(Math.round(6 * power), x, y, z, dx, 0.4, dz, 15 * power, LIVE, 0.24);
    sparks(Math.round(3 * power), x, y, z, -dz, 0.6, dx, 12, LEMON, 0.2);
    if (power > 1.2) rings.star(x, y, z, 2.2 * power, 0.12, LIVE, rng.range(0, 6));
  }

  /** Rubber, left behind and on its way up. */
  function burn(f, n, size = 1.3) {
    const { x, y, z } = f.body;
    const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
    for (let i = 0; i < n; i++) {
      const side = rng.range(-0.8, 0.8);
      jet(x - sin * 1.3 + cos * side, y + 0.3, z - cos * 1.3 - sin * side, -sin * 6, rng.range(1, 4), -cos * 6, size,
        SMOKE[i % 3], 0.5);
    }
  }

  function bank({ x, y, z, nx, nz }, size, word) {
    rings.ring(x, y + 0.6, z, nx, 0, nz, size, 0.28, LEMON);
    rings.star(x, y + 0.6, z, size * 0.7, 0.14, EFFECTS.star, rng.range(0, 6));
    sparks(12, x, y + 0.5, z, nx, 0.6, nz, 17, LIVE, 0.28);
    chunks(5, x, y, z, EFFECTS.rubble, 9, 0);
    if (loud(x, z)) words.say(word, x + nx, y + 2.4, z + nz, 0.24, tilt());
  }

  listen(world, {
    hit({ attacker: a, heavy, shot, x, y, z, dirX, dirZ }) {
      if (isHim(a) && !shot) zap(x, y, z, dirX, dirZ, heavy ? 1.6 : 0.8);
    },
    skidSpin({ by: f, x, y, z, reach }) {
      rings.ring(x, y + 0.5, z, 0, 1, 0, reach * 2, 0.2, LIVE);
      burn(f, 5, 1.6);
      for (let i = 0; i < 4; i++) {
        const a = rng.range(0, Math.PI * 2);
        sparks(1, x + Math.sin(a) * reach * 0.6, y + 0.4, z + Math.cos(a) * reach * 0.6, Math.cos(a), 0.3, -Math.sin(a),
          14, LIVE, 0.24);
      }
    },
    skidBackfire({ by: f, x, y, z, dx, dz }) {
      for (let i = 0; i < 4; i++) flame(x + dx * i * 0.5, y - 0.3, z + dz * i * 0.5, 1.3, 0.25, dx * 12, dz * 12);
      sparks(14, x, y, z, dx, 0.12, dz, 40, EFFECTS.spark, 0.4);
      jet(x, y, z, dx * 9, 1, dz * 9, 1.4, EFFECTS.smoke, 0.5);
      if (loud(x, z)) words.say(rng.pick(['BLAM!', 'POP!', 'BANG!']), x + dx * 2, y + 1.6, z + dz * 2, 0.18, tilt());
      feel.own(f, SHAKE.light * 0.6, 'dash');
    },
    skidSmoke({ x, y, z, time }) {
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2;
        cloud(x + Math.sin(a) * 1.8, y + rng.range(0.6, 2.6), z + Math.cos(a) * 1.8, 2.6, time * 0.8, Math.sin(a) * 4,
          Math.cos(a) * 4, SMOKE[i % 3]);
      }
      if (loud(x, z)) words.say('POOF!', x, y + 3.6, z, 0.24, tilt());
    },
    skidBounce: (e) => bank(e, 4, rng.pick(['BING!', 'BONG!', 'DING!'])),
    skidBumper({ x, y, z, count }) {
      rings.star(x, y, z, 5, 0.2, LEMON, rng.range(0, 6));
      zap(x, y, z, 0, 1, 2);
      if (loud(x, z, 0.2)) words.say(`${count * 1000}!`, x, y + 3, z, 0.34, tilt());
    },
    skidPlunger(f) {
      const { x, y, z } = f.body;
      burn(f, 12, 2);
      rings.ring(x, y + 1, z, Math.sin(f.yaw), 0, Math.cos(f.yaw), 6, 0.3, RED);
      feel.own(f, SHAKE.light, 'dash');
    },
    skidCut({ by: f, target: t, last }) {
      const { x, y, z } = t.body;
      const [dx, dz] = [Math.sin(f.yaw), Math.cos(f.yaw)];
      zap(x - dx * 0.8, y + rng.range(1, 3), z - dz * 0.8, dx, dz, last ? 2.6 : 0.9);
      if (!last) return;
      gore.line(x, y + 1.8, z, dx, dz, y);
      if (loud(x, z, 0.2)) words.say('...AND ONE!', x, y + 4.4, z, 0.36, tilt());
      feel.own(f, SHAKE.slam * 0.7, 'slam');
    },
    skidStumble: (f) => loud(f.body.x, f.body.z) && words.say('OOPS.', f.body.x, f.body.y + 4.4, f.body.z, 0.2, tilt()),
    skidTurned({ body: { x, y, z } }) {
      rings.ring(x, y + 2, z, 0, 1, 0, 5, 0.2, LEMON);
      if (loud(x, z)) words.say('MISSED ME!', x, y + 4.6, z, 0.22, tilt());
    },
    skidOffWall(e) {
      dust(6, e.x, e.y, e.z, 7, 1.2);
      chunks(5, e.x, e.y, e.z, EFFECTS.rubble, 8, 0);
    },
    skidDiscHit: ({ x, y, z }) => zap(x, y, z, 0, 0, 1.4),
    skidDiscTurn: (s) => rings.ring(s.x, s.y, s.z, 0, 1, 0, 3.4, 0.24, LIVE),
    skidCatch({ by: f, x, y, z, again }) {
      rings.ring(x, y + 0.4, z, 0, 1, 0, 3.4, 0.2, LEMON);
      if (loud(x, z)) words.say(again ? 'GOT YOU!' : 'WHOOPS!', x, y + 2.2, z, 0.2, tilt());
      feel.own(f, SHAKE.light * 0.4, 'dash');
    },
    skidTurn: (f) => burn(f, 9, 2),
    skidLine: (f) => rings.ring(f.body.x, f.body.y + 1, f.body.z, Math.sin(f.yaw), 0, Math.cos(f.yaw), 6, 0.24, RED),
    skidDash: (f) => burn(f, 6, 1.4),
    skidThrough({ x, y, z, dx, dz }) {
      zap(x, y, z, dx, dz, 2);
      gore.line(x, y, z, dx, dz, y - 1.6);
    },
    ultGo({ by: f, kind }) {
      if (kind !== 'skidlanes' && kind !== 'skidchain') return;
      const { x, y, z } = f.body;
      rings.ring(x, y + 0.4, z, 0, 1, 0, 12, 0.35, RED);
      burn(f, 14, 2.4);
      if (loud(x, z, 0.12)) words.say('NO BRAKES!', x, y + 4.6, z, 0.46, tilt());
    },
    finishBlow({ by: f, target: t, step, last }) {
      if (!isHim(f)) return;
      const { x, y, z } = t.body;
      zap(x, y + 1.8, z, rng.range(-1, 1), rng.range(-1, 1), last ? 3 : 1.6);
      if (step < 3) rings.ring(x, y + 0.3 + step * 0.8, z, 0, 1, 0, 7, 0.3, step % 2 ? LEMON : LIVE);
      if (step === 3) gore.spill(8, x, y + 2, z, 9, y);
      if (step === 3 && loud(x, z, 0.12)) words.say('YOINK!', x, y + 4.6, z, 0.28, tilt());
      if (!last) return;
      rings.star(x, y + 1.6, z, 8, 0.24, EFFECTS.star, 0);
      if (loud(x, z, 0.12)) words.say('WRONG WAY!', x, y + 5.4, z, 0.46, tilt());
    },
  });

  /** Current on both edges for as long as they are out. */
  function arcs(f) {
    for (const name of ['barBladeL', 'barBladeR']) {
      if (viewOf(f)?.partAt(name, at)) sparks(1, at.x, at.y, at.z, 0, 0.6, 0, 7, LIVE, 0.16);
    }
  }

  return (dt) => {
    beat -= dt;
    if (beat > 0 || dt <= 0) return;
    beat = 0.04;
    for (const s of world.flyers) {
      if (s.life > 0 && s.kind === 'roundtrip') sparks(1, s.x, s.y - 0.4, s.z, 0, 0.2, 0, 8, LIVE, 0.2);
    }
    for (const f of world.fighters) {
      if (!f.alive || !isHim(f)) continue;
      if (f.smokeUntil > world.time && rng.next() < 0.7) {
        const { x, y, z } = f.body;
        cloud(x + rng.range(-1, 1), y + 1, z + rng.range(-1, 1), 1.9, 0.7, 0, 0, SMOKE[Math.floor(rng.next() * 3)]);
      }
      const { on, wind } = f.super;
      const going = on || f.tactic.on === 'road_razor';
      if (going && f.form === 'car') burn(f, wind > 0 ? 2 : 1, 1.5);
      if (going || f.tactic.on === 'death_spiral' || f.attack.move?.heavy) arcs(f);
    }
  };
}
