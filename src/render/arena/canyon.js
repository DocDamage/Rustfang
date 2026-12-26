import { TRACK, station } from '../../config/track.js';
import { createRng } from '../../core/rng.js';

const STEEL = 0x342733;
const AMBER = 0xff9b19;
const CREAM = 0xffeca5;
const RED = 0xd63819;
const BLUE = 0x087682;

function tower(draw, x, z, h, yaw) {
  const at = (dx, y, dz, w, height, l, color, roll = 0) =>
    draw(x + dx * Math.cos(yaw) + dz * Math.sin(yaw), y, z + dz * Math.cos(yaw) - dx * Math.sin(yaw),
      w, height, l, color, yaw, 0, roll);
  for (const s of [-1, 1]) at(3 * s, h / 2, 0, 0.8, h, 1, STEEL);
  for (let i = 0; i < h / 6; i++) at(0, i * 6 + 3, 0, 0.65, 8.5, 0.5, STEEL, i % 2 ? 0.785 : -0.785);
  at(0, h, 0, 23, 10, 2, STEEL);
  for (let i = -3; i <= 3; i++) {
    for (const s of [-1, 1]) at(i * 3, h + s * 2, -1.25, 2.4, 3.5, 0.8, i % 2 ? CREAM : 0xffffff);
  }
}

function bluff(draw, x, z, h, width, yaw) {
  const bands = [0x934034, 0xba5730, 0x6d3132, 0xb34f32, 0xe58644, 0x873137, 0xcc7047];
  const step = h / bands.length;
  for (let i = 0; i < bands.length; i++) {
    const w = width * (1.3 - i * 0.07);
    draw(x, step * (i + 0.5), z, w, step * 1.08, w * 0.83, bands[i], yaw, 0, 0, true);
  }
}

function portal(draw, x, z, yaw) {
  for (const s of [-1, 1]) {
    draw(x, 8, z + s * 23, 2.5, 16, 2.5, STEEL);
    for (let i = 0; i < 4; i++) draw(x, i * 3 + 2, z + s * 23, 2.6, 1.5, 2.6, AMBER);
    draw(x, 18, z + s * 21, 3.6, 4.4, 9, STEEL);
    for (let j = 0; j < 3; j++) draw(x, 18, z + s * (18 + j * 2.6), 4, 2.1, 1.7, j ? RED : CREAM);
  }
  draw(x, 15.5, z, 2, 2, 45, STEEL);
  draw(x, 19, z, 2.5, 8, 30, STEEL, yaw);
  draw(x, 23, z, 3, 0.72, 31, AMBER);
  for (let i = 0; i < 24; i++) {
    for (const y of [14.8, 16]) draw(x, y, z + 1.85 * (i - 11.5), 3.5, 1.2, 1.85,
      (i + (y === 16 ? 1 : 0)) % 2 ? CREAM : STEEL);
  }
}

export function grandstand(draw) {
  const rng = createRng(814);
  for (let i = 0; i < TRACK.steps; i += 2) {
    const a = station(i + 1, 64);
    const b = station(i + 1, rng.range(94, 145));
    const h = rng.range(19, 65);
    bluff(draw, b.x, b.z, h, rng.range(38, 80), b.yaw);
    if (i % 10 === 2) bluff(draw, a.x, a.z, h * 1.28, 24, a.yaw);
    const rear = station(i + 1, 190);
    bluff(draw, rear.x, rear.z, rng.range(42, 104), rng.range(60, 128), rear.yaw);
    const side = i % 64 < 16;
    const p = station(i + 1, side ? 54 : 40);
    const w = side ? 26.5 : 32;
    const yaw = p.yaw - Math.PI / 2;
    draw(p.x, 3, p.z, w, 6.3, 3, i % 4 ? BLUE : RED, yaw);
    draw(p.x, 6.2, p.z, w, 1, 3.5, STEEL, yaw);
    if (i % 8 === 0) tower(draw, a.x, a.z, rng.range(28, 46), yaw);
    if (!side) {
      for (const r of [18, -18]) {
        const post = station(i, r);
        draw(post.x, 0.57, post.z, 1, 1.16, 1, i % 4 ? RED : CREAM, yaw, 0, 0, true);
      }
    }
  }
  for (const s of [-1, 1]) {
    portal(draw, -63 * s, s * 200, 0);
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
