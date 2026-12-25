// A little tank at every corner: a sprocket up top, road wheels below, and a belt of steel pads running round them.
import { box, orbit, plate, rod, row } from '../../parts/pieces.js';
import { wheels } from './wheels.js';

const PADS = 5;

function crawler(r, w) {
  const h = w / 2;
  // The belt runs round a triangle that stands on the road.
  const foot = [r * 1.2, -r];
  const top = [r * 0.42, r * 0.86];
  const outline = [[-foot[0], -r + 0.12], [-foot[0] + 0.13, -r + 0.045], [foot[0] - 0.13, -r + 0.045],
    [foot[0], -r + 0.12],
    [foot[0] - 0.02, -r + 0.25], [top[0], top[1]], [top[0] - 0.12, top[1] + 0.06], [-top[0] + 0.12, top[1] + 0.06],
    [-top[0], top[1]], [-foot[0] + 0.02, -r + 0.25]];
  const inside = outline.map(([z, y]) => [z * 0.83, (y + 0.1) * 0.8 - 0.09]);
  const roller = (z, y, size) => [
    rod('iron', [size, size, w * 0.7, 'x', 16], [0, y, z]),
      rod('kPlate', [size * 0.72, size * 0.72, w * 0.94, 'x', 14], [0, y, z]),
    rod('chrome', [size * 0.26, size * 0.26, w * 1.03, 'x', 6], [0, y, z]),
  ];
  const still = [
    plate('rubber', outline, [w * 0.9, 0.012, 'x']), plate('dark', inside, [w * 0.97, 0.004, 'x']),
    ...[-0.72, -0.24, 0.24, 0.72].map((z) => roller(z * r, -r * 0.62, r * 0.22)),
    // The arm that carries it all.
    plate('kGreen', [[-r * 0.86, -r * 0.5], [r * 0.86, -r * 0.5], [r * 0.2, r * 0.36], [-r * 0.2, r * 0.36]],
      [0.03, 0.006, 'x'], [h * 0.94, 0, 0]),
    row(3, [0, 0, r * 0.42], rod('chrome', [0.016, 0.016, 0.02, 'x', 6], [h * 0.94 + 0.022, -r * 0.4, 0])),
    box('kHazard', [0.012, 0.06, r * 0.7], [h * 0.94 + 0.02, -r * 0.22, 0]),
  ];
  const pitch = (foot[0] * 2 - 0.26) / PADS;
  const pad = [box('kPlate', [w, 0.035, pitch * 0.68], [0, 0, 0], { cut: 0.008 }),
    box('steel', [w * 0.96, 0.028, 0.03], [0, -0.026, 0], { cut: 0.006 })];
  // Pads along one straight stretch, from `a` to `b` in [z, y]; `n` of them, sliding by their own spacing.
  const run = (a, b, n) => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [dz, dy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
    const tilt = Math.atan2(-dy, dz);
    const step = long / n;
    return { p: [0, 0, 0], crawl: [0, dy, dz, step], shape: Array.from({ length: n - 1 },
      (_, i) => pad.map((piece) => ({
      ...piece, turn: [tilt, 0, 0],
      at: [0, a[1] + dy * step * (i + 0.5) + piece.at[1] * Math.cos(tilt),
        a[0] + dz * step * (i + 0.5) + piece.at[1] * -Math.sin(tilt)],
    }))) };
  };
  const wide = foot[0] + 0.012;
  return { shape: still, extras: [
    run([wide - 0.1, -r + 0.025], [-wide + 0.1, -r + 0.025], PADS + 1),
    run([-wide - 0.005, -r + 0.2], [-top[0] - 0.02, top[1] + 0.02], PADS),
      run([top[0] + 0.02, top[1] + 0.02], [wide + 0.005, -r + 0.2], PADS),
    { p: [0, r * 0.52, 0], whirl: ['x', 0.7], shape: [
      rod('steel', [r * 0.27, r * 0.27, w * 0.98, 'x', 18]),
        orbit(10, 'x', box('iron', [w * 0.5, 0.06, 0.05], [0, r * 0.29, 0])),
      rod('kRed', [r * 0.16, r * 0.16, w * 1.08, 'x', 12]), rod('chrome', [r * 0.07, r * 0.07, w * 1.16, 'x', 6]),
    ] },
  ] };
}

export default (mounts, parts) => wheels(mounts, parts, { grow: 1.06, widen: 1.1, fold: 0.8, still: true }, crawler);
