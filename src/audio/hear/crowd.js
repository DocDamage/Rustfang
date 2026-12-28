// The public: what they have to say about it, and how each car sends them on.
import { nightly } from '../../config/nightmares.js';

const LAUNCH = {
  'punchline': [['launch', 0.9, 0.82], ['shift', 0.7, 0.8]],
  'highwire': [['launch', 0.9, 1.34], ['shift', 0.7, 0.8]],
  ...nightly(({ def }) => [['launch', 0.9, 1.76 - def.mass * 0.8], ['shift', 0.7, 0.8]]),
  'till': [['launch', 0.9, 0.65], ['shift', 0.7, 0.8]],
  'earthmover': [['launch', 0.9, 0.65], ['shift', 0.7, 0.8]],
  'railreaper': [['launch', 0.9, 0.73], ['shift', 0.7, 0.8]],
  'frostbite': [['launch', 0.9, 0.82], ['shift', 0.7, 0.8]],
  'backdraft': [['launch', 0.9, 0.91], ['shift', 0.7, 0.8]],
  'skyhook': [['launch', 0.9, 0.99], ['shift', 0.7, 0.8]],
  'undertow': [['launch', 0.9, 1.08], ['shift', 0.7, 0.8]],
  'lowblow': [['launch', 0.9, 1.16], ['shift', 0.7, 0.8]],
  'graveworm': [['launch', 0.9, 1.25], ['shift', 0.7, 0.8]],
  'iron-tithe': [['launch', 0.9, 1.33], ['shift', 0.7, 0.8]],
  'prismwrit': [['launch', 0.9, 1.42], ['shift', 0.7, 0.8]],
  hellblock: [['nitro', 1, 1.2], ['launch', 0.8, 0.8]],
  sawtooth: [['spring', 0.8, 1.2], ['whoosh', 1, 1.2]],
  pallbearer: [['lid', 0.8, 1.2], ['launch', 0.7, 0.7]],
  gallows: [['chainOut', 1, 1], ['whooshBig', 0.8, 1]],
  guttermaw: [['cannon', 0.8, 1.1]],
  greasetrap: [['sizzle', 1, 1.2], ['lob', 1, 0.8]],
  blacktop: [['coupePop', 0.9, 1.3], ['shift', 0.7, 0.8]],
  machwraith: [['machPass', 1, 1.2], ['machSpool', 0.6, 1.2]],
  warbringer: [['breech', 1, 1], ['incoming', 0.8, 0.8]],
  tombhaul: [['hydraulic', 1, 1.1], ['tyreRoll', 1, 1]],
  skidrift: [['magnetOn', 1, 1], ['discHum', 0.9, 1.1]],
  skyreaver: [['skyMissile', 1.2, 0.8], ['lob', 0.7, 1.2]],
};

export function hearCrowd(world, cues, spill) {
  const on = {
    panic: ({ x, y, z }) => cues.at('scream', x, y + 1.6, z, 0.7),
    scooped({ by, x, y, z }) {
      cues.at('yelp', x, y + 1, z);
      cues.at('punch', x, y + 1, z, 0.45, 1.3);
      if (by.def.id === 'guttermaw') cues.on('gulp', by, 0.7, 1.3);
      else if (by.def.id === 'greasetrap') cues.on('sizzle', by, 0.7);
      else if (by.def.id === 'gallows') cues.on('chain', by, 0.8);
    },
    runOver({ x, y, z }) {
      cues.at('thump', x, y + 1, z, 0.7, 1.2);
      cues.at('yelp', x, y + 1, z, 0.9);
      spill(x, y + 1, z, 0.8, false, 0.04);
    },
    dared: ({ x, y, z }) => cues.at('yelp', x, y + 1.6, z, 1, 0.72),
    mobbed({ kind, safe, x, y, z }) {
      if (kind === 'own') cues.at('clang', x, y, z, 0.55, 1.35);
      cues.at(safe ? 'ricochet' : 'thump', x, y, z, safe ? 0.4 : 0.55, 1.6);
    },
    meatShot({ by, x, y, z }) {
      for (const [name, level, pitch] of LAUNCH[by.def.id]) cues.on(name, by, level, pitch);
      cues.at('scream', x, y, z, 1.1, 1.1);
    },
    meatBounce({ x, y, z }) {
      cues.at('ricochet', x, y, z, 0.8, 0.9);
      cues.at('yelp', x, y, z, 1, 1.1);
    },
    splat: ({ x, y, z, hard }) => spill(x, y, z, 1, hard > 25),
    plop: ({ x, y, z }) => cues.at('splash', x, y, z, 0.35, 1.7),
    whirlStart: (f) => cues.on('chainOut', f, 1.2),
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  return () => {
    for (const f of world.fighters) if (f.alive && f.meat.whirl > 0) cues.on('whirl', f, 0.9);
  };
}
