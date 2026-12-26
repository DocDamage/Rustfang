import { listen } from './listen.js';

export default function blacktop(world, { sparks, cloud, flame }, { words, rings }) {
  const flash = ({ x, y, z, dirX, dirZ }) => {
    sparks(22, x, y, z, dirX, 0.3, dirZ, 24, 0xffce6a, 0.17);
    rings.ring(x, y, z, dirX, 0, dirZ, 4.8, 0.18, 0xffba66);
  };
  listen(world, {
    bothBarrels: flash,
    hotAir: flash,
    tailSmoke({ x, y, z, radius, life }) {
      for (let i = 0; i < 5; i++) cloud(x, y, z, radius, life, Math.sin(i * 2), Math.cos(i * 2), 0x302c34);
    },
    finishBlow({ by, target, last }) {
      if (by.def.id !== 'blacktop' || !last) return;
      const { x, y, z } = target.body;
      flash({ x, y: y + 2, z, dirX: Math.sin(by.yaw), dirZ: Math.cos(by.yaw) });
      words.say('NO CONTEST', x, y + 4, z, 0.36, -0.1);
    },
  });
  let beat = 0;
  return (dt) => {
    if ((beat -= dt) > 0) return;
    beat = 0.08;
    for (const s of world.flyers) {
      if (s.life <= 0 || s.kind !== 'lick') continue;
      flame(s.x, s.y, s.z, 1.4, 0.22, 0, 0);
      cloud(s.x, s.y, s.z, 1.5, 0.45, 0, 0, 0x54444c);
    }
    for (const f of world.fighters) {
      if (f.super.on !== 'boulevard' || f.super.wind <= 0) continue;
      cloud(f.body.x, f.body.y + 0.4, f.body.z, 2.2, 0.53, 0, 0, 0xccccbe);
    }
  };
}
