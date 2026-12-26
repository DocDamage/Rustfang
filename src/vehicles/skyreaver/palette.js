// Skyreaver's paint: parade silver over navy, warning red where fingers should not go, and cyan light inside.
import { METALS } from '../../parts/metals.js';

export const SKYREAVER_COLORS = {
  ...METALS,
  body: { hex: 0xccd6e0, shine: 0.55, wear: 0.3, skin: 'panels' },
  shade: { hex: 0x22357a, shine: 0.45, wear: 0.4, skin: 'panels' },
  night: { hex: 0x161c36, shine: 0.3, wear: 0.4, skin: 'works' },
  warn: { hex: 0xe2352c, shine: 0.4, wear: 0.4, skin: 'scuffs' },
  sky: { hex: 0x3fb4ea, shine: 0.4, wear: 0.35, skin: 'scuffs' },
  plasma: { hex: 0x9be6ff },
  edge: { hex: 0xeaf4fb, shine: 1, wear: 0.15, skin: 'polish' },
  cord: { hex: 0xe2352c, shine: 0.05, wear: 0.3, skin: 'quilt' },
  glass: { hex: 0x16305a, shine: 0.95, wear: 0.05 },
  cable: { hex: 0x3fb4ea, shine: 0.15, wear: 0.3 },
  spring: { hex: 0xe2352c, shine: 0.35, wear: 0.4 },
};
