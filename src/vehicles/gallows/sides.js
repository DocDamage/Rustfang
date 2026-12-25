// Gallows is not the same on both sides, so matching truck parts often get different jobs on the robot.
const NOWHERE = [0, 0, 0];

/** The right-hand version of a shape. */
const opposite = (shape) => shape.flat(3).map((piece) => ({ ...piece, flip: !piece.flip }));

const across = ({ p: [x, y, z], r: [a, b, c] = NOWHERE }) => ({ p: [-x, y, z], r: [a, -b, -c] });

/** One shape on both flanks of the truck. `left` and `right` say where each copy goes on the robot. */
export const sides = ({ name, shape, car, left, right, ...habits }) => [
  { ...habits, name: `${name}L`, shape, car, ...left },
  { ...habits, name: `${name}R`, shape: opposite(shape), car: across(car), ...right },
];

/** Block letters with their dots joined into strokes, so a word costs fewer pieces. */
export function strokes(dots) {
  const joined = [];
  for (const dot of [...dots].sort((a, b) => a.at[0] - b.at[0] || b.at[1] - a.at[1])) {
    const last = joined.at(-1);
    const [w, h, d] = dot.size;
    const meets = last && Math.abs(last.at[0] - dot.at[0]) < 1e-4
      && Math.abs(last.at[1] - last.size[1] / 2 - dot.at[1] - h / 2) < 1e-3;
    if (meets) {
      last.at = [dot.at[0], last.at[1] - h / 2, dot.at[2]];
      last.size = [w, last.size[1] + h, d];
    } else joined.push({ ...dot });
  }
  return joined;
}

/** Pieces that face +Z turned to face +X, for lettering on a flank. */
export const outward = (...pieces) => pieces.flat(3).map((piece) => (
  { ...piece, at: [piece.at[2], piece.at[1], -piece.at[0]], turn: [0, Math.PI / 2, 0] }));
