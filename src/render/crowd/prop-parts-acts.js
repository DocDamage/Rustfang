// What the instruments of the acts are made of: necks, strings, drums and microphones.
import { box, plate, ring, rod, twin } from '../../parts/pieces.js';
import { ball } from './prop-models-night.js';

export const metal = (hex) => ({ hex, shine: 0.8, wear: 0 });
export const paint = (hex) => ({ hex, shine: 0.25, wear: 0 });

/** A microphone: grip, collar and a round head. */
export const mic = (grip, band, head, r = 0.034) => [rod(grip, [0.02, 0.014, 0.16, 'y', 9]), rod(band, [0.023, 0.023,
  0.022,
  'y', 9], [0, 0.088, 0]), rod(band, [0.017, 0.017, 0.014, 'y', 8], [0, -0.06, 0]), ball(head, r, [0, 0.13, 0], 10),
ring(band, [r, 0.005, 'y', 12], [0, 0.13, 0])];
/** The kind singers had in the fifties, `y` up its handle. */
export const vintage = (shell, grille, y = 0.15) => [box(shell, [0.074, 0.11, 0.056], [0, y, 0], { cut: 0.022 }),
  ...[-2, -1, 0, 1, 2].map((i) => box(i % 2 ? grille : shell, [0.079, 0.009, 0.062], [0, y + i * 0.018, 0])),
  box(shell, [0.012, 0.114, 0.064], [0, y, 0])];
export const grip = (color, band) => [rod(color, [0.018, 0.015, 0.14, 'y', 9]), rod(band, [0.021, 0.018, 0.02, 'y', 9],
  [0, 0.078, 0]), rod(band, [0.018, 0.018, 0.012, 'y', 9], [0, -0.066, 0])];
export const micStand = (pole, foot, shell, grille) => [rod(foot, [0.05, 0.17, 0.035, 'y', 14], [0, 0.018, 0]),
  rod(pole, [0.013, 0.016, 1.38, 'y', 8], [0, 0.72, 0]), rod(foot, [0.02, 0.02, 0.05, 'y', 8], [0, 0.86, 0]),
  ...vintage(shell, grille, 1.47)];
export const strings = (low, high, z, w = 0.026, count = 3) => Array.from({ length: count }, (_, i) =>
  box('chrome', [0.003, high - low, 0.003], [(i / (count - 1) - 0.5) * w, (low + high) / 2, z]));
export const pegs = (color, y, x, n = 3) => twin(Array.from({ length: n }, (_, i) => rod(color, [0.009, 0.009, 0.03,
  'x', 6],
  [x, y + i * 0.045, 0.012])));
export const frets = (from, to, n, z, w = 0.044) => Array.from({ length: n }, (_, i) => box('bone', [w, 0.005, 0.003],
  [0, from + ((to - from) * i) / n, z]));
export const drum = (shell, r, high, [x, y, z], top = 'ivory') => [rod(shell, [r, r, high, 'y', 16], [x, y, z]),
  rod(top, [r * 0.95, r * 0.95, high + 0.012, 'y', 16], [x, y, z]), ring('chrome', [r, 0.009, 'y', 16], [x,
    y + high / 2,
    z]), ring('chrome', [r, 0.009, 'y', 16], [x, y - high / 2, z])];
export const cymbal = (r, x, y, z) => [rod('gold', [0.03, r, 0.02, 'y', 18], [x, y, z], { turn: [0.18, 0, 0] }),
  rod('gun', [0.011, 0.013, y, 'y', 6], [x, y / 2, z]), rod('gun', [0.02, 0.15, 0.1, 'y', 6], [x, 0.05, z])];
export const turntable = (x, y) => [box('coal', [0.46, 0.07, 0.4], [x, y, 0], { cut: 0.012 }), box('gold', [0.47,
  0.012, 0.41],
  [x, y + 0.03, 0]), rod('black', [0.165, 0.165, 0.02, 'y', 22], [x, y + 0.048, 0]), rod('gold', [0.055, 0.055, 0.026,
  'y', 14], [x, y + 0.048, 0]), box('gold', [0.014, 0.014, 0.2], [x + 0.18, y + 0.066, 0.02], { turn: [0, 0.3, 0] })];
export const pads = (x, y, z, n, step, color) => Array.from({ length: n * n }, (_, i) => box(color, [step * 0.8, 0.014,
  step * 0.8], [x + ((i % n) - (n - 1) / 2) * step, y, z + (Math.floor(i / n) - (n - 1) / 2) * step]));
