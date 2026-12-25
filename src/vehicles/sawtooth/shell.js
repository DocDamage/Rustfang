// Curved bodywork built from thin strips, and helpers for parts that are not centred on the machine.
import { arc, loft, plate, rod, twin } from '../../parts/pieces.js';

/** Moves an outline point `by` metres toward the middle of the hull. */
function inward([x, y], [cx, cy], by) {
  const k = 1 - by / Math.hypot(x - cx, y - cy);
  return [cx + (x - cx) * k, cy + (y - cy) * k];
}

/** A thin curved wall, so it can be open on one side. `sections` lists [z, outside line, middle]. */
export const shell = (color, sections, thick, at = [0, 0, 0], extra = {}) => (
  Array.from({ length: sections[0][1].length - 1 }, (_, k) => loft(color, sections.map(([z, line, middle]) => (
    [z, [line[k], line[k + 1], inward(line[k + 1], middle, thick), inward(line[k], middle, thick)]])), at, extra)));

/** Part of a flat hoop, as an outline for a plate lying across X. */
export const band = (inner, outer, from, to, steps = 10) => [
  ...arc(0, 0, outer, from, to, steps), ...arc(0, 0, inner, to, from, steps)];

/** A mudguard round a wheel at the part's origin: 0 degrees is the front, 90 the top. */
export const mudguard = (radius, width, from, to, { skirt = 0.07, steps = 10, color = 'body' } = {}) => [
  plate(color, band(radius, radius + 0.028, from, to, steps), [width, 0.01, 'x']),
  plate(color, band(radius + 0.02, radius + 0.046, from + 1, to - 1, steps), [width * 0.56, 0.014, 'x']),
  twin(plate('shade', band(radius - skirt, radius + 0.014, from + 1, to - 1, steps), [0.022, 0.005, 'x'],
    [width / 2 - 0.008, 0, 0])),
];

/** A band clamped round a bar. Looks like a ring but costs a third as many triangles, since nothing shows inside. */
export const collar = (color, [radius, thick, axis, sides], at, extra) => (
  rod(color, [radius + thick, radius + thick, thick * 2, axis, sides], at, extra));

/** The same pieces seen in a mirror. */
export const flipped = (shape) => shape.flat(3).map((piece) => ({ ...piece, flip: !piece.flip }));

const mirrored = ({ p: [x, y, z], r: [a, b, c] = [0, 0, 0] }) => ({ p: [-x, y, z], r: [a, -b, -c] });

/** A left and right part whose pictures differ from side to side. `swap` names the right-hand pictures. */
export const handed = (part, swap) => [
  { ...part, name: `${part.name}L`, bone: `${part.bone}L` },
  { ...part, name: `${part.name}R`, bone: `${part.bone}R`, car: mirrored(part.car), bot: mirrored(part.bot),
    shape: flipped(part.shape).map((piece) => (
      { ...piece, ...(piece.decal in swap && { decal: swap[piece.decal] }) })) },
];

function rotated([x, y, z], [a, b, c]) {
  const [x1, y1] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
  const [x2, z2] = [x1 * Math.cos(b) + z * Math.sin(b), z * Math.cos(b) - x1 * Math.sin(b)];
  return [x2, y1 * Math.cos(a) - z2 * Math.sin(a), y1 * Math.sin(a) + z2 * Math.cos(a)];
}

const sum = (a, b) => a.map((v, i) => v + b[i]);

/**
 * Moves a part's origin by `by` while the part itself stays put, so it can steer or swing about that point.
 * Only for parts that sit square on the vehicle, and not for pieces placed with orbit.
 */
export const hungFrom = (by, part) => ({
  ...part,
  shape: part.shape.flat(3).map((piece) => ({ ...piece, at: sum(piece.at, by.map((v) => -v)) })),
  car: { p: sum(part.car.p, by) },
  bot: { ...part.bot, p: sum(part.bot.p, rotated(by, part.bot.r ?? [0, 0, 0])) },
});
