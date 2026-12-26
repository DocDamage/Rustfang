import { ring, rod } from '../../parts/pieces.js';
import { ULTIMATES } from '../../config/ultimates.js';

const { redline_run: road, redline_dive: sky } = ULTIMATES;
const glow = { glow: true };

export const MODELS = {
  machRoad: { count: 16, pieces: [rod('mark', [0.09, 0.09, 1, 'z', 6], [0, 0, 0.5], glow)] },
  machSpot: { count: 12, pieces: [ring('mark', [1, 0.04, 'y', 32], [0, 0, 0], glow)] },
  machSpear: { count: 36, pieces: [rod('machwraith', [0.02, 0.16, 1, 'z', 8], [0, 0, 0.5], glow),
    rod('white', [0.1, 0.05, 0.5, 'z', 8], [0, 0, 0.15], glow)] },
};

export const FLYERS = {
  machDart(s, draw) {
    draw.between('machSpear', s.x - s.vx * 0.05, s.y - s.vy * 0.05, s.z - s.vz * 0.05, s.x, s.y, s.z);
  },
};

export const ACTS = {
  redline_run(f, draw) {
    const { x, y, z, route } = f.super;
    const sin = Math.sin(route);
    const cos = Math.cos(route);
    const along = road.out;
    for (const side of [-road.wide, road.wide]) {
      const ax = x + side * cos;
      const az = z - side * sin;
      draw.between('machRoad', ax - along * sin, y + 0.14, az - along * cos, ax + along * sin, y + 0.14,
        az + along * cos);
    }
    draw.at('machSpot', x, y + 0.12, z, 0, road.radius);
  },
  redline_dive(f, draw) {
    const { x, y, z } = f.super;
    draw.at('machSpot', x, y + 0.12, z, 0, sky.radius);
  },
};

export function habit(f, draw, { x, y, z, yaw }) {
  if (!f.alive || f.tactic.on !== 'lance_run' || f.tactic.phase === 'rest') return;
  const long = f.tactic.phase === 'wind' ? 2.2 : 4.6;
  draw.between('machSpear', x, y + 1, z, x + Math.sin(yaw) * long, y + 1, z + Math.cos(yaw) * long, 1.65);
}
