// Random input for a long time: no bad numbers, clipping or stuck states. Run: node tools/soak.mjs [minutes] [arena]
import { PLAZA } from '../src/arena/plaza.js';
import { arenaPlan } from '../src/core/places.js';
import { createRng } from '../src/core/rng.js';
import { acrossOf, alongOf, queryArea, surfaceY } from '../src/physics/colliders.js';
import { createReport, createRun } from './harness.mjs';

const minutes = Number(process.argv[2] ?? 20);
const place = process.argv[3] === 'arena' ? arenaPlan(PLAZA) : undefined;
const BUTTONS = ['transform', 'jump', 'dash', 'light', 'heavy', 'boost', 'handbrake', 'aim', 'turnAround'];
// Curved pieces are filled with stepped blocks, so their edges are a little less exact.
const slack = place ? 0.7 : 0.5;
const report = createReport(`soak of ${minutes} minutes`);
const found = [];

/** How far a body's centre is inside solid geometry. */
function buried(run) {
  const b = run.f.body;
  const n = queryArea(run.world.colliders, b.x, b.z, b.x, b.z, found);
  let depth = 0;
  for (let i = 0; i < n; i++) {
    const s = found[i];
    if (b.y + 0.05 < s.minY || b.y > s.maxY) continue;
    const sides = Math.min(s.hx - Math.abs(acrossOf(s, b.x, b.z)), s.hz - Math.abs(alongOf(s, b.x, b.z)));
    // Riding round a loop, a car cuts the corner of each step it is filled with.
    const step = s.under?.kind === 'loop' ? Math.min(s.hx, s.hz) - slack : 0;
    depth = Math.max(depth, Math.min(sides, surfaceY(s, b.x, b.z) - b.y) - Math.max(0, step));
  }
  return depth;
}

function describe(run) {
  const { f } = run;
  const b = f.body;
  const spot = [b.x, b.y, b.z].map((v) => v.toFixed(2)).join(' ');
  const speed = [b.vx, b.vy, b.vz].map((v) => v.toFixed(0)).join(' ');
  return `${f.form} at ${spot}, speed ${speed}, ${f.climb.active ? 'climbing' : f.attack.move?.id ?? 'free'}`;
}

/** From anywhere, simple inputs must get the player moving again. */
function canEscape(run) {
  const b = run.f.body;
  const from = { x: b.x, y: b.y, z: b.z };
  let far = 0;
  run.cmd.held = 0;
  const watch = () => { far = Math.max(far, Math.hypot(b.x - from.x, b.y - from.y, b.z - from.z)); };
  run.pedals(0, 0).stick(0, 0).wait(0.5, watch);
  if (run.f.swing.kind) run.tap('jump', 0.3); // hanging from a bar is not being stuck
  if (run.f.form === 'car') run.tap('transform', 0.3);
  for (const [x, y] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) run.stick(x, y).wait(0.35, watch);
  run.stick(0, 0);
  return far > 2;
}

let nan = 0;
let deep = 0;
let worst = 0;
let stuck = 0;
let checks = 0;
let flips = 0;
let climbs = 0;
let fastest = 0;
const places = new Set();
const seeds = Math.max(1, Math.round(minutes));
for (let seed = 1; seed <= seeds; seed++) {
  const rng = createRng(seed * 7919);
  const run = createRun({ seed, place });
  let before = '';
  for (let second = 0; second < 60; second += 0.25) {
    if (rng.next() < 0.5) run.stick(rng.range(-1, 1), rng.range(-0.4, 1));
    if (rng.next() < 0.3) run.pedals(rng.next() < 0.8 ? 1 : 0, rng.next() < 0.2 ? 1 : 0);
    const button = rng.pick(BUTTONS);
    if (rng.next() < 0.7) run.down(button);
    if (rng.next() < 0.6) run.up(rng.pick(BUTTONS), button);
    if (rng.next() < 0.3) run.cmd.aimYaw = rng.range(-Math.PI, Math.PI);
    run.wait(0.25, () => {
      const b = run.f.body;
      if (!Number.isFinite(b.x + b.y + b.z + b.vx + b.vy + b.vz)) nan += 1;
      const depth = buried(run);
      worst = Math.max(worst, depth);
      if (depth > slack) {
        deep += 1;
        if (deep < 4) console.log(`    inside: seed ${seed}, before [${before}] now [${describe(run)}]`);
      }
      before = describe(run);
      fastest = Math.max(fastest, run.speed());
      if (run.f.climb.active) climbs += 1;
    });
    places.add(`${Math.round(run.f.body.x / 20)},${Math.round(run.f.body.z / 20)}`);
    if (second % 5 === 0 && second > 0) {
      checks += 1;
      if (!canEscape(run)) {
        stuck += 1;
        const { x, y, z } = run.f.body;
        const spot = [x, y, z].map((v) => v.toFixed(1)).join(' ');
        console.log(`    stuck: seed ${seed} at ${second}s, ${spot}, ${run.f.form}`);
      }
    }
  }
  flips += run.count('flip');
}
report.check('no invalid numbers', nan === 0, `${nan}`);
report.check('never inside geometry', deep === 0, `worst overlap ${worst.toFixed(2)} m`);
report.check('never stuck', stuck === 0, `${stuck} of ${checks} escape checks failed`);
report.check('covered the block', places.size > 60,
  `${places.size} areas, ${flips} flips, ${(climbs / 60).toFixed(0)} s on walls`);
report.finish();
