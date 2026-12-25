// Hellblock's paint. Orange is his signature; everything else stays dull so it carries.
import { METALS } from '../../parts/metals.js';

export const HELLBLOCK_COLORS = {
  ...METALS,
  body: { hex: 0xff7a1a, shine: 0.4, wear: 0.55, skin: 'scuffs' },
  shade: { hex: 0xc9540f, shine: 0.3, wear: 0.65, skin: 'scuffs' },
  stripe: { hex: 0x241d22, shine: 0.3, wear: 0.35 },
};
