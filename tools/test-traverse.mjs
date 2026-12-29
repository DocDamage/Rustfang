// Handling, climbing and the stage-one traversal line. Run: node tools/test-traverse.mjs
import { shapeBody } from '../src/core/fighter.js';
import { addBlock } from '../src/physics/colliders.js';
import { createReport, createRun } from './harness.mjs';

const report = createReport('traversal');
const near = (v, goal, slack) => Math.abs(v - goal) <= slack;

function start(options) {
  const run = createRun(options);
  run.world.dummies.length = 0;
  run.world.targets.length = 0;
  return run;
}

/** Counts seconds until `done` is true, up to a limit. */
function until(run, done, limit = 6) {
  let t = 0;
  while (!done() && t < limit) {
    run.wait(1 / 60);
    t += 1 / 60;
  }
  return t;
}

{
  const run = start({ x: -90, z: -80 }).pedals(1, 0);
  // The target is for a dry road. Matches begin with a film of water, which costs grip and has its own test.
  run.world.air.water = 0;
  const up = until(run, () => run.speed() > run.f.def.topSpeed - 0.2);
  report.check('top speed in about 1.5 s', near(up, 1.5, 0.12), `${up.toFixed(2)} s`);
  const down = until(run.pedals(0, 1), () => run.speed() < 1);
  report.check('brakes at least as hard', down < 1.5, `${down.toFixed(2)} s to stop`);
  run.wait(1);
  report.check('reverse is fast enough to fight in', run.speed() > 20, `${run.speed().toFixed(0)} m/s`);
}
{
  // A broken wall leaves a ledge low enough to hop, right under the storey that juts out over it.
  const run = start({ x: 0, z: 0 });
  const [wide, y0] = [8, 6.8];
  for (const z of [18, 34]) {
    addBlock(run.world.colliders, { x: 0, z, y0: z === 18 ? 10 : y0, y1: z === 18 ? 30 : 7.4, hx: wide, hz: 8 });
  }
  Object.assign(run.f, { form: 'robot' });
  run.f.flip.p = 1;
  shapeBody(run.f);
  Object.assign(run.f.body, { x: 0, y: 5.4, z: 24.9, vx: 0, vy: 9, vz: 12, grounded: false });
  run.stick(0, 1);
  const down = until(run, () => run.f.body.grounded, 3);
  report.check('nobody is left hanging under an overhang', down < 2.5, `${down.toFixed(2)} s`);
}
for (const [label, brake, goal] of [['normal', 0, 1], ['handbrake', 1, 0.5]]) {
  const run = start({ x: -92, z: -30 });
  run.f.body.vz = 24;
  const from = run.f.yaw;
  run.pedals(0.55, brake).stick(-1, 0);
  const t = until(run, () => Math.abs(run.f.yaw - from) >= Math.PI);
  report.check(`180-degree ${label} turn in about ${goal} s`, near(t, goal, 0.16), `${t.toFixed(2)} s`);
}

// The plan's line: boost at a building, flip on impact, run up it, leap to the next roof, flip, drive away.
for (const offset of [-0.15, -0.05, 0, 0.08, 0.16, 0.24]) {
  const run = start({ x: 7, z: -60 }).pedals(1, 0).down('boost');
  const wall = 100 - 2.25;
  until(run, () => run.f.body.z + run.f.body.vz * Math.max(0, -offset) >= wall - 0.4);
  if (offset > 0) run.wait(offset);
  run.up('boost').pedals(0, 0).down('transform').wait(1 / 60).up('transform').stick(0, 1);
  const stuck = until(run, () => run.f.climb.active, 0.5) < 0.5;
  const rise = until(run, () => !run.f.climb.active, 4);
  run.stick(0, 0);
  until(run, () => run.f.body.grounded, 2);
  const roof = run.f.body.y;
  // Leap back over the street to flats C, 24 m up.
  run.cmd.aimYaw = Math.atan2(21 - run.f.body.x, 66 - run.f.body.z);
  run.stick(0, 1).down('jump').wait(0.3).up('jump').wait(0.35);
  const before = run.speed();
  run.tap('transform', 0.05).stick(0, 0).pedals(1, 0);
  until(run, () => run.f.body.grounded, 3);
  const landed = run.f.body.y;
  run.wait(0.1);
  const ok = stuck && roof === 28 && landed === 24 && run.speed() > before * 0.95 && run.f.form === 'car';
  report.check(`the full line, flipping ${offset} s from impact`, ok,
    `up in ${rise.toFixed(1)} s, leap ${before.toFixed(0)} m/s, driving ${run.speed().toFixed(0)} m/s`);
}

