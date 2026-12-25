// Small fittings used all over Gallows, drawn with as few faces as they can be.
import { ram } from '../../parts/mechanics.js';
import { box, lathe, rod, row, tube, twin } from '../../parts/pieces.js';

/** A flat strap round something of this radius. */
export const band = (color, radius, width, axis = 'z', at = [0, 0, 0], sides = 14) => {
  const [h, out] = [width / 2, radius + Math.min(0.02, width * 0.4)];
  return lathe(color, [[radius, h], [out, h * 0.6], [out, -h * 0.6], [radius, -h]], axis, at, { sides });
};

/** Coils seen from outside: rope on a drum, a road spring, a rubber gaiter. */
export const coils = (color, radius, from, to, turns, wire, axis = 'z', at = [0, 0, 0], sides = 14) => {
  const step = (to - from) / turns;
  const profile = Array.from({ length: turns }, (_, i) => [[radius - wire, from + step * i],
    [radius + wire, from + step * (i + 0.5)]]).flat();
  return lathe(color, [...profile, [radius - wire, to]].reverse(), axis, at, { sides });
};

/** A straight bar from one point to another. */
export function bar(color, from, to, radius, sides = 5) {
  const [x, y, z] = to.map((v, i) => v - from[i]);
  const long = Math.hypot(x, y, z);
  return rod(color, [radius, radius, long, 'z', sides], from.map((v, i) => v + (to[i] - v) / 2),
    { turn: [Math.atan2(-y, z), Math.asin(x / long), 0] });
}

/** `count` links hanging down -Y; every other one is turned on edge. */
export const chain = (count, x, y, z, color = 'steel') => Array.from({ length: count }, (_, i) => {
  const [wide, thin] = i % 2 ? [0.02, 0.066] : [0.066, 0.02];
  const at = [x, y - i * 0.062, z];
  return [box(color, [wide, 0.09, thin], at, { cut: 0.008 }),
    box('seam', [wide * 0.36 + 0.004, 0.05, thin * 0.36 + 0.004], at, { cut: 0 })];
}).flat();

/** A round joint across a limb, with a capped pin. */
const knuckle = (radius, width, z) => [
  rod('iron', [radius, radius, width, 'x', 16], [0, 0, z]),
  twin(lathe('steel', [[0, 0.02], [radius * 0.8, 0.02], [radius * 0.92, 0]], 'x', [width / 2, 0, z], { sides: 14 }),
    rod('chrome', [radius * 0.4, radius * 0.4, 0.05, 'x', 6], [width / 2 + 0.02, 0, z]),
    band('steel', radius, width * 0.18, 'x', [width * 0.33, 0, z], 14)),
];

/** A working limb lying along Z: box section, ribs, a joint at the far end, rams and hoses. */
export const limb = (long, wide, deep, { core = 'steel', ribs = 4 } = {}) => [
  knuckle(deep * 0.6, wide * 1.3, long / 2), rod('iron', [deep * 0.62, deep * 0.62, wide * 1.1, 'x', 14],
    [0, 0, 0.02 - long / 2]),
  box(core, [wide, deep, long * 0.78], [0, 0, 0], { cut: 0.04 }),
  row(ribs, [0, 0, (long * 0.66) / ribs], box('iron', [wide * 1.13, deep * 1.1, 0.045])),
  twin(ram(wide * 0.36, deep * 0.66, -long * 0.38, long * 0.42, Math.min(0.05, wide * 0.18))),
  tube('rubber', [[-wide * 0.55, -deep * 0.2, -long * 0.4], [-wide * 0.8, -deep * 0.1, 0],
    [-wide * 0.6, -deep * 0.05, long * 0.42]], 0.024, { sides: 5 }),
  tube('cable', [[-wide * 0.55, deep * 0.2, -long * 0.38], [-wide * 0.74, deep * 0.24, long * 0.1],
    [-wide * 0.6, 0, long * 0.44]], 0.016, { sides: 4 }),
];

const capped = (value, limits, size) => Math.min(value, (limits.find(([below]) => size < below) ?? [0, 99])[1]);
const TRIMS = {
  box: ({ size, cut }) => ((cut ?? 0) < 0.011 && Math.min(...size) < 0.031 ? { cut: 0 } : {}),
  rod: ({ size: [a, b, long, axis = 'z', sides = 12] }) => (
    { size: [a, b, long, axis, capped(sides, [[0.021, 5], [0.04, 7], [0.075, 10]], Math.max(a, b))] }),
  tube: ({ radius, sides }) => ({ sides: capped(sides, [[0.018, 4], [0.036, 5]], radius) }),
  lathe: ({ profile, sides }) => (
    { sides: capped(sides, [[0.05, 8], [0.08, 10], [0.13, 12], [0.21, 16]], Math.max(...profile.map(([r]) => r))) }),
  ring: ({ size: [r, thick, axis = 'z', sides = 18] }) => (
    { size: [r, thick, axis, capped(sides, [[0.05, 8], [0.08, 10]], r)] }),
};

/** Makes the small pieces of a part plainer, because nobody can count the sides of a bolt. */
export const thrifty = (part) => ({
  ...part, shape: part.shape.flat(4).map((piece) => ({ ...piece, ...TRIMS[piece.kind]?.(piece) })),
});
