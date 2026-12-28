// The gridiron and the plays drawn up for it. The side with the ball always attacks toward -Z; the field turns round
// under them when it changes hands, so each side has a goal of its own.
const { max, min, abs, hypot } = Math;

/** `field` has the size of a yard, and in metres from midfield: half (sideline), goal, end, post, bar and wide. */
export function createGrid(field) {
  const { yard } = field;
  return { ...field,
    toGoal: (z) => (z + field.goal) / yard,
    out: (p, spare = 0) => abs(p.x) > field.half - spare || abs(p.z) > field.end - spare,
    /** The nearest a play may start to a sideline or a goal line. */
    legal: (z) => max(-field.goal + yard, min(field.goal - 5 * yard, z)),
    lane: (x) => max(-field.half * 0.38, min(field.half * 0.38, x)),
    contain(b) {
      b.x = max(-field.half - 3.5, min(field.half + 3.5, b.x));
      b.z = max(-field.end - 1.2, min(field.end + 1.2, b.z));
    } };
}
/** Where the ball is, the way it is said out loud. */
export function spotName(grid, z) {
  const left = Math.round(grid.toGoal(z));
  return left === 50 ? 'MIDFIELD' : left < 50 ? `OPP ${max(1, left)}` : `OWN ${100 - left}`;
}

// Routes are corners in yards from where a man lines up: out toward his own sideline (in is negative) and downfield.
// Man 1 snaps the ball and goes out on the short side, man 2 is split wide or stands behind the quarterback.
export const PLAYS = [
  { name: 'Slants', routes: [[[0, 3], [7, 9], [14, 14]], [[0, 3], [-9, 10], [-18, 15]]] },
  { name: 'Curls', routes: [[[0, 9], [0, 7.4]], [[0, 12], [-0.6, 10]]], sits: true },
  { name: 'Verticals', routes: [[[1, 10], [4, 34]], [[0, 8], [1, 36]]] },
  { name: 'Post corner', routes: [[[0, 9], [12, 22]], [[0, 12], [-11, 28]]] },
  { name: 'Flat and out', routes: [[[1, 1], [11, 3]], [[0, 9], [8, 9.4]]] },
  { name: 'Mesh', routes: [[[0, 4], [15, 5.5]], [[0, 3], [-24, 5.5]]] },
  { name: 'Inside run', run: true, routes: [[[0, 6]], [[-1, 3], [-1, 12]]] },
  { name: 'Sweep', run: true, routes: [[[0, 6]], [[9, -1], [14, 8]]] },
];
export const KICK = { name: 'Field goal', kick: true, routes: [[], []] };

/** Places for a play: [offence, defence] by slot, and the corners of each route on the field. */
export function drawUp(grid, play, x, z) {
  const { yard } = grid, side = x > 0.5 ? -1 : 1, wide = min(11.5, grid.half * 0.5);
  const back = play.run ? { x: x + side * 1.5, z: z + 5.6 } : { x: x + side * wide, z: z + 0.7 };
  const offence = [{ x, z: z + 4.6 }, { x, z: z + 0.55 }, back];
  const defence = [{ x: x + side * 1.2, z: z - 7 * yard }, { x: x - side * 1.6, z: z - 5 * yard },
    { x: play.run ? x + side * 4 : back.x - side * 0.6, z: z - 5.5 * yard }];
  const routes = play.routes.map((route, i) => {
    const from = offence[i + 1], out = i ? side : -side;
    return route.map(([a, b]) => ({ x: max(-grid.half + 1.4, min(grid.half - 1.4, from.x + a * yard * out)),
      z: max(-grid.end + 1.4, (play.run && i ? z : from.z) - b * yard) }));
  });
  return { offence, defence, routes: [[], ...routes], side };
}

/** Where a man running his route will be in `time` seconds, at `pace`. */
export function ahead(man, time, pace, sits) {
  let { x, z } = man.body, left = time * pace;
  const corners = man.route ?? [], from = man.leg ?? 0;
  for (let i = from; i < corners.length; i++) {
    const far = hypot(corners[i].x - x, corners[i].z - z);
    if (far >= left) return { x: x + ((corners[i].x - x) / far) * left, z: z + ((corners[i].z - z) / far) * left };
    left -= far;
    ({ x, z } = corners[i]);
  }
  const [a, b] = corners.length > 1 ? corners.slice(-2) : [];
  if (sits || !b) return { x, z };
  const far = hypot(b.x - a.x, b.z - a.z) || 1;
  return { x: x + ((b.x - a.x) / far) * left, z: z + ((b.z - a.z) / far) * left };
}
