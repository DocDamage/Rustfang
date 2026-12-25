// Skidrift's paint: lemon and pillar-box red in slabs, over gunmetal and black. The cold white is live current.
import { METALS } from '../../parts/metals.js';

export const SKIDRIFT_COLORS = {
  ...METALS,
  body: { hex: 0xffe11a, shine: 0.5, wear: 0.35, skin: 'scuffs' },
  shade: { hex: 0xde2230, shine: 0.45, wear: 0.4, skin: 'scuffs' },
  gun: { hex: 0x5b606b, shine: 0.55, wear: 0.5, skin: 'machined' },
  tar: { hex: 0x211e26, shine: 0.35, wear: 0.3, skin: 'works' },
  spark: { hex: 0xc4f4ff },
  glare: { hex: 0xff3a2e },
  hide: { hex: 0x33303a, shine: 0.12, wear: 0.5, skin: 'quilt' },
  cable: { hex: 0xde2230, shine: 0.15, wear: 0.3 },
  spring: { hex: 0xffe11a, shine: 0.35, wear: 0.4 },
};
