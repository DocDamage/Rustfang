// Sawtooth's paint. Hazard yellow is the signature; tar black and dull hide keep out of its way.
import { METALS } from '../../parts/metals.js';

export const SAWTOOTH_COLORS = {
  ...METALS,
  body: { hex: 0xf5c518, shine: 0.4, wear: 0.5, skin: 'scuffs' },
  shade: { hex: 0xb9890f, shine: 0.3, wear: 0.65, skin: 'scuffs' },
  stripe: { hex: 0x211c25, shine: 0.3, wear: 0.35 },
  belly: { hex: 0xe6dcc0, shine: 0.25, wear: 0.55, skin: 'scuffs' },
  leather: { hex: 0x3a3134, shine: 0.15, wear: 0.5, skin: 'quilt' },
  hide: { hex: 0x4d6460, shine: 0.12, wear: 0.5, skin: 'quilt' },
  cable: { hex: 0x5f6f7c, shine: 0.15, wear: 0.3 },
  spring: { hex: 0xe6dcc0, shine: 0.3, wear: 0.5 },
};
