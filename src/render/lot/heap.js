// A heap of dead cars, seen over the fence: flat ones underneath and whole ones on top.
import { ARENA_LOOK as HUE } from '../../config/arena-look.js';
import { drawBeam } from '../arena/boxes.js';

const COATS = [0x8a4f3c, 0x6f7f80, 0x9a8a55, 0x75637f, 0x6d7355, 0x8f8a84];

/** One car: a body, a cabin with dark windows, and whatever wheels are left. */
function drawCar(q, rng, x, y, z, yaw, flat) {
  const hex = rng.pick(COATS);
  const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
  drawBeam(q, { x, z, yaw, hx: 1, hz: 2.3, y0: y + 0.3, y1: y + 0.95 * flat + 0.2 }, hex, 'panel', 2);
  const [cx, cz] = [x - sin * 0.3, z - cos * 0.3];
  drawBeam(q, { x: cx, z: cz, yaw, hx: 0.82, hz: 1.05, y0: y + 0.95 * flat + 0.2, y1: y + 1.55 * flat + 0.2 }, HUE.dark,
    'plain', 2);
  drawBeam(q, { x: cx, z: cz, yaw, hx: 0.88, hz: 1.1, y0: y + 1.55 * flat + 0.2, y1: y + 1.68 * flat + 0.22 }, hex,
    'panel', 2);
  for (const [a, b] of [[1, 1.45], [-1, 1.45], [1, -1.45], [-1, -1.45]]) {
    if (rng.next() < 0.4) continue;
    drawBeam(q, { x: x + a * 0.92 * cos + b * sin, z: z + b * cos - a * 0.92 * sin, yaw, hx: 0.16, hz: 0.36, y0: y,
      y1: y + 0.72 }, HUE.dark, 'plain', 1);
  }
}

/** `size` is metres from the middle to the edge. */
export function drawHeap(q, rng, x, z, size) {
  const layers = Math.round(size * 0.9);
  for (let layer = 0; layer < layers; layer++) {
    const wide = size * (1 - layer / layers) * 0.8;
    const count = Math.max(1, Math.round(wide * 0.8));
    const top = layer > layers - 3;
    for (let i = 0; i < count; i++) {
      drawCar(q, rng, x + rng.range(-1, 1) * wide, layer * 1.15, z + rng.range(-0.5, 0.5) * wide, rng.range(0, 6.3),
        top ? 1 : 0.6);
    }
  }
}
