import { box, rod } from '../../parts/pieces.js';
import { lerp } from '../../core/maths.js';

export const MODELS = {
  spikeDart: { count: 8, pieces: [rod('brass', [0.02, 0.2, 1.6, 'z', 8]), rod('dark', [0.11, 0.12, 0.5, 'z', 8],
    [0, 0, -0.7])] },
  laneMark: { count: 160, pieces: [box('lit', [0.15, 0.07, 1.4], [0, 0, 0], { glow: true })] },
};

export const FLYERS = {
  rearSpike(s, draw, a) {
    draw.at('spikeDart', lerp(s.px, s.x, a), lerp(s.py, s.y, a), lerp(s.pz, s.z, a), s.yaw, 1);
  },
};

export const ACTS = {
  lastlap(f, draw, { x, y, z, yaw }) {
    if (f.super.running) return;
    const [dx, dz] = [Math.sin(yaw), Math.cos(yaw)];
    for (const side of [-3, 3]) {
      for (let i = 1; i < f.super.length; i += 2) {
        draw.at('laneMark', x + dx * i + dz * side, y + 0.12, z + dz * i - dx * side, yaw, 1);
      }
    }
  },
};
