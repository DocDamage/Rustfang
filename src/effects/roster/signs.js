import { SIGN_PARTS } from '../../config/signature.js';

export function signEffects(world, kit, { rings }) {
  world.events.on('signWind', ({ by, id }) => {
    const { x, y, z } = by.body;
    const height = { crest: 3.5, relic: 2.2, discipline: 0.6 }[SIGN_PARTS[id].socket];
    const h = by.form === 'car' ? height * 0.44 : height;
    rings.ring(x, y + h, z, 0, 1, 0, 3, 0.27, by.def.signature);
    kit.sparks(6, x, y + h, z, 0, 1, 0, 7, by.def.signature, 0.24);
  });
  world.events.on('signTell', ({ by, x, y, z, what, size = 1 }) => {
    if (x == null) {
      kit.sparks(10, by.body.x, by.body.y + 1, by.body.z, 0, 1, 0, 12, by.def.signature, 0.29);
      return;
    }
    const hue = by.def.signature;
    switch (what) {
      case 'smog': return kit.cloud(x, y, z, 5, 0.6, 0, 0, hue);
      case 'fire': return kit.flame(x, y, z, size, 0.48, 0, 0);
      case 'ghost':
        for (let h = 0; h < 4; h++) kit.jet(x, y + h * 0.56, z, 0, 0.5, 0, 1.4 - h * 0.15, hue, 0.72);
        break;
      case 'oil': return rings.ring(x, y, z, 0, 1, 0, size * 2, 0.52, 0x211e25);
      case 'trail': case 'chain': return kit.jet(x, y, z, 0, 0.15, 0, size, hue, what === 'trail' ? 1.4 : 0.13);
      case 'anchor': case 'warning': case 'cut': return rings.star(x, y, z, size * 1.7, 0.14, hue, by.yaw);
      default: return rings.ring(x, y, z, 0, 1, 0, size * 2, 0.4, hue);
    }
  });
}
