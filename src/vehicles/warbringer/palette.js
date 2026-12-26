// Warbringer's paint: parade green over field drab, black iron, rust nobody has been ordered to remove, and hazard
// yellow wherever a finger might get caught.
import { METALS } from '../../parts/metals.js';

export const WARBRINGER_COLORS = {
  ...METALS,
  body: { hex: 0x2fae5a, shine: 0.3, wear: 0.65, skin: 'scuffs' },
  shade: { hex: 0x3d4a33, shine: 0.15, wear: 0.75, skin: 'panels' },
  drab: { hex: 0x5c6440, shine: 0.05, wear: 0.8, skin: 'cloth' },
  black: { hex: 0x24262a, shine: 0.35, wear: 0.6, skin: 'cast' },
  rusty: { hex: 0x8c4a28, shine: 0.05, wear: 0.95, skin: 'rust' },
  hazard: { hex: 0xe2b13a, shine: 0.2, wear: 0.6, skin: 'hazard' },
  gold: { hex: 0xe0a820, shine: 0.4, wear: 0.5, skin: 'scuffs' },
  cord: { hex: 0xd9b23c, shine: 0, wear: 0.6 },
};
