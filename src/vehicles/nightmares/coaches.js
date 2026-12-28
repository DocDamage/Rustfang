// The twelve machines in a few measurements each, in metres: what their plain models and garage places are made from.
// `front` and `rear` are a wheel's radius, width, distance from the middle and place along the car; `load` is what
// rides on the back or the roof, and `paint` is body, second colour, trim and pale parts.
const BUGGY = { long: 4.2, wide: 0.82, floor: 0.6, hood: 1.25, roof: 2, cab: [0.5, -0.9], front: [0.55, 0.42, 0.95,
  1.3],
  rear: [0.55, 0.42, 0.95, -1.3], load: 'spare', head: 'lamps', paint: [0xd6991f, 0xa8332a, 0x5d5550, 0xe2d5b8] };
const VAN = { long: 4.7, wide: 0.86, floor: 0.52, hood: 1.4, roof: 2.3, cab: [0.8, -2.2], front: [0.46, 0.32, 0.86,
  1.4],
  rear: [0.46, 0.32, 0.86, -1.3], load: 'jars', head: 'helm', paint: [0xd9971f, 0x5f7c96, 0x6a4a34, 0xe0cda6] };

export const COACHES = {
  whistlestop: { long: 4.7, wide: 0.6, floor: 0.44, hood: 1.25, roof: 1.6, cab: [-0.1, -1.1], front: [0.36, 0.22, 0.62,
    1.2],
    rear: [0.78, 0.5, 0.72, -1.35], load: 'stacks', head: 'helm', paint: [0xd9cbae, 0x2c2a2b, 0xb48a3c, 0x8a2f28] },
  mayfly: { long: 4.6, wide: 0.56, floor: 0.42, hood: 1.2, roof: 1.5, cab: [-0.2, -1.3], front: [0.57, 0.2, 0.68, 1.35],
    rear: [0.57, 0.2, 0.68, -1.3], load: 'spare', head: 'crest', paint: [0x7c2434, 0xe0d3b6, 0xb48a3c, 0xe0d3b6] },
  'dock-brawler': { long: 4.6, wide: 0.8, floor: 0.5, hood: 1.45, roof: 2.25, cab: [0.6, -0.4],
    front: [0.46, 0.32, 0.84, 1.35],
    rear: [0.46, 0.4, 0.84, -1.3], load: 'boom', head: 'helm', paint: [0x2e3f6e, 0x9c3a30, 0xb48a3c, 0xcdb58a] },
  'tall-order': { long: 4.9, wide: 0.78, floor: 0.6, hood: 1.5, roof: 2.5, cab: [0.6, -0.4], front: [0.5, 0.26, 0.8,
    1.65],
    rear: [0.52, 0.3, 0.8, -1.35], load: 'spool', head: 'lamps', paint: [0x96322a, 0xcf9a3a, 0x7a5a3a, 0x9c9486] },
  'blue-note': { long: 4.6, wide: 0.66, floor: 0.46, hood: 1.3, roof: 2, cab: [0.1, -1.3], front: [0.52, 0.24, 0.8,
    1.45],
    rear: [0.52, 0.24, 0.8, -1.35], load: 'spare', head: 'crest', paint: [0x2c7c84, 0xdccfb4, 0xc49a40, 0x3a2f30] },
  'scent-trail': BUGGY,
  'honey-run': VAN,
  vesper: { long: 5, wide: 0.72, floor: 0.5, hood: 1.4, roof: 2.35, cab: [0.5, -2], front: [0.48, 0.24, 0.84, 1.8],
    rear: [0.48, 0.24, 0.84, -1.6], load: 'none', head: 'crest', paint: [0x27252a, 0x7d1f2b, 0xa39c92, 0xa39c92] },
  prometheus: { long: 4.7, wide: 0.7, floor: 0.56, hood: 1.4, roof: 2.5, cab: [0.7, -2.1], front: [0.54, 0.22, 0.76,
    1.6],
    rear: [0.54, 0.22, 0.76, -1.3], load: 'coils', head: 'helm', paint: [0x565a3a, 0x3a3a2c, 0xb08a42, 0x8fd2ea] },
  'baker-street': { long: 4.2, wide: 0.72, floor: 0.7, hood: 1.4, roof: 3.1, cab: [0.1, -1.9], front: [0.56, 0.16, 0.76,
    1.3],
    rear: [0.6, 0.18, 0.76, -1.25], load: 'lanterns', head: 'crest', paint: [0x24443a, 0x26262a, 0xb48a3c, 0xe0cda6] },
  'whistlestop-ii': { long: 4.7, wide: 0.64, floor: 0.44, hood: 1.3, roof: 1.7, cab: [-0.1, -1.1],
    front: [0.36, 0.24, 0.62, 1.2],
    rear: [0.8, 0.54, 0.74, -1.35], load: 'stacks', head: 'helm', paint: [0xe2d6ba, 0x2c2a2b, 0xc49a40, 0x8a2f28] },
  'mayfly-ii': { long: 4.6, wide: 0.56, floor: 0.42, hood: 1.2, roof: 1.5, cab: [-0.2, -1.3], front: [0.57, 0.2, 0.68,
    1.35],
    rear: [0.57, 0.2, 0.68, -1.3], load: 'spare', head: 'crest', paint: [0x7c2434, 0xe6dabd, 0xc49a40, 0xe6dabd] },
  ranger: BUGGY,
  bramble: VAN,
};
