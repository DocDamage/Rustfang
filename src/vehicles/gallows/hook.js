// What the crane arm ends in: elbow sheaves, pulley head, headache ball and the great hook.
import { box, lathe, orbit, plate, ring, rod, row, scaled, tube, twin } from '../../parts/pieces.js';
import { band } from '../../parts/fittings.js';

/** A cable sheave with its axle along X. */
const sheave = (radius, x, z = 0) => [
  lathe('iron', [[0, 0.045], [radius * 0.4, 0.045], [radius * 0.45, 0.02], [radius * 0.8, 0.02],
    [radius * 0.86, 0.05],
    [radius, 0.05], [radius * 0.88, 0], [radius, -0.05], [radius * 0.86, -0.05], [radius * 0.8, -0.02],
    [radius * 0.45, -0.02], [radius * 0.4, -0.045], [0, -0.045]], 'x', [x, 0, z], { sides: 17 }),
  rod('yellow', [radius * 0.3, radius * 0.3, 0.1, 'x', 14], [x, 0, z]),
  Array.from({ length: 5 }, (_, i) => rod('seam', [radius * 0.11, radius * 0.11, 0.05, 'x', 7],
    [x, Math.cos(i * 1.257) * radius * 0.62, z + Math.sin(i * 1.257) * radius * 0.62])),
];

/** Twin sheaves either side of the boom's hinge pin. */
export const ELBOW = [
  sheave(0.36, 0.36), sheave(0.36, -0.36), rod('iron', [0.11, 0.11, 0.78, 'x', 16]),
  twin(lathe('chrome', [[0, 0.05], [0.05, 0.045], [0.08, 0.02], [0.09, 0], [0, 0]], 'x', [0.41, 0, 0]),
    band('rope', 0.318, 0.06, 'x', [0.36, 0, 0], 18),
    // Cheek straps and pins keep the rope from jumping off.
    plate('shade', [[-0.41, 0.035], [0, 0.085], [0.41, 0.035], [0.41, -0.035], [0, -0.085], [-0.41, -0.035]],
      [0.03, 0.008, 'x'], [0.44, 0, 0]),
    row(2, [0, 0, 0.74], rod('steel', [0.026, 0.026, 0.14, 'x', 8], [0.39, 0, 0]))),
];

const CHEEK = [[-0.46, -0.1], [-0.42, 0.13], [-0.24, 0.2], [-0.06, 0.13], [0, 0.07], [0, -0.07], [-0.06, -0.13],
  [-0.24, -0.2], [-0.42, -0.13]];

// The rope leaves between the rollers at this part's origin, so a thrown line starts there.
export const BOOM_TIP = scaled(1.15,
  sheave(0.17, 0, -0.24),
  twin(plate('body', CHEEK, [0.05, 0.014, 'x'], [0.1, 0, 0]),
    rod('steel', [0.06, 0.06, 0.03, 'x', 12], [0.135, 0, -0.24]),
    rod('chrome', [0.03, 0.03, 0.03, 'x', 6], [0.155, 0, -0.24]),
    rod('steel', [0.02, 0.02, 0.03, 'x', 6], [0.13, 0.05, -0.4]),
    rod('steel', [0.02, 0.02, 0.03, 'x', 6], [0.13, -0.05, -0.4]),
    box('hazard', [0.012, 0.1, 0.12], [0.127, 0, -0.08], { cut: 0 })),
  // Fairlead: two rollers each way.
  row(2, [0, 0.11, 0], rod('chrome', [0.032, 0.032, 0.18, 'x', 10], [0, 0, -0.02])),
  row(2, [0.1, 0, 0], rod('chrome', [0.026, 0.026, 0.16, 'y', 10], [0, 0, 0.03])),
  ring('steel', [0.16, 0.025, 'z', 20], [0, 0, 0.0]),
  // Three claws cradle the ball, and still make a fist when the hook is away.
  orbit(3, 'z', plate('steel', [[-0.05, 0.13], [-0.03, 0.2], [0.12, 0.24], [0.27, 0.215], [0.37, 0.12], [0.4, 0.055],
    [0.33, 0.1], [0.24, 0.17], [0.12, 0.185], [0.02, 0.15]], [0.075, 0.018, 'x']), Math.PI / 3),
  orbit(3, 'z', rod('chrome', [0.03, 0.03, 0.1, 'x', 8], [0, 0.18, 0.02]), Math.PI / 3),
  orbit(3, 'z', box('yellow', [0.08, 0.02, 0.1], [0, 0.243, 0.13], { cut: 0.006 }), Math.PI / 3),
);

