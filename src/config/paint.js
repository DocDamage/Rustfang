// The paint shop. A fighter's signature colour is not for sale: everything else can be sprayed.
import { nightly } from './nightmares.js';

export const SKIN_LAYERS = 104; // Clear layer, finishes, stickers and all twelve machines.
export const KIT = { bones: 110 }; // the most separate pieces one build can bolt on

/** Colours in the rack. Dull enough, all of them, to leave the signature colours alone. */
export const SPRAY = {
  tar: { name: 'Tar', hex: 0x2a242c }, primer: { name: 'Primer', hex: 0x8d8a86 },
    bone: { name: 'Bone', hex: 0xdcd0b0 },
  rust: { name: 'Rust', hex: 0x8a4a2c }, olive: { name: 'Army Surplus', hex: 0x5d6238 },
  navy: { name: 'Funeral Blue', hex: 0x2c3f63 }, wine: { name: 'Spilled Wine', hex: 0x6d2338 },
  teal: { name: 'Swimming Pool', hex: 0x3c8580 }, plum: { name: 'Bruise', hex: 0x5c3f70 },
  mustard: { name: 'Mustard', hex: 0xb18a2c }, mint: { name: 'Toothpaste', hex: 0x93b8a0 },
  brown: { name: 'Gravy', hex: 0x5e4129 },
};

/** Drawn over the signature colour in ink. The number is what the shader knows each one by. */
export const PATTERNS = {
  none: { name: 'Plain', mode: 0 }, hatch: { name: 'Hatching', mode: 1 }, dots: { name: 'Newsprint', mode: 2 },
  tiger: { name: 'Tiger', mode: 3 }, checks: { name: 'Taxi Checks', mode: 4 },
    scales: { name: 'Fish Scales', mode: 5 },
  splat: { name: 'Accident', mode: 6 }, bolts: { name: 'Lightning', mode: 7 },
};

export const DECALS = {
  none: 'None', skull: 'Skull', heart: 'Mum', eight: 'Eight Ball', flame: 'Flames', bomb: 'Bomb', duck: 'Duck',
  sold: 'For Sale', eye: 'Evil Eye',
};

/** How filthy, from polished to dug up. `wear` multiplies every surface's own grime. */
export const GRIME = [
  { name: 'Polished', wear: 0.15 }, { name: 'Driven', wear: 0.6 }, { name: 'Lived in', wear: 1 },
  { name: 'Filthy', wear: 1.55 }, { name: 'Dug up', wear: 2.1 },
];

/** Which of a fighter's own colours each can of paint covers. */
export const COATS = {
  'punchline': { main: ['body', 'shade'], trim: ['trim'] },
  'highwire': { main: ['body', 'shade'], trim: ['trim'] },
  ...nightly(() => ({ main: ['body', 'shade'], trim: ['trim'] })),
  'till': { main: ['body', 'shade'], trim: ['trim'] },
  'earthmover': { main: ['body', 'shade'], trim: ['trim'] },
  'railreaper': { main: ['body', 'shade'], trim: ['trim'] },
  'frostbite': { main: ['body', 'shade'], trim: ['trim'] },
  'backdraft': { main: ['body', 'shade'], trim: ['trim'] },
  'skyhook': { main: ['body', 'shade'], trim: ['trim'] },
  'undertow': { main: ['body', 'shade'], trim: ['trim'] },
  'lowblow': { main: ['body', 'shade'], trim: ['trim'] },
  'graveworm': { main: ['body', 'shade'], trim: ['trim'] },
  'iron-tithe': { main: ['body', 'shade'], trim: ['trim'] },
  'prismwrit': { main: ['body', 'shade'], trim: ['trim'] },
  hellblock: { main: ['shade', 'leather'], trim: ['stripe', 'cream'] },
  sawtooth: { main: ['shade', 'hide'], trim: ['stripe', 'belly'] },
  pallbearer: { main: ['plum', 'grape', 'satin'], trim: ['black', 'wood'] },
  gallows: { main: ['shade', 'rag'], trim: ['stripe', 'cream'] },
  guttermaw: { main: ['tank', 'murk', 'shade'], trim: ['duct', 'bag'] },
  greasetrap: { main: ['shade', 'tin'], trim: ['trim', 'linen'] },
  tombhaul: { main: ['shade', 'wood'], trim: ['bone', 'stone'] },
  skidrift: { main: ['body', 'spring'], trim: ['gun', 'hide'] },
  skyreaver: { main: ['shade', 'night'], trim: ['warn', 'sky'] },
  blacktop: { main: ['body', 'shade'], trim: ['bone', 'silk'] },
  machwraith: { main: ['body'], trim: ['ink', 'cloth'] },
  warbringer: { main: ['shade', 'drab'], trim: ['gold', 'black'] },
};

export const FACTORY = Object.freeze({ main: '', trim: '', pattern: 'none', decal: 'none', grime: 2 });
