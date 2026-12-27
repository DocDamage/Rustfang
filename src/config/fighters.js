// Per-fighter numbers. Speeds are metres per second (150 km/h = 41.67 m/s); `recharge` is seconds between supers,
// and `lift` the size of the largest thing the robot can pick up (4 is a bus).
import { NIGHTMARE_IDS, nightly } from './nightmares.js';

const kmh = (value) => value / 3.6;

export const FIGHTERS = {
  hellblock: { name: 'HELLBLOCK', ride: 'Muscle car', armor: 340, mass: 1.0, topSpeed: kmh(150), flipTime: 0.3,
    recharge: 15, lift: 4, signature: 0xff7a1a },
  sawtooth: { name: 'SAWTOOTH', ride: 'Motorcycle and sidecar', armor: 244, mass: 0.81, topSpeed: kmh(160),
    flipTime: 0.2, recharge: 12, lift: 2, signature: 0xf5c518 },
  pallbearer: { name: 'PALLBEARER', ride: 'Hearse', armor: 258, mass: 1.05, topSpeed: kmh(130), flipTime: 0.35,
    recharge: 16, lift: 4, signature: 0xefe6cf },
  gallows: { name: 'GALLOWS', ride: 'Tow truck', armor: 326, mass: 1.2, topSpeed: kmh(115), flipTime: 0.35,
    recharge: 15, lift: 4, signature: 0x1f86ff },
  guttermaw: { name: 'GUTTERMAW', ride: 'Street sweeper', armor: 338, mass: 1.3, topSpeed: kmh(105), flipTime: 0.4,
    recharge: 14, lift: 4, signature: 0xa8e61d },
  greasetrap: { name: 'GREASE TRAP', ride: 'Food truck', armor: 350, mass: 1.45, topSpeed: kmh(95), flipTime: 0.45,
    recharge: 20, lift: 4, signature: 0xff3f9e },
  tombhaul: { name: 'TOMBHAUL', ride: 'Monster truck', armor: 360, mass: 1.4, topSpeed: kmh(102), flipTime: 0.4,
    recharge: 14, lift: 4, signature: 0x8a3ff0 },
  skidrift: { name: 'SKIDRIFT', ride: 'Reverse trike', armor: 260, mass: 0.86, topSpeed: kmh(166), flipTime: 0.2,
    recharge: 10, lift: 2, passAttack: true, signature: 0xde2230 },
  skyreaver: { name: 'SKYREAVER', ride: 'Strike craft', armor: 300, mass: 0.95, topSpeed: kmh(150), flipTime: 0.3,
    recharge: 12, lift: 2, hovers: true, passAttack: true, signature: 0x5cc8ff },
  blacktop: { name: 'BLACKTOP', ride: 'Street coupe', armor: 325, mass: 1.05, topSpeed: kmh(148), flipTime: 0.28,
    recharge: 11, lift: 4, signature: 0xc98a4a },
  machwraith: { name: 'MACHWRAITH', ride: 'Jet cycle', armor: 275, mass: 0.93, topSpeed: kmh(172), flipTime: 0.22,
    recharge: 10, lift: 2, passAttack: true, signature: 0x12e6b8 },
  warbringer: { name: 'WARBRINGER', ride: 'Siege tank', armor: 400, mass: 1.5, topSpeed: kmh(92), flipTime: 0.45,
    recharge: 12, lift: 4, signature: 0x2fae5a },
  'earthmover': { name: 'EARTHMOVER', ride: 'Front loader', armor: 392, mass: 1.48, topSpeed: kmh(94),
    flipTime: 0.43, recharge: 19, lift: 4, signature: 0xC8A743 },
  'railreaper': { name: 'RAILREAPER', ride: 'Road train', armor: 318, mass: 1.15, topSpeed: kmh(158),
    flipTime: 0.33, recharge: 17, lift: 3, signature: 0xD85554, passAttack: true },
  'frostbite': { name: 'FROSTBITE', ride: 'Snowcat', armor: 328, mass: 1.17, topSpeed: kmh(113),
    flipTime: 0.36, recharge: 16, lift: 4, signature: 0x63D6D9 },
  'backdraft': { name: 'BACKDRAFT', ride: 'Fire engine', armor: 356, mass: 1.35, topSpeed: kmh(106),
    flipTime: 0.39, recharge: 18, lift: 4, signature: 0xFA6650 },
  'skyhook': { name: 'SKYHOOK', ride: 'Tower crane', armor: 315, mass: 1, topSpeed: kmh(118),
    flipTime: 0.33, recharge: 17, lift: 3, signature: 0x94B4F2 },
  'undertow': { name: 'UNDERTOW', ride: 'Hovercraft', armor: 322, mass: 1.06, topSpeed: kmh(126),
    flipTime: 0.32, recharge: 16, lift: 3, signature: 0x22B6A0, hovers: true },
  'lowblow': { name: 'LOWBLOW', ride: 'Lowrider', armor: 326, mass: 0.84, topSpeed: kmh(143),
    flipTime: 0.24, recharge: 11, lift: 2, signature: 0xEF73CC, passAttack: true },
  'graveworm': { name: 'GRAVEWORM', ride: 'Tunnel borer', armor: 378, mass: 1.44, topSpeed: kmh(96),
    flipTime: 0.41, recharge: 19, lift: 4, signature: 0xBA8B5A },
  'iron-tithe': { name: 'IRON TITHE', ride: 'Bullion carrier', armor: 364, mass: 1.38, topSpeed: kmh(101),
    flipTime: 0.4, recharge: 19, lift: 4, signature: 0xE4BD72, secret: true },
  'prismwrit': { name: 'PRISMWRIT', ride: 'Gyro interceptor', armor: 316, mass: 0.88, topSpeed: kmh(148),
    flipTime: 0.27, recharge: 12, lift: 2, signature: 0xBDA3FF, passAttack: true, secret: true },
};
// The booth is a reward, outside the championship draw and the signature-part collection.
export const FIGHTER_IDS = Object.keys(FIGHTERS);
FIGHTERS.till = { name: 'MISTER TILL', ride: 'Ticket booth', armor: 334, mass: 0.85, topSpeed: kmh(40),
  flipTime: 0.24, recharge: 11, lift: 2, signature: 0xffb537 };
