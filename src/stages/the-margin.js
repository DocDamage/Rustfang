import { block, pad, piece, points, prop, radial, ramp, strip } from './layout-kit.js';

// Ink workshop: three rehearsal lines, broken ring pylons, a permanent and open central floor.
export const THE_MARGIN = {
  id: 'the-margin', name: 'The Margin', theme: 'margin', reach: 120, spawn: [0,-91,0],
  starts: radial(85, 6, Math.PI / 6),
  pickups: points(55, 12, Math.PI / 12),
  pieces: [
    ...[-1,1].flatMap(s => [
      block(s * 108, 0, 8, 58, 20, 'ink'),
      block(s * 108, -60, 8, 26, 15, 'glass'),
      block(s * 108, 60, 8, 26, 15, 'glass'),
      block(s * 70, -17, 12, 18, 7, 'ink', s * 24),
      block(s * 70, 18, 12, 18, 7, 'ink', -s * 24),
      block(s * 82, -96, 16, 9, 11, 'glass', -s * 32),
      block(s * 82, 96, 16, 9, 11, 'glass', s * 32),
      block(s * 45, 0, 9, 20, 4, 'deck'),
      ramp(s * 45, -20, 9, 20, 4),
      ramp(s * 45, 20, 9, 20, 4, 180),
      piece('bars', s * 83, 0, 12, 24, 13, '', 0),
      pad(s * 97, 34, 18, -s * 90),
      pad(s * 97, -34, 18, -s * 90),
    ]),
    block(0, -108, 34, 7, 16, 'ink'), block(0, 108, 34, 7, 16, 'ink'),
    strip(0, 0, 7, 20), strip(-27, -48, 6, 18), strip(27, 48, 6, 18, 180),
    piece('hoop', -45, 0, 12, 0, 13, '', 0), piece('hoop', 45, 0, 12, 0, 13, '', 0),
  ],
  props: radial(61, 12, Math.PI / 12).map(([x,z,a],i) => prop(i % 3 === 0 ? 'chunk' : 'crates',x,z,a)),
};
