import { terraces } from './speedway-crowd.js';
import { TRACK, station } from '../../config/track.js';

const STEEL = 0x33383c;
const AMBER = 0xc18433;
const CREAM = 0xc6ba9f;
const RED = 0x913927;
const BLUE = 0x3d505b;

export function grandstand(draw) {
  for (let i = 0; i < TRACK.steps; i += 2) {
    const side = i % 64 < 16;
    const p = station(i + 1, side ? 54 : 40);
    const w = side ? 26.5 : 32;
    const yaw = p.yaw - Math.PI / 2;
    draw(p.x, 6.07, p.z, w, .24, 3.19, STEEL, yaw);
    if (!side) {
      for (const r of [18, -18]) {
        const post = station(i, r);
        draw(post.x, .49, post.z, .41, .98, .41, i % 4 ? RED : STEEL, yaw, 0, 0, true);
        draw(post.x, .83, post.z, .42, .16, .42, CREAM, yaw, 0, 0, true);
        draw(post.x, .11, post.z, .61, .22, .61, STEEL, yaw, 0, 0, true);
      }
    }
  }
  for (const s of [-1, 1]) {
    terraces(draw,s);
    for (let i = 0; i < 7; i++) {
      const x = s * (i - 3) * 8.5;
      draw(x, 22, s * 246, 1, 26, 1, STEEL);
      draw(x, 34, s * 234, 8.5, 1, 28, i % 2 ? RED : CREAM, 0, -0.12 * s);
      draw(x, 36, s * 246, 7, 4.4, 0.55, i % 2 ? AMBER : BLUE);
    }
    draw(0, 32.5, s * 220, 60, 3.5, 1.6, STEEL);
    for (let j = 0; j < 12; j++) {
      const x = s * (j * 2.3 + 50);
      draw(x, 3, -s * 242.8, 2.25, 6, 0.5, j % 2 ? 0x595666 : STEEL);
      draw(x, 8, -s * 231.2, 2.3, 1.4, 0.7, j % 2 ? RED : CREAM);
    }
    for (const k of [-1, 1]) {
      draw(s * 43, 7, k * 136, 4.5, 14, 18.4, STEEL);
      for (let i = 0; i < 5; i++) draw(s * 43, 2 + i * 2.4, k * 136, 4.7, 1, 18.6, AMBER);

    }
  }
}
