// Bought from a hot dog stand that closed. It has not stopped dancing since.
import { arc, box, lathe, ring, rod, tube, twin } from '../../parts/pieces.js';
import { coil } from '../../parts/mechanics.js';
import { junk } from './junk.js';

const lump = (from, to, r) => lathe('kMeat', [[0, to], [r * 0.7, to - 0.012], [r, to - 0.05],
  [r * 1.02, (from + to) / 2], [r, from + 0.05],
  [r * 0.7, from + 0.012], [0, from]], 'y', [0, 0, 0], { sides: 16 });

const shape = [box('kGlove', [0.3, 0.04, 0.24], [0, 0.02, 0]), box('kRed', [0.26, 0.05, 0.2], [0, 0.05, 0]),
  coil('spring', [0, 0, 0], 0.055, 0.06, 0.2, 5, 0.012).map((piece) => ({ ...piece, size: [0.055, 0.012, 'y', 14],
    at: [0, piece.at[2] + 0.01, 0] }))];

const legs = [lump(0, 0.2, 0.09), box('kRed', [0.19, 0.05, 0.19], [0, 0.17, 0], { cut: 0.02 }),
  twin(tube('kChar', [[0.04, 0.03, 0.08], [0.07, 0.06, 0.07], [0.09, 0.1, 0.03]], 0.008))];

const chest = [lump(0, 0.22, 0.092),
  // Mustard, applied with feeling.
  tube('kYellow', Array.from({ length: 7 }, (_, i) => [i % 2 ? 0.045 : -0.045, 0.01 + i * 0.033, 0.086]), 0.012),
  // Arms up.
  twin(tube('kMeat', [[0.08, 0.13, 0], [0.17, 0.12, 0.02], [0.2, 0.21, 0.03], [0.17, 0.29, 0.03]], 0.02),
    lathe('kGlove', [[0, 0.04], [0.035, 0.02], [0.035, -0.02], [0, -0.04]], 'y', [0.168, 0.31, 0.03]),
    rod('kGlove', [0.012, 0.012, 0.05, 'y', 8], [0.148, 0.345, 0.03]),
      rod('kGlove', [0.012, 0.012, 0.05, 'y', 8], [0.18, 0.35, 0.03]))];

const face = [lump(0, 0.21, 0.088),
  twin(rod('kGlove', [0.027, 0.027, 0.012, 'z', 14], [0.034, 0.13, 0.08], { turn: [0, 0.35, 0] }),
    rod('seam', [0.012, 0.012, 0.012, 'z', 10],
    [0.036, 0.125, 0.089], { turn: [0, 0.35, 0] }), tube('kChar',
      [[0.012, 0.17, 0.082], [0.035, 0.183, 0.076], [0.058, 0.17, 0.064]], 0.006)),
  tube('kChar', arc(0, 0.095, 0.042, 200, 340, 5).map(([x, y]) => [x, y, 0.09]), 0.009),
  // A little hat.
  rod('kGlove', [0.075, 0.075, 0.012, 'y', 18], [0.02, 0.215, 0], { turn: [0, 0, -0.2] }),
    rod('kGlove', [0.045, 0.05, 0.08, 'y', 16],
    [0.028, 0.255, 0], { turn: [0, 0, -0.2] }), ring('kRed', [0.049, 0.01, 'y', 16], [0.022, 0.228, 0],
      { turn: [0, 0, -0.2] })];

export default (mounts) => junk(mounts, { shape, moving: [
  { p: [0, 0.18, 0], wiggle: [0.34, 7, 0], shape: legs },
    { p: [0, 0.2, 0], chain: true, wiggle: [0.5, 7, 1.3], shape: chest },
  { p: [0, 0.21, 0], chain: true, wiggle: [0.42, 7, 2.6], shape: face }] });
