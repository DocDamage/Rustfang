// Damage drawn onto machines, the smears behind their fists, and what they bleed.
export const WEAR = {
  near: 6, // parts a single blow marks
  scribble: 3.4, // how fast losing armor covers a part in scribbles, and beats dents into it
  dent: 2.6,
  worn: 0.5, // what a machine with no armor left looks like all over
  deep: 0.13, // metres
  goo: 0.34, // how much a heavy blow splashes on whoever is near
  wash: 0.035, // share of the mess the rain takes off a second, and how much of that happens indoors
  dry: 0.2,
};

// Headlights that get knocked out like teeth.
export const TEETH = { pool: 12, life: 7, glass: 0xffe9a8, chrome: 0xb9c0c8 };

export const SMEAR = {
  from: 11, // metres a second, compared with the rest of the machine
  full: 30,
  time: 0.034, // seconds of travel each smear stretches over
  most: 1.1,
};

export const GORE = {
  // How much of everything each setting shows.
  full: { drops: 1.6, splats: 1, size: 1 },
  reduced: { drops: 0.5, splats: 0.35, size: 0.55 },
  confetti: { drops: 1.5, splats: 0.8, size: 1 },
  drops: 340,
  line: 12, // splats in one straight line up a wall
  splats: 150,
  goo: [0xb3121b, 0xc9161f, 0x8e0f16],
  oil: [0x17141c, 0x241f2b],
  confettiColors: [0xff5fa2, 0xffd23f, 0x3fc1ff, 0x7be04a, 0xff8a1c, 0xa77bff],
  life: 46, // seconds a splat takes to wash off in the rain
  indoors: 3, // how many times longer it lasts under a roof
  spray: 6, // walls looked for around each burst
  far: 13, // metres goo can fly to one
};
