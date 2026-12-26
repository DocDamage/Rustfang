// Blacktop's paint: wet asphalt, a little bronze where it is touched often, cream for the road markings, and crimson
// for the few things he means.
import { METALS } from '../../parts/metals.js';

export const BLACKTOP_COLORS = {
  ...METALS,
  body: { hex: 0x4a505e, shine: 0.6, wear: 0.3, skin: 'scuffs' },
  shade: { hex: 0x24262e, shine: 0.45, wear: 0.35, skin: 'works' },
  bronze: { hex: 0xc98a4a, shine: 0.75, wear: 0.4, skin: 'machined' },
  bone: { hex: 0xeadfc4, shine: 0.25, wear: 0.35, skin: 'scuffs' },
  silk: { hex: 0xb01f30, shine: 0.1, wear: 0.4, skin: 'quilt' },
  brake: { hex: 0xff3040 },
  slit: { hex: 0xffe2a8 },
  cable: { hex: 0xb01f30, shine: 0.1, wear: 0.3 },
  spring: { hex: 0xc98a4a, shine: 0.4, wear: 0.4 },
  leather: { hex: 0x5b2a2c, shine: 0.15, wear: 0.4, skin: 'quilt' },
};
