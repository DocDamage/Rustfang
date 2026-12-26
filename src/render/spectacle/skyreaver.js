// Marks stay at their original size. Only the second ring counts down.
import { box, ring, rod } from '../../parts/pieces.js';
import { lerp } from '../../core/maths.js';
import { lockedOn } from '../../combat/moves/skyreaver/sky.js';

const hot = { glow: true };
export const MODELS = {
  skyPip: { count: 96, pieces: [ring('mark', [1, 0.032, 'y', 40], [0, 0, 0], hot)] },
  skyTime: { count: 96, pieces: [ring('skyreaver', [1, 0.042, 'y', 32], [0, 0, 0], hot)] },
  skyRay: { count: 72, pieces: [rod('skyreaver', [0.09, 0.09, 1, 'z', 10], [0, 0, 0.5], hot),
    rod('white', [0.06, 0.025, 1, 'z', 8], [0, 0.055, 0.5], hot)] },
  skyShell: { count: 72, pieces: [rod('steel', [0.07, 0.1, 0.6, 'z', 10]),
    rod('mark', [0.01, 0.09, 0.28, 'z', 8], [0, 0, 0.4]),
    box('lit', [0.12, 0.12, 0.42], [0, 0, -0.46], hot),
    box('dark', [0.38, 0.05, 0.22], [0, 0, -0.18])] },
};

export const FLYERS = {
  skyBolt(s, draw) {
    draw.between('skyRay', s.x, s.y, s.z, s.x - s.vx * 0.04, s.y - s.vy * 0.04, s.z - s.vz * 0.04, 1.8);
  },
  skyMicro(s, draw, a) {
    draw.at('skyShell', lerp(s.px, s.x, a), lerp(s.py, s.y, a), lerp(s.pz, s.z, a), s.yaw, 1.3,
      Math.atan2(-s.vy, Math.hypot(s.vx, s.vz)), s.age * 8);
  },
  skyMark({ x, y, z, yaw, size, life, look, target }, draw) {
    const k = life / target.time;
    if (look === 3) {
      const dx = Math.sin(yaw) * target.long / 2;
      const dz = Math.cos(yaw) * target.long / 2;
      for (const side of [-size, size]) {
        const u = x + Math.cos(yaw) * side;
        const v = z - Math.sin(yaw) * side;
        draw.between('skyRay', u - dx, y, v - dz, u + dx, y, v + dz);
      }
    }
    draw.at('skyPip', x, y, z, yaw, size);
    draw.at('skyTime', x, y + 0.1, z, yaw, size * k);
    if (look === 1) draw.between('skyRay', x, y, z, x, y + 40, z, 0.5 + 12 * (1 - k) ** 8);
    if (look === 2) draw.at('skyShell', x, y + 40 * k, z, yaw, 2, Math.PI / 2);
  },
};

export const ACTS = {
  judgement(f, draw, { x, y, z, now }) {
    const s = f.super;
    if (s.wind <= 0 && s.stuck > 0) draw.between('skyRay', x, y + 2.4, z, s.x, s.y, s.z, 9 + Math.sin(now * 52));
  },
};

export function habit(f, draw, { x, y, z, world }) {
  if (!f.alive || f.def.id !== 'skyreaver') return;
  const b = lockedOn(f, world.time)?.body;
  if (!b) return;
  draw.at('skyPip', b.x, b.y + 1.5, b.z, 0, b.radius + 0.7, Math.sin(world.time * 8) * 0.3);
  draw.between('skyRay', x, y + 2.5, z, b.x, b.y + 1.5, b.z, 0.24);
}
