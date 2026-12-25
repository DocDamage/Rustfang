// Guttermaw's paint. Toxic lime is the signature; the tank metal and hoses stay dull so it carries.
import { METALS } from '../../parts/metals.js';

export const GUTTERMAW_COLORS = {
  ...METALS,
  body: { hex: 0xa8e61d, shine: 0.32, wear: 0.62, skin: 'scuffs' },
  shade: { hex: 0x6c9a17, shine: 0.25, wear: 0.7, skin: 'scuffs' },
  tank: { hex: 0x74806b, shine: 0.25, wear: 0.8, skin: 'rust' },
  murk: { hex: 0x465043, shine: 0.2, wear: 0.7, skin: 'panels' },
  duct: { hex: 0x949a86, shine: 0.1, wear: 0.75, skin: 'grit' },
  hazard: { hex: 0xe2b13a, shine: 0.1, wear: 0.5, skin: 'hazard' },
  bristle: { hex: 0xa9a59a, shine: 0.5, wear: 0.5 },
  straw: { hex: 0xb9a66a, shine: 0, wear: 0.5 },
  bag: { hex: 0x3b3346, shine: 0.55, wear: 0.4 },
  bone: { hex: 0xe6dcbd, shine: 0.1, wear: 0.5 },
  boot: { hex: 0x5b4632, shine: 0.15, wear: 0.8, skin: 'grit' },
  wood: { hex: 0x9a7a4c, shine: 0, wear: 0.7, skin: 'grit' },
  slop: { hex: 0x567060, shine: 0.7, wear: 0.3 },
  eye: { hex: 0xfff27a },
};
