// Street furniture: how far apart it stands and how it flies when something runs into it.
export const CLUTTER = {
  seed: 77,
  yardTries: 90, // spots tried for odds and ends in the stunt arena
  yardMost: 26,
  yardReach: 92,
  spacing: [5.5, 10], // metres between things along a pavement
  inset: 0.62, // from the kerb
  roofMost: 5, // things on one roof
  touch: 1.15, // how close a body comes before it knocks something over
  least: 4, // slowest speed that still sends it flying
  throwUp: 7,
  keep: 1.05, // share of the hitter's speed it leaves with
  gravity: 34,
  bounce: 0.42,
  back: 14, // seconds until it stands up again, once nobody is near
  far: 45,
  seen: 80, // metres at which small things are worth drawing
  sort: 0.2, // seconds between checks of what is near
  spray: 7, // seconds a broken hydrant spouts
};

export const WATER = 0xbfe6f2;

// How likely each thing is along a pavement.
export const STREET_MIX = [['lamp', 4], ['hydrant', 2], ['bin', 4], ['mailbox', 2], ['papers', 3], ['meter', 4],
  ['bench', 2], ['sign', 3], ['cone', 2], ['crates', 2], ['planter', 2]];
export const YARD_MIX = [['crates', 3], ['cone', 3], ['axle', 2], ['door', 2], ['sign', 2], ['bin', 1]];
export const ROOF_MIX = [['vent', 4], ['dish', 3], ['aerial', 3], ['skylight', 2], ['crates', 1], ['cooler', 3]];
