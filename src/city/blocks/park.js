// Funland, closed for good: a wheel that still turns, a loop that still works, and a carousel that will not stop.
export default {
  name: 'Funland',
  kind: 'park',
  buildings: [[-36, -37, -6, -28, 9, 3, 'market-mid', [5, 1]], [26, 14, 36, 36, 9, 5, 'market-east', [1, 3]]],
  drums: [[14, 25, 9, 11, 'tent', 'tent'], [-24, -13, 7, 8, 'carousel', 'carousel']],
  ferris: [-14, 20],
  rides: [
    { k: 'loop', x: 22, z: -10, r: 0, w: 9, h: 22 }, { k: 'hill', x: -2, z: -11, r: 0, w: 9, l: 24, h: 4 },
    { k: 'bars', x: 6, z: 7, r: 90, w: 10, l: 14, h: 9 }, { k: 'pad', x: -36, z: 8, r: 0, w: 5, h: 16 },
  ],
  ramps: [],
  bridges: [],
  roof: [],
  dumpsters: [[-6, -35, -4.2, -32]],
  buses: [[-38.6, 32, 0]],
  bars: [],
  ropes: [],
  health: [[-2, -11], [-14, 32]],
  weapons: [[-36, -20], [36, 0], [0, 36], [0, -36], [-14, 8]],
};