export const rigLegs = (high) => [...twin(rod('coal', [0.016, 0.016, high + 0.1, 'y', 7], [0, high / 2, 0], { turn: [0,
  0,
  0.5] })), rod('coal', [0.014, 0.014, 0.4, 'x', 6], [0, high, 0])];
/** The same outline with its corners planed off, twice. */
export const planed = (points, times = 2) => (times ? planed(points.flatMap(([x, y], i) => {
  const [u, v] = points[(i + 1) % points.length];
  return [[x * 0.75 + u * 0.25, y * 0.75 + v * 0.25], [x * 0.25 + u * 0.75, y * 0.25 + v * 0.75]];
}), times - 1) : points);
export const wider = (points, k) => points.map(([x, y]) => [x * k, y * k]);

/** Everything above the body of a guitar: a neck from 0.14 up to `long`, and whatever `head` is at the end of it. */
export const fretted = (long, { wood = 'walnut', dots = 'bone', n = 9, wide = 0.05, head = [], low = -0.1,
  stringCount = 3 } = {}) => [
  box(wood, [wide, long - 0.14, 0.026], [0, (long + 0.14) / 2, 0.018]), ...frets(0.2, long, n, 0.032, wide * 0.9),
  ...[0.3, 0.44, 0.58].map((y) => box(dots, [wide * 0.5, 0.028, 0.004], [0, y, 0.032])),
  ...head, ...strings(low, long + 0.04, 0.044, 0.026, stringCount)];

/**
 * A set of drums, where OWN in stage/drums.js expects them. `badge` goes on the front of the bass drum, with its
 * middle at 0, and with `twice` there are two of those.
 */
export const drumKit = (shell, hoop, skin, badge, { snare = shell, twice = false, metal: brass = 'gold' } = {}) => {
  const [r, y] = twice ? [0.27, 0.29] : [0.32, 0.34];
  const kick = (x) => [rod(shell, [r, r, 0.34, 'z', 22], [x, y, 0.12]), rod(skin, [r * 0.93, r * 0.93, 0.36, 'z', 22],
    [x, y, 0.12]), ring(hoop, [r, 0.016, 'z', 22], [x, y, 0.3]),
  ...badge.flat(3).map((piece) => ({ ...piece, at: [piece.at[0] + x, piece.at[1] + y, piece.at[2] + 0.305] }))];
  return [...(twice ? [...kick(0.29), ...kick(-0.29)] : kick(0)),
    ...drum(shell, 0.15, 0.17, [0.18, 0.86, 0.1]), ...drum(shell, 0.15, 0.17, [-0.18, 0.86, 0.1]),
    ...drum(snare, 0.16, 0.11, [0.44, 0.8, -0.12]), ...drum(shell, 0.19, 0.3, [-0.5, 0.68, -0.08]),
    rod(hoop, [0.016, 0.016, 0.3, 'y', 6], [0, 0.76, 0.1]), rod(hoop, [0.014, 0.014, 0.3, 'x', 6], [0, 0.86, 0.1]),
    rod('gun', [0.015, 0.015, 0.75, 'y', 6], [0.44, 0.38, -0.12]), ...twin(rod('gun', [0.012, 0.012, 0.5, 'y', 6],
      [0.5, 0.27, -0.2])), ...cymbal(0.22, 0.66, 1.22, 0.1), ...cymbal(0.25, -0.62, 1.32, 0.12),
    ...cymbal(0.15, 0.78, 0.95, -0.22), rod(brass, [0.15, 0.03, 0.02, 'y', 16], [0.78, 0.92, -0.22])];
};
/** A drumstick with something wound round the thick end. */
export const stick = (wrap) => [rod('honey', [0.007, 0.011, 0.4, 'y', 7], [0, 0.16, 0]), ball('honey', 0.012,
  [0, 0.365, 0], 6), ...[0, 1, 2].map((i) => rod(wrap, [0.0125, 0.0125, 0.03, 'y', 7], [0, 0.0 + i * 0.045, 0]))];

/** Outlines: a bolt of lightning, and a star with five points. */
export const BOLT = [[-0.05, -0.02], [0.04, 0.24], [0.02, 0.05], [0.09, 0.05], [-0.03, -0.24], [0, -0.02]];
export const five = (r, k = 0.42) => Array.from({ length: 10 }, (_, i) => {
  const [a, far] = [Math.PI * (0.5 + i / 5), i % 2 ? r * k : r];
  return [Math.cos(a) * far, Math.sin(a) * far];
});
