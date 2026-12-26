import { listen } from './listen.js';

export default function warbringer(world, { sparks, dust, flame, cloud }, { rings, words, feel }) {
  listen(world, {
    siegeFire({ x, y, z, yaw }) {
      const [dx, dz] = [Math.sin(yaw), Math.cos(yaw)];
      rings.ring(x, y, z, dx, 0, dz, 4.8, 0.19, 0xf9b63b);
      sparks(18, x, y, z, dx, 0.24, dz, 24, 0xffd64b, 0.2);
      flame(x, y, z, 2.2, 0.22, dx * 6, dz * 6);
      cloud(x, y, z, 1.65, 0.54, dx * 3, dz * 3, 0xd2c8a2);
      feel.at(x, z, 0.36, 'slam');
    },
    dugIn({ x, y, z, reach }) {
      rings.ring(x, y + 0.2, z, 0, 1, 0, reach * 2, 0.25, 0xb0a471);
      dust(10, x, y, z, 7, 1.6);
    },
    mineOut: ({ x, y, z }) => sparks(5, x, y, z, 0, 1, 0, 8, 0xffd04b, 0.16),
    coaxRound: ({ x, y, z, yaw }) => flame(x, y, z, 0.7, 0.08, Math.sin(yaw) * 8, Math.cos(yaw) * 8),
    finishBlow({ by, target, last }) {
      if (by.def.id !== 'warbringer' || !last) return;
      const { x, y, z } = target.body;
      words.say('COURT MARTIAL', x, y + 4, z, 0.36, -0.05);
      rings.star(x, y + 1, z, 9, 0.2, 0xffbe41, 0);
      sparks(35, x, y, z, 0, 1, 0, 23, 0xffeacd, 0.45);
    },
  });
}
