// Reads what tools/sculpted/people.py writes: one sculpted pedestrian.
import { POINTS, facings } from './people-layout.js';

const text = new TextDecoder();

/** Eight numbers for every point: its place, where down its strip it is painted, facing, bones and gloss, two pulls. */
export function unfold(buffer) {
  const n = POINTS;
  const steps = new Int16Array(buffer, 0, n * 4);
  const bytes = new Uint8Array(buffer, n * 8);
  const places = new Float32Array(n * 3);
  const rows = new Float32Array(n * 8);
  const sum = new Int16Array(3);
  let down = 0;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      sum[k] += steps[k * n + i];
      places[i * 3 + k] = sum[k] / 16000;
    }
    down = (down + steps[n * 3 + i]) & 65535;
    rows[i * 8 + 3] = down / 65535;
  }
  const normals = facings(places);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = [normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]];
    const size = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
    let [a, b] = [x / size, y / size];
    if (z < 0) [a, b] = [(1 - Math.abs(b)) * (a >= 0 ? 1 : -1), (1 - Math.abs(a)) * (b >= 0 ? 1 : -1)];
    rows.set([places[i * 3], places[i * 3 + 1], places[i * 3 + 2]], i * 8);
    rows[i * 8 + 4] = Math.round(a * 127 + 127) * 256 + Math.round(b * 127) + 127;
    rows[i * 8 + 5] = bytes[i] * 256 + bytes[n + i] * 16 + bytes[n * 2 + i] + 4096 * Math.round(bytes[n * 5 + i] / 17);
    rows[i * 8 + 6] = bytes[n * 3 + i] / 255;
    rows[i * 8 + 7] = bytes[n * 4 + i] / 255;
  }
  return rows;
}

export function splitPerson(buffer) {
  if (text.decode(new Uint8Array(buffer, 0, 4)) !== 'RFC1') throw new Error('Not a sculpted pedestrian');
  const size = new DataView(buffer).getUint32(4, true);
  const info = JSON.parse(text.decode(new Uint8Array(buffer, 8, size)));
  if (info.points !== POINTS) throw new Error('Sculpted pedestrian of another shape');
  let at = 8 + size;
  const [body, colour, relief] = info.sizes.map((length) => {
    at += length;
    return new Uint8Array(buffer, at - length, length);
  });
  if (at !== buffer.byteLength) throw new Error('Unexpected bytes in a sculpted pedestrian');
  return { info, body, colour, relief };
}
