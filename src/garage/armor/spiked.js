// Do not lean on the car.
import { box, plate, rod } from '../../parts/pieces.js';
import { plates } from './plates.js';

function thorns(w, h, i) {
  const [nx, ny] = [Math.max(2, Math.round(w / 0.2)), Math.max(1, Math.round(h / 0.2))];
  const out = [];
  for (let a = 0; a < nx; a++) {
    for (let b = 0; b < ny; b++) {
      const x = ((a + 0.5 + (b % 2 ? 0.2 : -0.2) * (ny > 1)) / nx - 0.5) * w * 0.94;
      const y = ((b + 0.5) / ny - 0.5) * h * 0.94;
      const long = 0.13 + ((a * 7 + b * 5 + i * 3) % 4) * 0.018;
      out.push(rod('kSaw', [0.002, 0.03, long, 'z', 7], [x, y, 0.02 + long / 2]),
        rod('iron', [0.036, 0.042, 0.018, 'z', 8], [x, y, 0.024]));
    }
  }
  return out;
}

function shell(w, h, i) {
  const [x, y] = [w / 2, h / 2];
  const c = Math.min(w, h) * 0.24;
  return [
    plate('dark', [[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c],
      [-x, -y + c]],
      [0.035, 0.008, 'z']),
    box('kPlate', [w * 0.9, 0.035, 0.02], [0, y * 0.62, 0.018]),
      box('kPlate', [w * 0.9, 0.035, 0.02], [0, -y * 0.62, 0.018]),
    thorns(w, h, i),
  ];
}

export default (mounts) => plates(mounts, shell);
