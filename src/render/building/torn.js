// The wall between two parts of one building, seen only once the other part has gone: rooms cut open floor by floor.
import { LOOK } from '../../config/look.js';
import { createRng } from '../../core/rng.js';
import { UV } from '../atlas/atlas.js';
import { createFace, wallOf } from './face.js';
import { SHOP } from './styles.js';

const PAPERS = [0x9c8f76, 0x7a8470, 0x8a7484, 0x90826a, 0x6f7f84];

export function tornWall(q, side, plane, b, look) {
  const { from, to } = wallOf(b, side);
  const face = createFace(q, side, plane, from, to);
  const rng = createRng(Math.round(plane * 91 + from * 17 + 70000));
  const floors = Math.max(1, Math.round((b.y1 - SHOP) / 3.75)) + 1;
  const rooms = Math.max(2, Math.round(face.length / 4.4));
  const wide = face.length / rooms;
  for (let i = 0; i < floors; i++) {
    const y0 = i ? SHOP + ((b.y1 - SHOP) * (i - 1)) / (floors - 1) : 0;
    const y1 = i === floors - 1 && i ? b.y1 : SHOP + ((b.y1 - SHOP) * i) / Math.max(1, floors - 1);
    for (let k = 0; k < rooms; k++) {
      const [a0, a1] = [k * wide, (k + 1) * wide];
      face.panel(a0, y0, a1, y1, -0.35, rng.pick(PAPERS), 0.72);
      if (rng.next() < 0.5) face.panel(a0 + 1, y0 + 0.2, a0 + 2.1, y0 + 2.5, -0.33, 0x2a2530, 1);
      else if (rng.next() < 0.6) face.panel(a0 + 0.8, y0 + 1.1, a1 - 0.9, y0 + 2.4,
          -0.33, 0xffffff, 0.8, UV.extra('posters'));
      if (k) face.slab(a0 - 0.09, y0, a0 + 0.09, y1, -0.35, rng.range(-0.1, 0.25), look.hex, 0.75);
      // Broken edge of the floor above, with bent steel sticking out of it.
      const out = rng.range(0.1, 0.7);
      face.slab(a0, y1 - 0.3, a1, y1, -0.35, out, LOOK.pavement, 0.9);
      for (let n = 0; n < 3; n++) {
        const a = a0 + rng.range(0.3, wide - 0.3);
        face.slab(a, y1 - 0.18, a + 0.05, y1 - 0.13, out, out + rng.range(0.3, 0.9), LOOK.metalDark, 1);
      }
    }
  }
}
