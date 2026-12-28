// Poses that several football moves pass through. See ../pose.js for how to read them.
export const BALL = { prop: 'football' };
export const hold = { g: [-0.6, -0.16, 0.42], a: [-0.8, 0.5, -0.3], w: 1 };
export const cock = { w: 0, R: [1.75, 0.36, -0.22, 72, -30], L: [1.35, -0.05, 0.62, 40], c: [-2, -50], p: [0, -34] };
export const fling = { R: [0.85, 0.52, 0.72, 24, 30], L: [1.3, -0.4, 0, 60], c: [16, 18], p: [8, 10] };
export const through = { R: [-0.7, -0.45, 0.6, 30, 50], c: [22, 26] };
export const step = { LF: [0.13, 0, 0.38, 0, 0], RF: [0.18, 0, -0.2, 34, 30], h: [0, -0.12, 0.08] };
export const tuck = { w: 0, R: [1.12, -0.52, 0.3, 26, 34] };
export const stretch = (x, y, z) => ({ g: [x, y, z], a: [-1, 0, 0.1], w: 1 });
export const sprint = { LF: [0.12, 0.2, 0.32, 10], RF: [0.12, 0, -0.34, 46], p: [14], c: [14], h: [0, -0.1, 0], go: 8 };
export const flat = { tip: 86, rise: -0.86, h: [0, 0, 0], p: [0] };
export const back = { tip: -84, rise: -0.84, h: [0, 0, 0], p: [0] };
export const drive = { h: [0, -0.34, 0.06], p: [32], c: [16], R: [0.8, -0.05, 0.86, 30, -50],
  L: [0.8, -0.05, 0.86, 30, -50], n: [-10], f: [0.7, 1] };
