// Per-fighter numbers. Speeds are metres per second (150 km/h = 41.67 m/s); `recharge` is seconds between supers,
// and `lift` the size of the largest thing the robot can pick up (4 is a bus).
const kmh = (value) => value / 3.6;

export const FIGHTERS = {
  hellblock: { name: 'HELLBLOCK', ride: 'Muscle car', armor: 340, mass: 1.0, topSpeed: kmh(150), flipTime: 0.3,
    recharge: 15, lift: 4, signature: 0xff7a1a },
  sawtooth: { name: 'SAWTOOTH', ride: 'Motorcycle and sidecar', armor: 244, mass: 0.75, topSpeed: kmh(160),
    flipTime: 0.2, recharge: 12, lift: 2, signature: 0xf5c518 },
  pallbearer: { name: 'PALLBEARER', ride: 'Hearse', armor: 276, mass: 1.05, topSpeed: kmh(130), flipTime: 0.35,
    recharge: 16, lift: 4, signature: 0xefe6cf },
  gallows: { name: 'GALLOWS', ride: 'Tow truck', armor: 350, mass: 1.2, topSpeed: kmh(115), flipTime: 0.35,
    recharge: 15, lift: 4, signature: 0x1f86ff },
  guttermaw: { name: 'GUTTERMAW', ride: 'Street sweeper', armor: 362, mass: 1.3, topSpeed: kmh(105), flipTime: 0.4,
    recharge: 14, lift: 4, signature: 0xa8e61d },
  greasetrap: { name: 'GREASE TRAP', ride: 'Food truck', armor: 405, mass: 1.45, topSpeed: kmh(95), flipTime: 0.45,
    recharge: 20, lift: 4, signature: 0xff3f9e },
  tombhaul: { name: 'TOMBHAUL', ride: 'Monster truck', armor: 390, mass: 1.4, topSpeed: kmh(102), flipTime: 0.4,
    recharge: 14, lift: 4, signature: 0x8a3ff0 },
  skidrift: { name: 'SKIDRIFT', ride: 'Reverse trike', armor: 260, mass: 0.78, topSpeed: kmh(166), flipTime: 0.2,
    recharge: 12, lift: 2, passAttack: true, signature: 0xde2230 },
  skyreaver: { name: 'SKYREAVER', ride: 'Strike craft', armor: 300, mass: 0.95, topSpeed: kmh(150), flipTime: 0.3,
    recharge: 12, lift: 2, hovers: true, passAttack: true, signature: 0x5cc8ff },
  blacktop: { name: 'BLACKTOP', ride: 'Street coupe', armor: 325, mass: 1.05, topSpeed: kmh(148), flipTime: 0.28,
    recharge: 11, lift: 4, signature: 0xc98a4a },
  machwraith: { name: 'MACHWRAITH', ride: 'Jet cycle', armor: 275, mass: 0.82, topSpeed: kmh(172), flipTime: 0.22,
    recharge: 12, lift: 2, passAttack: true, signature: 0x12e6b8 },
  warbringer: { name: 'WARBRINGER', ride: 'Siege tank', armor: 410, mass: 1.5, topSpeed: kmh(92), flipTime: 0.45,
    recharge: 12, lift: 4, signature: 0x2fae5a },
  'earthmover': { name: 'EARTHMOVER', ride: 'Front loader', armor: 405, mass: 1.48, topSpeed: kmh(94),
    flipTime: 0.43, recharge: 19, lift: 4, signature: 0xC8A743 },
  'railreaper': { name: 'RAILREAPER', ride: 'Road train', armor: 318, mass: 1.15, topSpeed: kmh(158),
    flipTime: 0.33, recharge: 17, lift: 3, signature: 0xD85554, passAttack: true },
  'frostbite': { name: 'FROSTBITE', ride: 'Snowcat', armor: 328, mass: 1.17, topSpeed: kmh(113),
    flipTime: 0.36, recharge: 16, lift: 4, signature: 0x63D6D9 },
  'backdraft': { name: 'BACKDRAFT', ride: 'Fire engine', armor: 376, mass: 1.35, topSpeed: kmh(106),
    flipTime: 0.39, recharge: 18, lift: 4, signature: 0xFA6650 },
  'skyhook': { name: 'SKYHOOK', ride: 'Tower crane', armor: 298, mass: 1, topSpeed: kmh(118),
    flipTime: 0.33, recharge: 17, lift: 3, signature: 0x94B4F2 },
  'undertow': { name: 'UNDERTOW', ride: 'Hovercraft', armor: 309, mass: 1.06, topSpeed: kmh(126),
    flipTime: 0.32, recharge: 16, lift: 3, signature: 0x22B6A0, hovers: true },
  'lowblow': { name: 'LOWBLOW', ride: 'Lowrider', armor: 265, mass: 0.84, topSpeed: kmh(143),
    flipTime: 0.24, recharge: 13, lift: 2, signature: 0xEF73CC, passAttack: true },
  'graveworm': { name: 'GRAVEWORM', ride: 'Tunnel borer', armor: 389, mass: 1.44, topSpeed: kmh(96),
    flipTime: 0.41, recharge: 19, lift: 4, signature: 0xBA8B5A },
  'iron-tithe': { name: 'IRON TITHE', ride: 'Bullion carrier', armor: 390, mass: 1.38, topSpeed: kmh(101),
    flipTime: 0.4, recharge: 19, lift: 4, signature: 0xE4BD72, secret: true },
  'prismwrit': { name: 'PRISMWRIT', ride: 'Gyro interceptor', armor: 284, mass: 0.88, topSpeed: kmh(148),
    flipTime: 0.27, recharge: 15, lift: 2, signature: 0xBDA3FF, passAttack: true, secret: true },
};
// The booth is a reward, outside the championship draw and the signature-part collection.
export const FIGHTER_IDS = Object.keys(FIGHTERS);
FIGHTERS.till = { name: 'MISTER TILL', ride: 'Ticket booth', armor: 280, mass: 0.85, topSpeed: kmh(40),
  flipTime: 0.24, recharge: 13, lift: 2, signature: 0xffb537 };
for (const [id, def] of Object.entries(FIGHTERS)) def.id = id;

export const ALL_IDS = Object.keys(FIGHTERS);