/** The weight that keeps the rope tight, and the swivel under it. */
export const BALL = scaled(1.12,
  rod('rope', [0.022, 0.022, 0.16, 'y', 8], [0, -0.06, 0]),
  lathe('iron', [[0, 0.17], [0.05, 0.165], [0.06, 0.14], [0.11, 0.105], [0.15, 0.03], [0.152, -0.03], [0.11, -0.105],
    [0.06, -0.14], [0.05, -0.17], [0, -0.17]], 'y', [0, -0.26, 0], { sides: 20 }),
  lathe('yellow', [[0.154, 0.028], [0.156, 0], [0.154, -0.028], [0.14, -0.028], [0.14, 0.028]], 'y', [0, -0.26, 0],
    { sides: 20, skin: 'hazard' }),
  rod('chrome', [0.035, 0.035, 0.08, 'y', 10], [0, -0.44, 0]),
);

const swing = (z, y, radius, from, to, steps) => Array.from({ length: steps + 1 }, (_, i) => {
  const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
  return [z + Math.cos(a) * radius, y + Math.sin(a) * radius];
});

const GRIP = [
  [-0.075, -0.1], [-0.085, -0.24], ...swing(0, -0.56, 0.29, 138, 372, 14), [0.31, -0.36], [0.25, -0.31],
  [0.215, -0.42], ...swing(0.015, -0.54, 0.155, 384, 118, 13), [0.075, -0.24], [0.075, -0.1],
];

/** Hangs from the shackle at its origin with its mouth to the front. */
export const HOOK = scaled(1.15,
  ring('chrome', [0.062, 0.022, 'x', 14], [0, -0.02, 0]),
  lathe('steel', [[0, 0.05], [0.07, 0.05], [0.085, 0.03], [0.085, -0.03], [0.07, -0.05], [0, -0.05]], 'y',
    [0, -0.11, 0], { sides: 14 }),
  plate('steel', GRIP, [0.15, 0.045, 'x']),
  // Shank band, sprung latch and a wear strip polished by a thousand bumpers.
  box('hazard', [0.165, 0.09, 0.18], [0, -0.19, 0], { cut: 0.02 }),
  box('chrome', [0.05, 0.02, 0.24], [0, -0.33, 0.155], { turn: [0.32, 0, 0] }),
  rod('iron', [0.03, 0.03, 0.17, 'x', 10], [0, -0.285, 0.05]),
  ring('spring', [0.036, 0.009, 'x', 10], [0.05, -0.285, 0.05]),
  tube('chrome', swing(0, -0.55, 0.17, 200, 340, 6).map(([z, y]) => [0, y - 0.012, z]), 0.03, { sides: 8 }),
  // The point is dipped in yellow paint, as a courtesy.
  plate('yellow', [[0.302, -0.5], [0.322, -0.36], [0.25, -0.295], [0.2, -0.425], [0.17, -0.48]], [0.162, 0.045, 'x']),
  twin(rod('steel', [0.02, 0.02, 0.03, 'x', 6], [0.08, -0.6, -0.225]),
    rod('steel', [0.02, 0.02, 0.03, 'x', 6], [0.08, -0.47, -0.21])),
);
