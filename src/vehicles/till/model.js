// A fastidious host in a very slow car.
import { METALS } from '../../parts/metals.js';
import { assemble } from '../../parts/assemble.js';
import { thrifty } from '../../parts/fittings.js';
import { PORTRAIT } from './portrait.js';
import { COAT } from './tailor.js';
import { LIMBS } from './limbs.js';
import { BOOTH } from './booth.js';
import { INVITATION } from './invitation.js';

const lacquer = (hex) => ({ hex, shine: 0.651, wear: 0.189, skin: 'polish' });
export const MODEL = {
  colors: {
    ...METALS,
    body: lacquer(0xaa1c21), shade: lacquer(0x201b24), trim: lacquer(0xffdb9a),
    gold: lacquer(0xf3b142), antique: lacquer(0xbb7b31), umber: lacquer(0x743416),
    ivory: lacquer(0xffeac6), linen: lacquer(0xd7a96c), lapel: lacquer(0x39303b),
    ruby: lacquer(0xf12d24), wine: lacquer(0x621124),
    aqua: { hex: 0x88efdd }, glint: { hex: 0xe5feef }, blush: { hex: 0xffe6a6 }, flare: { hex: 0xff8515 },
  },
  decals: {},
  parts: assemble([LIMBS, COAT, PORTRAIT, BOOTH, INVITATION]).map(thrifty),
};
