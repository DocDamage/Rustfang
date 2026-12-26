// Everything about an artillery strike is announced in advance, right down to where it lands.
import { ULTIMATES } from '../../config/ultimates.js';
import { SUPERS } from '../../config/supers.js';
import { MEAT } from '../../config/crowd.js';
import { lerp } from '../../core/maths.js';
import { CAR_MOVES } from '../../config/car-moves.js';
import { box, ring, rod, twin } from '../../parts/pieces.js';

const paint = { glow: true };
const shell = [
  rod('moss', [0.21, 0.22, 0.8, 'z', 10]),
  rod('brass', [0.03, 0.22, 0.5, 'z', 10], [0, 0, 0.6]),
  ring('yellow', [0.22, 0.04, 'z', 12], [0, 0, 0.18]),
  rod('ember', [0.16, 0.04, 0.8, 'z', 8], [0, 0, -0.74], paint),
];
const cross = [
  ring('mark', [0.94, 0.05, 'y', 28], [0, 0, 0], paint),
  ...twin(box('lit', [0.37, 0.06, 0.045], [0.74, 0, 0], paint)),
  box('mark', [0.05, 0.06, 1.6], [0, 0, 0], paint),
];
const mine = [
  rod('dark', [0.49, 0.58, 0.26, 'y', 12]),
  ring('yellow', [0.45, 0.06, 'y', 12], [0, 0.11, 0]),
  rod('moss', [0.23, 0.31, 0.08, 'y', 12], [0, 0.16, 0]),
];
export const MODELS = {
  siegeRound: { count: 72, pieces: shell },
  zeroMark: { count: 72, pieces: cross },
  fieldMine: { count: 36, pieces: mine },
  liveMine: { count: 36, pieces: [rod('mark', [0.18, 0.2, 0.16, 'y', 12], [0, 0.23, 0], paint)] },
};

function round(s, draw, a, scale) {
  draw.at('siegeRound', lerp(s.px, s.x, a), lerp(s.py, s.y, a), lerp(s.pz, s.z, a), Math.atan2(s.vx, s.vz),
    scale, Math.atan2(-s.vy, Math.hypot(s.vx, s.vz)));
}

function marker(s, draw, size) {
  const { x, y, z } = s.target;
  draw.at('zeroMark', x, y, z, 0, size);
  draw.at('zeroMark', x, y, z, s.age * 2, size * Math.max(0.1, s.life / (s.age + s.life)));
}

export const FLYERS = {
  siegeShell: (s, draw, a) => round(s, draw, a, 1.35),
  landmine(s, draw, a, now) {
    draw.at('fieldMine', s.x, s.y, s.z, s.yaw, 1);
    if (s.age > CAR_MOVES.warbringer.back.arm) draw.at('liveMine', s.x, s.y, s.z, s.yaw, 1 + Math.sin(now * 13) * 0.25);
  },
  podRocket(s, draw, a) {
    round(s, draw, a, 0.94);
    marker(s, draw, SUPERS.suppression.burst);
  },
  heavyRound(s, draw, a) {
    round(s, draw, a, 1.85);
    marker(s, draw, ULTIMATES.opzero.radius);
  },
  conscript: (s, draw) => marker(s, draw, MEAT.warbringer.blast),
};
