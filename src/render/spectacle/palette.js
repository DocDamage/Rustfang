// Paint for everything supers and ultimates bring with them.

/** The color everybody is known by. */
import { FIGHTERS } from '../../config/fighters.js';
import { mapTour } from '../../config/tour.js';

export const HUES = { ...mapTour((row, id) => id),
  hellblock: 'flame', sawtooth: 'yellow', pallbearer: 'bone', gallows: 'blue', guttermaw: 'lime',
  greasetrap: 'pink', tombhaul: 'violet', skidrift: 'scarlet', skyreaver: 'skyreaver',
  blacktop: 'brass', machwraith: 'machwraith',
  warbringer: 'moss' };

export const SPECTACLE_COLORS = {
  ...mapTour((row, id) => ({ hex: FIGHTERS[id].signature, shine: 0.5, wear: 0.3 })),
  skyreaver: { hex: 0x5cc8ff, shine: 0.5, wear: 0.2 },
  machwraith: { hex: 0x12e6b8, shine: 0.5, wear: 0.2 },
  iron: { hex: 0x4a4752, shine: 0.4, wear: 0.8 }, steel: { hex: 0xa3a0a8, shine: 0.75, wear: 0.5 },
  dark: { hex: 0x24202a, shine: 0.1, wear: 0.4 }, yellow: { hex: 0xf5c518, shine: 0.4, wear: 0.4 },
  lit: { hex: 0xffe9a8, shine: 0, wear: 0 }, mark: { hex: 0xff4a1a, shine: 0, wear: 0 },
  white: { hex: 0xfffaf0, shine: 0, wear: 0 }, bone: { hex: 0xefe6cf, shine: 0.2, wear: 0.6 },
  wood: { hex: 0x5a3a2a, shine: 0.3, wear: 0.5 }, brass: { hex: 0xc99a3a, shine: 0.7, wear: 0.3 },
  ghost: { hex: 0xbff5e6, shine: 0, wear: 0 }, ghostDark: { hex: 0x2f6f68, shine: 0, wear: 0 },
  sludge: { hex: 0x17131c, shine: 0.5, wear: 0 }, velvet: { hex: 0x6a2a4a, shine: 0, wear: 0.2 },
  blue: { hex: 0x1f86ff, shine: 0.4, wear: 0.4 }, brick: { hex: 0x8a5a4a, shine: 0, wear: 0.8 },
  stone: { hex: 0x8a857a, shine: 0, wear: 0.8 }, glass: { hex: 0xcfe6ea, shine: 0.7, wear: 0 },
  lime: { hex: 0xa8e61d, shine: 0.3, wear: 0.4 }, bristle: { hex: 0x3f4a26, shine: 0, wear: 0.6 },
  sack: { hex: 0xa39878, shine: 0, wear: 0.6 }, tyre: { hex: 0x2a282d, shine: 0.05, wear: 0.5 },
  pink: { hex: 0xff3f9e, shine: 0.4, wear: 0.4 }, cream: { hex: 0xefe4c4, shine: 0.1, wear: 0.3 },
  meat: { hex: 0x7a3a26, shine: 0.3, wear: 0.7 }, bun: { hex: 0xd99a4a, shine: 0.25, wear: 0.3 },
  leaf: { hex: 0x7ac04a, shine: 0.1, wear: 0.2 }, cheese: { hex: 0xffc12e, shine: 0.2, wear: 0 },
  sauce: { hex: 0xd8402a, shine: 0.4, wear: 0 }, flame: { hex: 0xff7a1a, shine: 0, wear: 0 },
  violet: { hex: 0x8a3ff0, shine: 0.4, wear: 0.4 }, moss: { hex: 0x5f7a3a, shine: 0, wear: 0.4 },
  scarlet: { hex: 0xde2230, shine: 0.45, wear: 0.4 }, scarletLit: { hex: 0xff3a2e, shine: 0, wear: 0 },
  live: { hex: 0xc4f4ff, shine: 0, wear: 0 },
  soil: { hex: 0x4a3222, shine: 0, wear: 0.5 }, ember: { hex: 0xff7418, shine: 0, wear: 0 },
  skin: { hex: 0xd9a27c, shine: 0, wear: 0.1 }, shadow: { hex: 0x17131c, shine: 0, wear: 0 },
};