{
  // Every face of every building can be climbed from the street to the roof.
  const bad = [];
  let count = 0;
  const probe = start({});
  for (const group of probe.world.place.city.groups) {
    for (const b of group.boxes) {
      if (b.kind !== 'building') continue;
      for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = nx ? (nx > 0 ? b.x1 : b.x0) + nx * 3 : (b.x0 + b.x1) / 2;
        const z = nz ? (nz > 0 ? b.z1 : b.z0) + nz * 3 : (b.z0 + b.z1) / 2;
        if (Math.abs(x) > 98 || Math.abs(z) > 98) continue;
        const run = start({ x, z, yaw: Math.atan2(-nx, -nz) });
        if (run.f.body.y > 0.2) continue; // starts on a neighbouring roof
        run.tap('transform', 0.1).stick(0, 1);
        const t = until(run, () => run.f.body.grounded && run.f.body.y >= b.y1 - 0.1, 9);
        count += 1;
        if (t >= 9) bad.push(`${group.name} ${nx},${nz} stopped at ${run.f.body.y.toFixed(1)} of ${b.y1}`);
      }
    }
  }
  report.check(`all ${count} street-level faces climb to the roof`, bad.length === 0, bad.join('; '));
}
{
  const run = start({ x: -20, z: -4, yaw: Math.PI }).tap('transform', 0.1).stick(0, 1).wait(1.2).stick(1, 0);
  const sides = new Set();
  let fell = false;
  run.wait(9, () => {
    sides.add(`${run.f.climb.nx},${run.f.climb.nz}`);
    fell ||= !run.f.climb.active;
  });
  report.check('climbing sideways goes all the way round a tower', sides.size === 4 && !fell, [...sides].join(' | '));
}
{
  const run = start({ x: 32, z: -20, yaw: -Math.PI / 2 }).tap('transform', 0.1).stick(0, 1).wait(0.6).stick(0, 0);
  const walls = [];
  for (let i = 0; i < 5; i++) {
    walls.push(run.f.climb.active ? run.f.climb.nx : 0);
    run.tap('jump', 0.02);
    until(run, () => run.f.climb.active, 1);
  }
  report.check('leaps bounce between alley walls', walls.join() === '1,-1,1,-1,1', walls.join(' '));
}
{
  const run = start({ x: 0, z: 20, yaw: Math.PI / 2 }).tap('transform', 0.1);
  Object.assign(run.f.body, { x: 0, y: 47, vx: 24, vy: -20, grounded: false });
  run.stick(0, 0);
  let slide = 0;
  until(run, () => run.f.climb.active, 1);
  run.wait(0.8, () => { slide = Math.min(slide, run.f.climb.up); });
  const held = run.f.climb.active && Math.abs(run.f.climb.up) < 0.1;
  report.check('a near miss slams, slides, then digs in', held && slide < -5,
    `slid at ${(-slide).toFixed(0)} m/s`);
}
{
  const run = start({ x: -20, z: -4, yaw: Math.PI }).tap('transform', 0.1).stick(0, 1).wait(1.5).stick(0, 0);
  run.tap('transform', 0.1);
  report.check('robot to car off a wall kicks away at speed', run.f.form === 'car' && run.f.body.vz > 20,
    `${run.f.body.vz.toFixed(0)} m/s away from the wall`);
  run.wait(0.2).tap('transform', 0.05).stick(0, 1);
  until(run, () => run.f.climb.active, 3);
  report.check('and can flip straight onto the next wall', run.f.climb.active || run.f.body.grounded);
}
{
  const run = start({ x: 61, z: 90, yaw: Math.PI }).pedals(1, 0).wait(1.9);
  report.check('the garage ramp drives up to a roof', run.f.body.y > 9,
    `height ${run.f.body.y.toFixed(1)} at z ${run.f.body.z.toFixed(0)}`);
}
{
  const run = start({ x: 90, z: -40 }).pedals(1, 0);
  let top = 0;
  run.wait(3, () => { top = Math.max(top, run.f.body.y); });
  report.check('street ramps throw the car into the air', top > 5.5, `${top.toFixed(1)} m high`);
}
{
  const run = start({ x: 0, z: -72 }).tap('transform', 0.4);
  const before = run.f.turbo.value;
  run.tap('dash', 0.1);
  const afterDash = run.f.turbo.value;
  run.wait(0.75);
  const waiting = run.f.turbo.value;
  run.wait(1.2);
  report.check('turbo: dash costs 25, refill waits a second', before - afterDash === 25 && waiting === afterDash
    && run.f.turbo.value > waiting + 6, `${before} > ${afterDash} > ${run.f.turbo.value.toFixed(0)}`);
}
{
  const run = start({ x: 0, z: -72 }).pedals(1, 0).wait(0.8);
  const before = run.speed();
  for (let i = 0; i < 12; i++) run.tap('transform', 1 / 30, 1 / 60);
  report.check('rapid flipping never locks up', run.count('flip') === 12 && run.speed() > before * 0.6,
    `${run.speed().toFixed(0)} m/s after 12 flips`);
}
report.finish();
