// What a football broadcast lays over the field: where the play starts, the line to gain and the routes.
import { Group } from 'three';
import { chalk, ribbon, straight } from './lines.js';

const ROUTES = [0xffd23f, 0x6fe3ff];

/** Corners rounded off by cutting each one twice. */
function smooth(path) {
  let out = path;
  for (let n = 0; n < 2; n++) {
    out = out.flatMap(([x, z], i) => {
      if (!i || i === out.length - 1) return [[x, z]];
      const [a, b] = [out[i - 1], out[i + 1]];
      return [[x + (a[0] - x) * 0.25, z + (a[1] - z) * 0.25], [x + (b[0] - x) * 0.25, z + (b[1] - z) * 0.25]];
    });
  }
  return out;
}
/** A path cut into short steps, so that it lies on ground that is not quite level. */
const steps = (path) => path.flatMap(([x, z], i) => {
  const [a, b] = path[i + 1] ?? [x, z], many = Math.max(1, Math.ceil(Math.hypot(a - x, b - z) / 1.5));
  return i === path.length - 1 ? [[x, z]] : straight(x, z, a, b, many).slice(0, -1);
});

export function gridironView({ field, frame }) {
  const root = new Group(), scrimmage = chalk(0x2f7bff, 0.85), gain = chalk(0xffd21f, 0.9);
  const paint = ROUTES.map((color) => chalk(color, 0.85));
  let marks = [], routes = [], drawnAt = '', drawn = null;

  function wipe(list) {
    for (const mesh of list) {
      root.remove(mesh);
      mesh.geometry.dispose();
    }
    return [];
  }
  const lay = (path, wide, material) => {
    const mesh = ribbon(steps(path), wide, material, frame.floor, field.lift ?? 0.05);
    root.add(mesh);
    return mesh;
  };
  const across = (z, material) => lay([[-field.half, z], [field.half, z]], 0.32, material);
  function arrow(line, material) {
    const path = smooth(line.map((p) => [p.x, p.z])), [[ax, az], [bx, bz]] = path.slice(-2);
    const far = Math.hypot(bx - ax, bz - az) || 1, [dx, dz] = [(bx - ax) / far, (bz - az) / far];
    const wing = (side) => [bx - dx * 0.9 + dz * 0.7 * side, bz - dz * 0.9 - dx * 0.7 * side];
    return [path, ...[-1, 1].map((side) => [wing(side), [bx, bz]])].map((one) => lay(one, 0.2, material));
  }

  return { root, update(game) {
    const { spot, gain: goal, play, phase, after6 } = game, before = phase === 'line' || phase === 'set';
    const key = [spot, goal, play.kick, after6, frame.yaw].join();
    if (key !== drawnAt) {
      drawnAt = key;
      marks = wipe(marks);
      if (!play.kick) marks.push(across(spot, scrimmage));
      if (!play.kick && goal > -field.goal + 0.2) marks.push(across(goal, gain));
    }
    const lines = before && !play.kick && game.showing ? game.lines : null;
    if (lines === drawn) return;
    drawn = lines;
    routes = wipe(routes);
    if (lines) routes = lines.flatMap((line, i) => arrow(line, paint[i]));
  } };
}
