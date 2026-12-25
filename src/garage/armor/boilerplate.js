// Cut from the side of a ship, more or less to size.
import { box, plate, rod, twin } from '../../parts/pieces.js';
import { plates } from './plates.js';

/** Rivets round the edge, evenly spaced. */
function rivets(w, h) {
  const out = [];
  const [nx, ny] = [Math.max(2, Math.round(w / 0.13)), Math.max(2, Math.round(h / 0.13))];
  const add = (x, y) => out.push(rod('steel', [0.012, 0.018, 0.018, 'z', 8], [x, y, 0.034]));
  for (let i = 0; i < nx; i++) for (const y of [-1, 1]) add((i / (nx - 1) - 0.5) * (w - 0.09), y * (h / 2 - 0.035));
  for (let i = 1; i < ny - 1; i++) for (const x of [-1, 1]) add(x * (w / 2 - 0.035), (i / (ny - 1) - 0.5) * (h - 0.08));
  return out;
}

function slab(w, h, i) {
  const [x, y] = [w / 2, h / 2];
  const c = Math.min(w, h) * 0.16;
  const cut = i % 2 ? [[-x, -y], [x, -y], [x, y - c], [x - c, y], [-x, y]]
    : [[-x + c, -y], [x, -y], [x, y], [-x, y], [-x, -y + c]];
  return [
    plate('kPlate', cut, [0.05, 0.01, 'z']), rivets(w, h),
    // A second piece where the first one was not enough, with its weld.
    box('kRust', [w * 0.42, h * 0.4, 0.03], [w * (i % 2 ? 0.14 : -0.12), -h * 0.12, 0.034],
      { turn: [0, 0, 0.06 - (i % 3) * 0.05] }),
    box('steel', [w * 0.44, 0.014, 0.014], [w * (i % 2 ? 0.14 : -0.12), h * 0.085, 0.045],
      { turn: [0, 0, 0.06 - (i % 3) * 0.05] }),
    box('seam', [w * 0.3, 0.012, 0.006], [w * (i % 2 ? -0.2 : 0.2), h * 0.24, 0.026], { cut: 0 }),
    // Standoffs, down to what it is protecting.
    twin(rod('iron', [0.02, 0.02, 0.07, 'z', 8], [w * 0.34, h * 0.3, -0.045]), rod('iron', [0.02, 0.02, 0.07, 'z', 8],
      [w * 0.34, -h * 0.3, -0.045])),
  ];
}

export default (mounts) => plates(mounts, slab);
