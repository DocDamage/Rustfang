// Gallows' paint: electric blue, sign-writer's cream, and yellow-and-black stripes wherever something can crush you.
import { METALS } from '../../parts/metals.js';

export const GALLOWS_COLORS = {
  ...METALS,
  body: { hex: 0x1f86ff, shine: 0.4, wear: 0.5, skin: 'scuffs' },
  shade: { hex: 0x1660b8, shine: 0.3, wear: 0.6, skin: 'scuffs' },
  stripe: { hex: 0x1d1a24, shine: 0.3, wear: 0.35 },
  hazard: { hex: 0xe2b13a, shine: 0.1, wear: 0.4, skin: 'hazard' },
  yellow: { hex: 0xe2b13a, shine: 0.2, wear: 0.6, skin: 'scuffs' },
  rope: { hex: 0x9a958c, shine: 0.3, wear: 0.5 },
  rag: { hex: 0xb9a98a, shine: 0, wear: 0.6, skin: 'cloth' },
};
