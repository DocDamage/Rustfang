// How one person is holding themselves. Angles are in radians. Arms and legs swing forward about their joints, and
// `out` lifts both arms to the side. The plain figures have no elbows, knees or waist, and leave the rest out.
const ANGLES = { armL: 0, armR: 0, legL: 0, legR: 0, out: 0, apart: 0, lean: 0, nod: 0, elbowL: 0, elbowR: 0, kneeL: 0,
  travel: 0, beat: 0, moving: 0, // metres rolled, step phase and motion envelope
  kneeR: 0, twist: 0, sway: 0, look: 0, tilt: 0,
  turn: 0, // the whole body, away from where they are going
  drop: 0, shift: 0, rise: 0, // metres: hips down, hips forward, and feet off the ground
  ahead: 0, aside: 0, pitch: 0, roll: 0, // all of them, away from where they stand, and turned about their middle
};
export const [L, R, BODY, HEAD] = [0, 1, 2, 3];

/**
 * A hand that is `on` goes to a place in front of the body instead, and with `plant` both feet do, `feet` metres from
 * where they stand. `tools` are the things in hand, of which the first `count` are out. After a move that `swaps`, two
 * people have changed places.
 */
export const createPose = () => ({ ...ANGLES, plant: false, swaps: false, mode: '', count: 0, tools: [],
  hands: [L, R].map(() => ({ on: false, x: 0, y: 0, z: 0, out: 0 })),
  feet: [L, R].map(() => ({ x: 0, y: 0, z: 0 })) });

export function clearPose(p, mode = '') {
  p.ankleL = p.ankleR = undefined;
  if (p.fab117) p.fab117 = null;
  Object.assign(p, ANGLES);
  Object.assign(p, { plant: false, swaps: false, mode, count: 0 });
  for (const i of [L, R]) {
    p.hands[i].on = false;
    p.feet[i].x = p.feet[i].y = p.feet[i].z = 0;
  }
  return p;
}

/** Everything but the tools. */
export function copyPose(from, to) {
  to.ankleL = from.ankleL;
  to.ankleR = from.ankleR;
  if (from.fab117 || to.fab117) to.fab117 = from.fab117;
  for (const key of Object.keys(ANGLES)) to[key] = from[key];
  Object.assign(to, { plant: from.plant, swaps: from.swaps, mode: from.mode, count: 0 });
  for (const i of [L, R]) {
    Object.assign(to.hands[i], from.hands[i]);
    Object.assign(to.feet[i], from.feet[i]);
  }
}

/** Brings `p` nearer to `other` as `k` goes to 1. Tools and what they stand on stay as they are. */
export function mixPose(p, other, k) {
  for (const key of Object.keys(ANGLES)) p[key] += (other[key] - p[key]) * k;
  for (const i of [L, R]) {
    for (const [to, from] of [[p.hands[i], other.hands[i]], [p.feet[i], other.feet[i]]]) {
      for (const axis of ['x', 'y', 'z']) to[axis] += (from[axis] - to[axis]) * k;
    }
  }
}

/** Left, up and forward of their feet, in metres for somebody 1.77 tall. `out` keeps the elbow up and out. */
export function hand(p, side, x, y, z, out = 0, poleZ) {
  Object.assign(p.hands[side], { on: true, x, y, z, out, poleZ });
}

export function step(p, side, x, y, z) {
  p.plant = true;
  Object.assign(p.feet[side], { x, y, z });
}

function take(p, name, by) {
  const tool = p.tools[p.count] ??= {};
  p.count += 1;
  return Object.assign(tool, { name, by, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, aimed: false, size: 1, about: 0,
    left: 0, right: 0, pick: null, pickBy: R, haul: null, wrenchGrip: 0 });
}

/**
 * Something in hand `by`, with BODY standing in front of them, or with HEAD worn, `x`, `y`, `z` from the neck. Turned
 * by `rx`, `ry`, `rz` from upright.
 */
export function tool(p, name, by, rx = 0, ry = 0, rz = 0, x = 0, y = 0, z = 0) {
  return Object.assign(take(p, name, by), { rx, ry, rz, x, y, z });
}

/** The same, lying along the line from one place to another, and turned `ry` about it. */
export function along(p, name, x, y, z, tx, ty, tz, ry = 0) {
  return Object.assign(take(p, name, BODY), { x, y, z, tx, ty, tz, ry, aimed: true });
}

/** A long handle from (`x`, `y`, `z`) toward (`tx`, `ty`, `tz`), held `left` and `right` metres along it. */
export function pole(p, name, x, y, z, tx, ty, tz, left, right, ry = 0) {
  const [dx, dy, dz] = [tx - x, ty - y, tz - z];
  const long = Math.hypot(dx, dy, dz);
  for (const [side, k] of [[L, left / long], [R, right / long]]) {
    if (k > 0) hand(p, side, x + dx * k, y + dy * k, z + dz * k);
  }
  return Object.assign(along(p, name, x, y, z, tx, ty, tz, ry), { left, right });
}
