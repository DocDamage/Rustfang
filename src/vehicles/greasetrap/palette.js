// Grease Trap's paint. Hot pink is the signature; cream, soot and greasy tin stay dull so it carries.
import { METALS } from '../../parts/metals.js';

export const GREASETRAP_COLORS = {
  ...METALS,
  body: { hex: 0xff3f9e, shine: 0.4, wear: 0.6, skin: 'scuffs' },
  shade: { hex: 0xb0246c, shine: 0.3, wear: 0.65, skin: 'scuffs' },
  trim: { hex: 0x2b1f2c, shine: 0.25, wear: 0.4 },
  tin: { hex: 0xa09c94, shine: 0.55, wear: 0.85, skin: 'machined' },
  pig: { hex: 0xff9fca, shine: 0.3, wear: 0.4, skin: 'scuffs' },
  snout: { hex: 0xe56aa3, shine: 0.3, wear: 0.4 },
  tooth: { hex: 0xf3e8c4, shine: 0.2, wear: 0.55 },
  mustard: { hex: 0xd6a22b, shine: 0.25, wear: 0.4 },
  relish: { hex: 0x66733a, shine: 0.25, wear: 0.4 },
  gravy: { hex: 0x63402b, shine: 0.25, wear: 0.4 },
  grease: { hex: 0xa67c22, shine: 0.9, wear: 0.2 },
  wood: { hex: 0x84643f, shine: 0, wear: 0.7, skin: 'scuffs' },
  slate: { hex: 0x2a3431, shine: 0, wear: 0.3 },
  linen: { hex: 0xd9ceb0, shine: 0, wear: 0.7, skin: 'cloth' },
};
