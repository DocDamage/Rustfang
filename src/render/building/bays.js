// One bay of wall: an upstairs window, or a piece of the ground floor.
import { LOOK } from '../../config/look.js';
import { cutUV, UV } from '../atlas/atlas.js';
import { SHOP } from './styles.js';

const WHITE = 0xffffff;

/** Wall with a rectangular hole in it. The surface texture runs on unbroken around the hole. */
function wallAround(face, bay, hole, hex, shade, uv) {
  const { a0, a1, y0, y1 } = bay;
  const part = (l, b, r, t) => {
    if (r - l < 0.01 || t - b < 0.01) return;
    face.panel(l, b, r, t, 0, hex, shade, cutUV(uv, (l - a0) / (a1 - a0), (b - y0) / (y1 - y0),
      (r - a0) / (a1 - a0), (t - y0) / (y1 - y0)));
  };
  part(a0, y0, hole.a0, y1);
  part(hole.a1, y0, a1, y1);
  part(hole.a0, y0, hole.a1, hole.y0);
  part(hole.a0, hole.y1, hole.a1, y1);
}

function pickMood(rng) {
  const roll = rng.next();
  if (roll < 0.07) return 2;
  if (roll < 0.13) return 3;
  return roll < 0.42 ? 1 : 0;
}

export function windowBay(face, bay, look, rng) {
  const { style, trim, hex } = look;
  const [w, h, sill] = trim.open;
  const scale = (bay.y1 - bay.y0) / 3.75;
  const middle = (bay.a0 + bay.a1) / 2;
  const half = Math.min(w, (bay.a1 - bay.a0) * 0.86) / 2;
  const y0 = bay.y0 + sill * scale;
  const hole = { a0: middle - half, a1: middle + half, y0, y1: y0 + h * scale };
  wallAround(face, bay, hole, hex, 1, UV.wall(style));
  face.reveal(hole.a0, hole.y0, hole.a1, hole.y1, trim.recess, hex, 0.95);
  face.tag('glass', () => {
    face.panel(hole.a0, hole.y0, hole.a1, hole.y1, -trim.recess, WHITE, 1, UV.window(style, pickMood(rng)));
  }, { broken: UV.window(style, 3) });
  if (trim.sill) {
    face.tag('trim', () => face.slab(hole.a0 - 0.16, hole.y0 - 0.16, hole.a1 + 0.16, hole.y0, 0, trim.sill, hex, 1.3));
  }
  if (trim.hood) face.slab(hole.a0 - 0.12, hole.y1, hole.a1 + 0.12, hole.y1 + 0.24, 0, trim.hood, hex, 1.2);
  if (trim.posts) {
    for (const [l, r] of [[hole.a0 - 0.14, hole.a0], [hole.a1, hole.a1 + 0.14]]) {
      face.slab(l, hole.y0, r, hole.y1, 0, 0.09, hex, 1.15);
    }
  }
  if (rng.next() < 0.07) face.tag('sign', () => coolingUnit(face, middle + rng.range(-0.4, 0.4), hole.y0));
}

function coolingUnit(face, at, y) {
  face.slab(at - 0.5, y, at + 0.5, y + 0.66, -0.2, 0.34, 0xa3a198, 1, UV.extra('grille'));
  face.slab(at - 0.4, y - 0.14, at - 0.32, y, 0, 0.3, LOOK.metalDark);
  face.slab(at + 0.32, y - 0.14, at + 0.4, y, 0, 0.3, LOOK.metalDark);
}

/** Blank wall, used where nobody ever gets a good look. */
export function blankBay(face, bay, look) {
  face.panel(bay.a0, bay.y0, bay.a1, bay.y1, 0, look.hex, 1, UV.wall(look.style));
}

// Width and height of each ground-floor opening, then how high it starts.
const FRONTS = {
  goods: [3.0, 2.2, 0.6], diner: [3.0, 2.2, 0.6], shutter: [2.9, 2.75, 0.15], tagged: [2.9, 2.75, 0.15],
  door: [1.35, 2.5, 0.15], glassDoor: [2.0, 2.6, 0.15], garage: [3.2, 2.9, 0.15], vents: [1.6, 0.9, 1.6],
};
const GLASS = ['goods', 'diner', 'glassDoor'];
const SHOPPING = ['goods', 'diner', 'glassDoor', 'shutter', 'tagged', 'goods', 'door'];
const SERVICE = ['vents', 'door', 'garage', 'shutter', 'blank', 'blank', 'tagged'];

export function groundBay(face, bay, look, rng, busy) {
  const kind = rng.pick(busy ? SHOPPING : SERVICE);
  const uv = UV.wall(look.style);
  if (kind === 'blank') {
    face.panel(bay.a0, 0, bay.a1, SHOP, 0, look.hex, 0.72, uv);
    face.slab(bay.a0, 0, bay.a1, 0.5, 0, 0.07, look.hex, 0.5);
    if (rng.next() < 0.6) {
      const art = UV.extra(rng.next() < 0.5 ? 'posters' : 'graffiti');
      face.panel(bay.a0 + 0.6, 0.7, bay.a0 + 3.0, 2.9, 0.03, look.hex, 1.05, art);
    }
    return;
  }
  const [w, h, base] = FRONTS[kind];
  const middle = (bay.a0 + bay.a1) / 2;
  const half = Math.min(w, bay.a1 - bay.a0 - 0.5) / 2;
  const hole = { a0: middle - half, a1: middle + half, y0: base, y1: base + h };
  wallAround(face, bay, hole, look.hex, 0.72, uv);
  face.reveal(hole.a0, hole.y0, hole.a1, hole.y1, 0.3, look.hex, 0.6);
  const front = () => face.panel(hole.a0, hole.y0, hole.a1, hole.y1, -0.3, WHITE, 0.95, UV.shop(kind));
  if (GLASS.includes(kind)) face.tag('glass', front, { broken: UV.window(look.style, 3) });
  else front();
  // Frame, step or stall riser.
  face.slab(hole.a0 - 0.12, hole.y0, hole.a0, hole.y1, 0, 0.08, look.hex, 0.5);
  face.slab(hole.a1, hole.y0, hole.a1 + 0.12, hole.y1, 0, 0.08, look.hex, 0.5);
  face.slab(hole.a0 - 0.12, hole.y1, hole.a1 + 0.12, hole.y1 + 0.14, 0, 0.12, look.hex, 0.5);
  if (base > 0.3) face.slab(hole.a0 - 0.12, base - 0.14, hole.a1 + 0.12, base, 0, 0.14, look.hex, 0.9);
  face.slab(bay.a0, 0, hole.a0 - 0.12, 0.45, 0, 0.07, look.hex, 0.5);
  face.slab(hole.a1 + 0.12, 0, bay.a1, 0.45, 0, 0.07, look.hex, 0.5);
}
