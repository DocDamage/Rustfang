import { listen } from './listen.js';

const ICE = 0x5cc8ff;

export default function skyreaver(world, { jet, sparks, dust }, { rings, words, feel }) {
  function slam({ x, y, z, reach }) {
    rings.ring(x, y + 0.2, z, 0, 1, 0, reach * 2, 0.4, ICE);
    dust(10, x, y, z, reach, 2);
    sparks(18, x, y, z, 0, 1, 0, 14, ICE, 0.28);
    feel.at(x, z, 0.7, 'slam');
  }
  listen(world, {
    skyLanding: slam,
    starfall: slam,
    skyShot: ({ x, y, z, yaw }) => sparks(6, x, y, z, Math.sin(yaw), 0, Math.cos(yaw), 8, ICE, 0.2),
    skyBurn: ({ x, y, z }) => sparks(15, x, y, z, 0, 1, 0, 11, ICE, 0.25),
    skyLock({ target }) {
      const { x, y, z } = target.body;
      if (feel.near(x, z) > 0.3) words.say('LOCK!', x, y + 4, z, 0.22, 0.12);
    },
    finishBlow({ by, last }) {
      if (by.def.id !== 'skyreaver' || !last) return;
      const { x, y, z } = by.body;
      slam({ x, y, z, reach: 7 });
      if (feel.near(x, z) > 0.2) words.say('THUD!', x, y + 4, z, 0.4, 0);
    },
  });
  let wait = 0;
  return (dt) => {
    wait -= dt;
    if (dt <= 0 || wait > 0) return;
    wait = 0.04;
    for (const s of world.flyers) {
      if (s.life > 0 && s.kind === 'skyMicro') jet(s.x, s.y, s.z, -s.vx * 0.1, 0, -s.vz * 0.1, 0.6, ICE, 0.3);
    }
    for (const f of world.fighters) {
      if (!f.alive || f.def.id !== 'skyreaver' || f.form !== 'car') continue;
      const { x, y, z } = f.body;
      const sin = Math.sin(f.yaw);
      const cos = Math.cos(f.yaw);
      const thrust = f.car.boosting || f.super.on ? 17 : 5;
      for (const side of [-0.5, 0.5]) {
        jet(x + side * cos - 2 * sin, y + 0.84, z - side * sin - 2 * cos, -sin * thrust, -1, -cos * thrust,
          0.5, ICE, 0.19);
      }
    }
  };
}
