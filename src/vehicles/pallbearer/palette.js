// Pallbearer's paint. Bone white is his signature; the plum cloth and black trim stay dull so it carries.
import { METALS } from '../../parts/metals.js';

export const PALLBEARER_COLORS = {
  ...METALS,
  body: { hex: 0xefe6cf, shine: 0.4, wear: 0.5, skin: 'scuffs' },
  shade: { hex: 0xc6b897, shine: 0.25, wear: 0.65, skin: 'scuffs' },
  black: { hex: 0x2a232e, shine: 0.45, wear: 0.35 },
  plum: { hex: 0x694469, shine: 0.05, wear: 0.35, skin: 'cloth' },
  grape: { hex: 0x46304c, shine: 0.05, wear: 0.4, skin: 'cloth' },
  satin: { hex: 0x7d5c82, shine: 0.3, wear: 0.25, skin: 'quilt' },
  leather: { hex: 0x3d3044, shine: 0.25, wear: 0.45, skin: 'quilt' },
  wood: { hex: 0x56353c, shine: 0.55, wear: 0.35, skin: 'machined' },
  cable: { hex: 0x8a6c90, shine: 0.15, wear: 0.3 },
  spring: { hex: 0xb7aa8c, shine: 0.3, wear: 0.5 },
  moss: { hex: 0x5d6046, shine: 0, wear: 0.4 },
  rose: { hex: 0x83596b, shine: 0, wear: 0.3 },
  wax: { hex: 0xf4ecd6, shine: 0.1, wear: 0.15 },
  flame: { hex: 0xffe9ad },
  ghost: { hex: 0xd6fdf0 },
};
