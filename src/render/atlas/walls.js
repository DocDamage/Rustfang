// Bare wall surfaces, one per building style. Painted near white: the building's own colour tints them.
import { fill, hatch, stroke } from './ink.js';

const FULL = 256;
const LINE = '#00000030';

function bricks(c, rng, rowHeight, brick, chance) {
  for (let row = 0; row * rowHeight < FULL; row++) {
    const shift = row % 2 ? brick / 2 : 0;
    for (let x = -shift; x < FULL; x += brick) {
      const roll = rng.next();
      if (roll < chance) {
        fill(c, rng.pick(['#0000001c', '#00000012', '#ffffff', '#0000002a']), x + 2, row * rowHeight + 2, brick - 4,
          rowHeight - 4);
      }
      if (roll < chance * 2.4) fill(c, LINE, x + 2, row * rowHeight + rowHeight - 3, brick - 4, 2);
      if (roll < chance * 1.8) fill(c, LINE, x + brick - 3, row * rowHeight + 2, 2, rowHeight - 4);
    }
  }
}

function crack(c, rng, x, y, steps) {
  for (let i = 0; i < steps; i++) {
    const nx = x + rng.range(-14, 14);
    const ny = y + rng.range(8, 18);
    stroke(c, rng, x, y, nx, ny, 2.5, '#0000005c');
    x = nx;
    y = ny;
  }
}

const SURFACES = [
  // Cast concrete panels with tie holes.
  (c, rng) => {
    fill(c, LINE, 0, 0, FULL, 4);
    fill(c, LINE, 0, 0, 4, FULL);
    for (const x of [36, 220]) for (const y of [44, 212]) fill(c, '#00000048', x, y, 7, 7);
    crack(c, rng, 190, 20, 4);
  },
  (c, rng) => bricks(c, rng, 16, 42, 0.3),
  // Glazed tiles.
  (c, rng) => {
    for (let i = 0; i < 8; i++) {
      fill(c, '#0000001e', i * 32, 0, 2, FULL);
      fill(c, '#0000001e', 0, i * 32, FULL, 2);
    }
    for (let i = 0; i < 9; i++) {
      fill(c, '#00000014', Math.floor(rng.range(0, 8)) * 32 + 2, Math.floor(rng.range(0, 8)) * 32 + 2, 30, 30);
    }
  },
  (c, rng) => bricks(c, rng, 64, 128, 0.5),
  // Ribbed cladding.
  (c, rng) => {
    for (let x = 0; x < FULL; x += 16) fill(c, '#00000022', x, 0, 5, FULL);
    fill(c, LINE, 0, 126, FULL, 4);
    for (let i = 0; i < 5; i++) fill(c, '#00000014', Math.floor(rng.range(0, 16)) * 16 + 5, 0, 11, FULL);
  },
  // Old plaster falling off the brick beneath.
  (c, rng) => {
    c.save();
    c.beginPath();
    for (const [x, y, w, h] of [[60, 208, 74, 46], [214, 40, 50, 34]]) {
      c.moveTo(x + w, y);
      for (let i = 1; i <= 9; i++) {
        const angle = (i / 9) * Math.PI * 2;
        const reach = rng.range(0.7, 1.05);
        c.lineTo(x + Math.cos(angle) * w * reach, y + Math.sin(angle) * h * reach);
      }
    }
    c.clip();
    fill(c, '#d3c8c4', 0, 0, FULL, FULL);
    bricks(c, rng, 16, 42, 0.6);
    c.restore();
    crack(c, rng, 120, 0, 6);
  },
];

export function paintWall(c, rng, style) {
  SURFACES[style](c, rng);
  // Soot, rain streaks and a few inked shading strokes.
  for (let i = 0; i < 6; i++) {
    fill(c, '#0000000e', rng.range(0, 230), rng.range(0, 150), rng.range(6, 22), rng.range(50, 130));
  }
  hatch(c, rng, rng.range(10, 150), rng.range(190, 214), 60, 6, '#00000038');
}
