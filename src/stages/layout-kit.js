// Authored battle geography. All lengths are metres; every solid piece uses native arena physics.
export const piece = (k, x, z, w, l, h, style, r = 0, y = 0) => ({
  k, x, z, w, l, h, style, r, y,
});
export const block = (x, z, w, l, h, style, r = 0, y = 0) =>
  piece('block', x, z, w, l, h, style, r, y);
export const ramp = (x, z, w, l, h, r = 0, y = 0) =>
  piece('wedge', x, z, w, l, h, 'deck', r, y);
export const strip = (x, z, w = 8, l = 16, r = 0) => piece('strip', x, z, w, l, 0, '', r);
export const pad = (x, z, h = 18, r = 0) => piece('pad', x, z, 6, 0, h, '', r);
export const prop = (kind, x, z, yaw = 0) => ({ kind, x, z, y: 0, yaw });
export const radial = (radius, count, offset = 0) => Array.from({ length: count }, (_, i) => {
  const a = offset + i * Math.PI * 2 / count;
  return [Math.sin(a) * radius, Math.cos(a) * radius, a + Math.PI];
});
export const points = (radius, count, offset = 0) => radial(radius, count, offset).map(([x, z]) => [x, z]);
export function ringBlocks(radius, count, width, depth, height, style, offset = 0) {
  return radial(radius, count, offset).map(([x, z, a]) => block(x, z, width, depth, height, style, a * 180 / Math.PI));
}
