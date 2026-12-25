// Fell off an aeroplane. Nobody has come back for it.
import { box, lathe, orbit, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { engine } from './engines.js';

const Y = 0.29;

const block = [
  // The nacelle, open at both ends.
  lathe('kTin', [[0.2, 0.4], [0.245, 0.41], [0.27, 0.36], [0.275, 0.1], [0.25, -0.16], [0.19, -0.33], [0.17, -0.33],
    [0.2, -0.1], [0.215, 0.2], [0.2, 0.4]], 'z', [0, Y, 0], { sides: 24 }),
  ring('chrome', [0.225, 0.028, 'z', 24], [0, Y, 0.395]), ring('kRed', [0.274, 0.012, 'z', 24], [0, Y, 0.27]),
  ring('iron', [0.262, 0.013, 'z', 24], [0, Y, -0.08]),
  // The burner, seen from behind: petals, a glowing ring, and a cone.
  lathe('kRust', [[0.19, -0.3], [0.2, -0.3], [0.15, -0.46], [0.14, -0.46]], 'z', [0, Y, 0], { sides: 14 }),
  rod('ember', [0.13, 0.13, 0.02, 'z', 20], [0, Y, -0.36], { glow: true }),
  lathe('dark', [[0.075, -0.34], [0.05, -0.42], [0, -0.5], [0, -0.34]], 'z', [0, Y, 0]),
  // Plumbing.
  twin(tube('copper', [[0.2, Y - 0.17, 0.3], [0.27, Y - 0.12, 0.12], [0.25, Y - 0.1, -0.1], [0.19, Y - 0.05, -0.27]],
    0.016),
    tube('steel', [[0.12, Y + 0.24, 0.28], [0.17, Y + 0.235, 0.05], [0.13, Y + 0.2, -0.2]], 0.013),
    box('iron', [0.06, 0.2, 0.09], [0.17, 0.09, 0.2], { turn: [0, 0, 0.35] }),
    box('iron', [0.06, 0.2, 0.09], [0.15, 0.09, -0.12], { turn: [0, 0, 0.35] })),
  box('kGreen', [0.14, 0.09, 0.2], [0, Y + 0.285, 0.1]), box('brass', [0.08, 0.05, 0.01], [0, Y + 0.29, 0.205]),
  row(2, [0, 0, 0.12], rod('chrome', [0.013, 0.013, 0.02, 'y', 6], [0.04, Y + 0.335, 0.1])),
  box('dark', [0.4, 0.05, 0.5], [0, 0.02, 0.03]),
  row(2, [0, 0, 0.32], box('kHazard', [0.42, 0.055, 0.05], [0, 0.02, 0.04])),
];

const fan = [
  orbit(14, 'z', box('kSaw', [0.055, 0.15, 0.01], [0, 0.115, 0], { turn: [0, 0.65, 0], cut: 0 })),
  lathe('kRed', [[0, 0.11], [0.03, 0.07], [0.055, 0], [0, 0]], 'z'),
  // The white swirl every one of these has.
  tube('kGlove', [[0.01, 0.01, 0.1], [0.03, -0.015, 0.06], [-0.01, -0.045, 0.02]], 0.008),
];

export default (mounts) => engine(mounts, { block, moving: [{ p: [0, Y, 0.3], whirl: ['z', 2.8], shape: fan }] });
