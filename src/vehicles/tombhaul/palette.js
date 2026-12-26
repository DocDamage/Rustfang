// Tombhaul's paint: bruised purple over black, old bone, cemetery stone, and orange wherever something moves.
import { METALS } from '../../parts/metals.js';

export const TOMBHAUL_COLORS = {
  ...METALS,
  body: { hex: 0x8a3ff0, shine: 0.4, wear: 0.55, skin: 'scuffs' },
  shade: { hex: 0x2c2436, shine: 0.35, wear: 0.65, skin: 'scuffs' },
  bone: { hex: 0xe2d6b4, shine: 0.1, wear: 0.75, skin: 'cast' },
  stone: { hex: 0x9a988f, shine: 0, wear: 0.9, skin: 'grit' },
  moss: { hex: 0x66763a, shine: 0, wear: 0.7, skin: 'grit' },
  hot: { hex: 0xff7418, shine: 0.3, wear: 0.4, skin: 'scuffs' },
  spring: { hex: 0xff7418, shine: 0.35, wear: 0.4 },
  wood: { hex: 0x6b4a30, shine: 0.05, wear: 0.8, skin: 'grit' },
};
