// Downtown Gate: a road right through the bottom of a building, and a bank with a ramp to its roof.
export default {
  name: 'Downtown Gate',
  buildings: [
    [-34, -34, -12, -12, 50, 4, 'tower-s'], [-30, -30, -16, -16, 59, 4, 'tower-s'],
    [10, 5.5, 34, 34, 30, 0, 'flats-gn'], [10, -34, 34, -5.5, 30, 0, 'office-gs'],
    [-34, 9, -12, 34, 9, 2, 'market-bank', [2, 2]],
  ],
  over: [[10, -5.5, 34, 5.5, 10, 30, 0, 'flats-gate']],
  ramps: [[-12, 0.15, 20, 9, 9, 29, 'x-', 'market-bank'], [-49, 0, -4, -42, 3.8, 11, 'z+', ''],
    [-33, 9, 13, -23, 12, 21, 'x-', 'market-bank']],
  roof: [[13, 27, 18, 31, 2.6], [26, -31, 31, -26, 4.6], [-20, 29, -16, 33, 2.2]],
  dumpsters: [[-12, -20, -10.2, -17], [8.2, 10, 10, 13]],
  buses: [[-1, -30, 0.5], [38.8, 14, 0]],
  bars: [[-12, -26, 10, -26, 14], [-12, -15, 10, -15, 11]],
  ropes: [[22, 10, 0, 6]],
  health: [[22, 0]],
  weapons: [[-1, 3], [-25, 29], [0, 46], [0, -46]],
};
