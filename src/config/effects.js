// Colours and amounts for particles, screen shake and rumble. Pure red stays reserved for blood and danger.
export const EFFECTS = {
  shards: 420,
  lumps: 260,
  puffs: 340,
  tongues: 240,
  rings: 16,
  stars: 20,
  clouds: 90,
  // Seconds each drawing stays up. Fire, smoke and scrap move in small jumps, like a flick book.
  hold: { flame: 0.075, smoke: 0.085, scrap: 0.034, star: 0.05 },
  skidPieces: 900,
  dust: 0x9b9587,
  smoke: 0x6d6872,
  foam: 0xaeb9c4,
  mend: 0x7dffa0,
  spark: 0xffd070,
  hotSpark: 0xfff3c4,
  scrap: [0x6a6a72, 0x8a857a, 0x4c4a50],
  sack: [0xa39878, 0xc9bd97, 0x5c4a68],
  flame: 0xff7a1a,
  flameCore: 0xffe08a,
  star: 0xffc94a,
  starHeart: 0xfff8e2,
  perfect: 0x9fe0a0,
  skid: 0x2a282d,
  cool: 0xd9f0ff, // parries and near misses
  danger: 0xff4a1a, // something is about to hurt
  wisp: 0x8d7fa6,
  soot: 0x3a363f,
  rubble: [0x8a857a, 0x6b665f, 0xa39c8c, 0x55515a],
  glass: [0xcfe6ea, 0x8fb0b8, 0xf2fbff],
};

// Lettered sounds. Moments smaller than `least` (a share of the view) go without one.
export const WORDS = { pool: 4, least: 0.24, life: 0.72, quiet: 0.5, behind: 2.2 };

// Ink thrown up behind the machines. Sizes in metres.
export const BACKDROP = { pool: 18, hold: 0.06, lines: 10, lock: 8.5, burst: 0.34, wave: 11 };

// How much each moment shakes the view, from 0 to 1.
export const SHAKE = {
  light: 0.16, heavy: 0.42, slam: 0.62, wall: 0.4, crash: 0.36, land: 0.3, flip: 0.12, stick: 0.24, wreck: 0.35,
  blast: 0.55, tower: 0.9, hurt: 0.5,
};

// [low motor, high motor, seconds] for each moment, plus trigger strength where the pad has it.
export const RUMBLE = {
  light: [0.12, 0.42, 0.07, 0.2],
  heavy: [0.75, 0.6, 0.14, 0.6],
  slam: [1, 0.7, 0.24, 0.8],
  crash: [0.9, 0.5, 0.16, 0.5],
  land: [0.45, 0.15, 0.09, 0],
  hardLand: [0.95, 0.35, 0.18, 0.2],
  flip: [0.3, 0.6, 0.11, 0.5],
  perfect: [0.35, 1, 0.16, 0.8],
  hold: [0.28, 0.12, 0.05, 0],
  stick: [0.7, 0.25, 0.12, 0],
  dash: [0.2, 0.5, 0.08, 0.3],
  gun: [0.1, 0.34, 0.05, 0.35],
  shoot: [0.5, 0.5, 0.1, 0.6],
  hurt: [0.9, 0.8, 0.2, 0.4],
  tower: [1, 0.6, 0.7, 0.5],
  clash: [1, 1, 0.28, 0.9],
  strain: [0.45, 0.3, 0.06, 0.4], // while two fighters are locked together
  cue: [0, 1, 0.12, 1], // now!
  boost: [0.16, 0.24, 0, 0.35],
  drift: [0.22, 0.1, 0, 0.15],
  charge: [0.05, 0.4, 0, 0.3],
};

// The colour of each super's bangs. Weapons use their own colours.
export const BLAST_HUES = {
  nitro: 0xff7a1a, rush: 0xffd070, wheels: 0xff5a12, round: 0xffd070,
  cyclone: 0xf5c518, casket: 0xbff5e6, ghost: 0xbff5e6, reaping: 0xefe6cf, grave: 0xbff5e6,
  repo: 0x1f86ff, whirl: 0x1f86ff, impound: 0x1f86ff, wrecking: 0x8fb8e8,
  salvo: 0xa8e61d, vortex: 0xa8e61d, trash: 0xa8e61d, cooker: 0xff3f9e, dinner: 0xff7a1a, special: 0xff3f9e,
  meat: 0xd8402a, snack: 0xffb02e, tomb: 0xbff5e6, fuel: 0xff7a1a,
};
