import { listen } from './listen.js';

const MINT = 0x12e6b8;
const GOLD = 0xff8b21;

export default function machwraith(world, { sparks, jet, dust }, { rings, feel, words }) {
  function boom(f) {
    const { x, y, z } = f.body;
    rings.ring(x, y + 1, z, Math.sin(f.yaw), 0, Math.cos(f.yaw), 7, 0.3, MINT);
    sparks(10, x, y + 1, z, 0, 1, 0, 15, MINT, 0.3);
  }
  listen(world, {
    machPass: boom,
    machPunch: boom,
    carMoveGo: ({ by }) => by.def.id === 'machwraith' && boom(by),
    blast({ x, y, z, id, size }) {
      if (id !== 'machCrash' && id !== 'machDart') return;
      rings.ring(x, y + 0.25, z, 0, 1, 0, size * 1.8, 0.32, MINT);
      sparks(16, x, y, z, 0, 1, 0, 22, GOLD, 0.35);
      if (id === 'machCrash') dust(12, x, y, z, size, 2);
    },
    finishBlow({ by, target, last }) {
      if (by.def.id !== 'machwraith') return;
      boom(by);
      if (!last) return;
      const { x, y, z } = target.body;
      feel.at(x, z, 1, 'slam');
      dust(18, x, y, z, 9, 2.4);
      if (feel.near(x, z) > 0.18) words.say('WHAM!', x, y + 4, z, 0.42, 0.1);
    },
  });
  let wait = 0;
  return (dt) => {
    wait -= dt;
    if (dt <= 0 || wait > 0) return;
    wait = 0.036;
    for (const f of world.fighters) {
      if (!f.alive || f.def.id !== 'machwraith' || f.form !== 'car') continue;
      const { x, y, z } = f.body;
      const sin = Math.sin(f.yaw);
      const cos = Math.cos(f.yaw);
      const wash = f.tactic.on === 'jet_wash';
      const speed = wash ? 34 : f.car.boosting || f.super.on || f.tactic.on ? 16 : 4;
      for (const w of [-0.52, 0.52]) {
        jet(x + cos * w - 1.6 * sin, y + 0.8, z - sin * w - 1.6 * cos, -speed * sin + 4 * w, 0,
          -speed * cos, wash ? 1.8 : 0.6, MINT, wash ? 0.4 : 0.2);
      }
    }
  };
}
