// The refinery: fuel tanks that go up, columns to climb, and pipes to run along.
export default {
  name: 'Black Refinery',
  buildings: [
    [8, -35, 34, -15, 20, 4, 'office-n'], [-34, -35, -10, -21, 9, 0, 'market-n', [3, 1]],
  ],
  // Round things: [x, z, radius, height, kind, name]. Tanks blow up when they burst.
  drums: [
    [-25, 21, 8, 12, 'fuel', 'fuel-a'], [-4, 24, 8, 12, 'fuel', 'fuel-b'], [-25, -4, 6.5, 10, 'fuel', 'fuel-c'],
    [28, 27, 4, 30, 'column', 'column-a'], [28, 13, 4, 26, 'column', 'column-b'], [32, -5, 2.2, 36, 'flare', 'flare'],
  ],
  ramps: [[-31, 0.15, -21, -23, 9, -11.5, 'z-', 'market-n'], [4, 0, -49, 19, 3.8, -42, 'x+', '']],
  bridges: [[3.6, 10.4, 22, 24.4, 12, 26], [-17.4, 10.4, 20, -11.6, 12, 24], [26, 16, 16.6, 30, 17.4, 23.4]],
  roof: [[11, -32, 16, -27, 3], [27, -21, 32, -17, 4.6], [-32, -33, -28, -29, 2.2]],
  dumpsters: [[-10, -31, -8.2, -28], [13, -15, 16, -13.2]],
  buses: [[-38.8, 6, 0], [4, 38.8, Math.PI / 2]],
  bars: [[28, 17, 28, 23, 9]],
  ropes: [[14, 10.4, 24, 6]],
  health: [[14, 24]],
  weapons: [[-1, 4], [-1, -24], [12, 4], [46, 0], [21, -25]],
};
