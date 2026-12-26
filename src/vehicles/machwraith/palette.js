// Machwraith's paint: bone white and black panels, burnt orange where it gets hot, and blue-green where it is burning.
import { METALS } from '../../parts/metals.js';

export const MACHWRAITH_COLORS = {
  ...METALS,
  body: { hex: 0xf1ede2, shine: 0.55, wear: 0.3, skin: 'scuffs' },
  shade: { hex: 0xc64f16, shine: 0.45, wear: 0.4, skin: 'scuffs' },
  ink: { hex: 0x1d1b22, shine: 0.5, wear: 0.3, skin: 'works' },
  gun: { hex: 0x4e545e, shine: 0.6, wear: 0.45, skin: 'machined' },
  burnt: { hex: 0x6b5560, shine: 0.7, wear: 0.5 }, // titanium that has been too hot too often
  core: { hex: 0x12e6b8 },
  haze: { hex: 0x0b8f78 },
  cloth: { hex: 0x2b2730, shine: 0.1, wear: 0.4, skin: 'quilt' },
  cord: { hex: 0xc64f16, shine: 0.1, wear: 0.4 },
  cable: { hex: 0x0f8f78, shine: 0.2, wear: 0.3 },
  spring: { hex: 0xc64f16, shine: 0.35, wear: 0.4 },
};
