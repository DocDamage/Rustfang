// Throws fighters at every building from every side and leaves both to random input. Nobody may end up inside a wall,
// outside the city, or out of control for too long. Run: node tools/test-throws.mjs [throws] [seed]
import { HURT } from '../src/config/evade.js';
import { ACT } from '../src/core/input/actions.js';
import { createRng } from '../src/core/rng.js';
import { placeFighter } from '../src/core/sim.js';
import { noteThrow } from '../src/combat/chase.js';
import { queryArea } from '../src/physics/colliders.js';
import { createReport } from './harness.mjs';
import { createRing } from './ring.mjs';

const throws = Number(process.argv[2] ?? 160);
const rng = createRng(Number(process.argv[3] ?? 1));
const report = createReport(`${throws} throws`);
const BUTTONS = ['dash', 'jump', 'light', 'heavy', 'transform', 'boost', 'grab', 'dash'];
const TICK = 1 / 60;
const near = [];
const seen = { walls: 0, floors: 0, chases: 0, left: 0 };
const problems = [];
let longest = 0;

function buried(world, b) {
  const n = queryArea(world.colliders, b.x, b.z, b.x, b.z, near);
  return near.slice(0, n).some((s) => !s.rise && b.x > s.minX + 0.05 && b.x < s.maxX - 0.05 && b.z > s.minZ + 0.05
    && b.z < s.maxZ - 0.05 && b.y + 1.5 > s.minY && b.y + 0.6 < s.maxY);
}

/** Somewhere beside or above a building, and a speed that goes at it. */
function aim({ x0, x1, y1, z0, z1 }) {
  if (rng.next() < 0.3) {
    return { x: rng.range(x0 + 2, x1 - 2), y: y1 + 6, z: rng.range(z0 + 2, z1 - 2), vx: rng.range(-12, 12), vy: -46,
      vz: rng.range(-12, 12) };
  }
  const out = rng.next() < 0.5 ? 1 : -1;
  const y = rng.next() < 0.5 ? 0.1 : rng.range(0, y1 - 1);
  const speed = rng.range(26, 85);
  const turn = rng.range(-0.7, 0.7);
  const [on, by] = [-out * Math.cos(turn) * speed, Math.sin(turn) * speed];
  const vy = rng.range(4, 14);
  return rng.next() < 0.5
    ? { x: (out > 0 ? x1 : x0) + out * 2.4, y, z: rng.range(z0 + 1, z1 - 1), vx: on, vy, vz: by }
    : { x: rng.range(x0 + 1, x1 - 1), y, z: (out > 0 ? z1 : z0) + out * 2.4, vx: by, vy, vz: on };
}

for (let n = 0; n < throws; n++) {
  const ring = createRing({ gap: 6 });
  const { world, a, b, cmds } = ring;
  const hull = rng.pick(world.ruin.hulls.list);
  const from = aim(hull.box);
  placeFighter(world, b, from.x, from.y, from.z, 0);
  const crowded = queryArea(world.colliders, from.x - 1.5, from.z - 1.5, from.x + 1.5, from.z + 1.5, near);
  if (buried(world, b.body) || near.slice(0, crowded).some((s) => s.rise)) continue;
  placeFighter(world, a, from.x - Math.sign(from.vx) * 3, from.y + 0.2, from.z - Math.sign(from.vz) * 3, 0);
  a.body.grounded = b.body.grounded = false;
  a.armor = b.armor = 9999;
  world.events.on('wallBreak', () => { seen.walls += 1; });
  world.events.on('floorBreak', () => { seen.floors += 1; });
  world.events.on('chase', () => { seen.chases += 1; });
  world.events.on('breakOut', () => { seen.left += 1; });
  const { vx, vy, vz } = from;
  b.takeHit({ from: a, damage: 20, vx, vy, vz, heavy: true, stop: 0.1, time: world.time });
  noteThrow(a, b, world.time);
  const lost = new Map([[a, 0], [b, 0]]);
  const deep = new Map([[a, 0], [b, 0]]);
  const watch = () => {
    for (const f of [a, b]) {
      lost.set(f, f.state === 'ok' ? 0 : lost.get(f) + TICK);
      deep.set(f, buried(world, f.body) ? deep.get(f) + TICK : 0);
      longest = Math.max(longest, lost.get(f));
      if (Math.abs(deep.get(f) - 0.4) < TICK / 2) problems.push(`throw ${n}: inside a wall of ${hull.group.name}`);
    }
  };
  ring.wait(rng.range(0.12, 0.45), watch);
  for (let i = 0; i < 9; i++) {
    for (const cmd of cmds) {
      Object.assign(cmd, { moveX: rng.range(-1, 1), moveY: rng.range(-1, 1), aimYaw: rng.range(-3, 3),
        throttle: rng.next(), steer: rng.range(-1, 1) });
      const button = ACT[rng.pick(BUTTONS)];
      Object.assign(cmd, { held: button, pressed: button });
    }
    ring.wait(0.4, watch);
    for (const cmd of cmds) Object.assign(cmd, { released: cmd.held, held: 0 });
  }
  for (const f of [a, b]) {
    const { x, y, z } = f.body;
    if (!(Math.max(Math.abs(x), Math.abs(z)) < 122 && y > -1)) problems.push(`throw ${n}: left the city`);
  }
}
report.check('nobody stuck in a wall or out of the city', problems.length === 0, problems.slice(0, 5).join(', '));
report.check('nobody out of control for more than 1.5 seconds', longest <= HURT.most + 2.5 * TICK,
  `${longest.toFixed(2)}s at most`);
report.check('walls, floors and chases all happened', Object.values(seen).every((count) => count > throws / 12),
  JSON.stringify(seen));
report.finish();