// The two clowns are open to everybody from the start. They stay out of the championship draw and the story, which are
// written for the cast above, and have no signature parts.
// The Nightmares are open too, with all their numbers in one place. They do come up in the draw.
export const GUESTS = ['punchline', 'highwire', ...NIGHTMARE_IDS];
FIGHTERS.punchline = { name: 'PUNCHLINE', ride: 'Clown car', armor: 346, mass: 1.12, topSpeed: kmh(128),
  flipTime: 0.32, recharge: 14, lift: 4, signature: 0xd8402f };
FIGHTERS.highwire = { name: 'HIGHWIRE', ride: 'Stunt streamliner', armor: 286, mass: 0.82, topSpeed: kmh(165),
  flipTime: 0.23, recharge: 11, lift: 2, signature: 0x64c7d0, passAttack: true };
Object.assign(FIGHTERS, nightly((row) => row.def));
// Ordinary robot strikes only. Keep the combo cap, knockback, guns and scripted moves independent.
const punch = {
  ...nightly((row) => row.punch),
  lowblow: 1.28, till: 1.35, prismwrit: 1.12, machwraith: 1.28, skidrift: 1.22, blacktop: 1.21,
  punchline: 1.06, highwire: 1.12, skyhook: 1.08, undertow: 1.10, railreaper: 1.06, greasetrap: 0.90, pallbearer: 0.90,
  gallows: 0.94, guttermaw: 0.94, tombhaul: 0.95,
};
for (const [id, def] of Object.entries(FIGHTERS)) {
  def.id = id;
  def.punch = punch[id] ?? 1;
}

export const ALL_IDS = Object.keys(FIGHTERS);
