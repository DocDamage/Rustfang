import { block, pad, points, prop, radial, ramp, ringBlocks, strip } from './layout-kit.js';

// The circular creditor's hall: six approaches, three paired shutter lanes, accessible side galleries.
export const UNPAID_VAULT = {
  id: 'unpaid-vault', name: 'The Unpaid Vault', theme: 'vault', reach: 130, spawn: [0, -88, 0],
  starts: [[0,-87,0],[58,-42,-.94],[58,42,-2.2],[0,87,Math.PI],[-58,42,2.2],[-58,-42,.94]],
  pickups: points(58, 12, Math.PI / 12),
  pieces: [
    ...ringBlocks(112, 18, 23, 9, 16, 'vault'),
    ...ringBlocks(38, 6, 12, 5, 6, 'bullion', Math.PI / 6),
    ...[-1, 1].flatMap(s => [
      block(s * 73, -34, 12, 23, 14, 'shutter', 0),
      block(s * 73, 0, 12, 18, 17, 'vault'),
      block(s * 73, 34, 12, 23, 14, 'shutter', 0),
      block(s * 98, 0, 15, 42, 6, 'deck'),
      ramp(s * 98, -33, 12, 24, 6),
      ramp(s * 98, 33, 12, 24, 6, 180),
      block(s * 45, -78, 15, 11, 5, 'bullion', 25 * s),
      block(s * 45, 78, 15, 11, 5, 'bullion', -25 * s),
      pad(s * 87, -62, 17, -s * 30),
      strip(s * 22, -75, 8, 21),
      strip(s * 22, 75, 8, 21, 180),
    ]),
    block(0, 105, 24, 6, 20, 'shutter'),
    block(0, -105, 24, 6, 20, 'shutter'),
    block(-23, 0, 8, 8, 3, 'bullion'), block(23, 0, 8, 8, 3, 'bullion'),
  ],
  props: [...radial(66, 12, Math.PI / 12).map(([x,z,a], i) => prop(i % 2 ? 'crates' : 'chunk', x,z,a)),
    prop('dumpster', -75, 63), prop('dumpster', 75, -63)],
};
