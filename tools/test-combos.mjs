// Every Hellblock combo, at three button-mashing speeds. Run: node tools/test-combos.mjs
import { COMBAT } from '../src/config/combat.js';
import { createReport, createRun, lonelyDummy } from './harness.mjs';

const report = createReport('combos');
const KEYS = { L: 'light', H: 'heavy', D: 'dash', F: 'transform', J: 'jump' };

/** Robot standing in the open lane, dummy a few metres ahead. */
function arena(gap = 6) {
  const run = createRun({ x: 0, z: -34 });
  const d = lonelyDummy(run, 0, -34 + gap);
  run.tap('transform', 0.5);
  return { run, d };
}

function play(run, string, rhythm) {
  for (const key of string) run.tap(KEYS[key], Math.max(1 / 60, rhythm - 0.05), 0.05);
}

const STRINGS = [
  ['LLLL', ['jab', 'cross', 'hook', 'rushEnder']],
  ['LLH', ['jab', 'cross', 'uppercut']],
  ['LHH', ['jab', 'guardBreak', 'groundSlam']],
  ['LHLH', ['jab', 'guardBreak', 'bodyHook', 'oldOneTwo']],
  ['HDH', ['straight', 'bellRinger']],
  ['DLH', ['lunge', 'sweep']],
];

for (const [string, expected] of STRINGS) {
  for (const rhythm of [0.11, 0.18, 0.28]) {
    const { run } = arena();
    play(run, string, rhythm);
    run.wait(0.9);
    const got = run.swings();
    const ok = got.join() === expected.join() && run.hits().length === expected.length;
    report.check(`${string} every ${rhythm}s`, ok, `${got.join(' ')} | hits ${run.hits().length}`);
  }
}

{
  const { run } = arena();
  run.down('heavy').wait(0.9).up('heavy').wait(0.8);
  report.check('hold H: charged blow', run.swings().at(-1) === 'haymaker' && run.hits().length === 1,
    `damage ${run.f.combo.best.toFixed(1)}`);
}
{
  const { run, d } = arena();
  play(run, 'LLH', 0.16);
  run.wait(0.05).tap('jump', 0.1).wait(0.12);
  for (const key of 'LLH') run.tap(KEYS[key], 0.1);
  let lowest = 0;
  run.wait(0.8, () => { lowest = Math.min(lowest, d.body.vy); });
  const got = run.swings().slice(3).join();
  report.check('LLH, jump, AIR LLH spike', got === 'airJab,airCross,spike' && run.count('groundSlam') === 1,
    `${got} | hits ${run.hits().length} | fall ${lowest.toFixed(0)}`);
}
for (const rhythm of [0.12, 0.2]) {
  const { run, d } = arena();
  play(run, 'LLF', rhythm);
  run.wait(0.4);
  report.check(`LL FLIP burst, every ${rhythm}s`, run.f.form === 'car' && run.hits().length === 3
    && run.f.body.z > d.home.z, `hits ${run.hits().length}, ${run.f.combo.name}`);
}
for (const pause of [0.1, 0.3, 0.6]) {
  const { run } = arena();
  play(run, 'LLH', 0.16);
  run.wait(pause).tap('transform', 0.8);
  const last = run.hits().at(-1);
  report.check(`LLH FLIP ram, ${pause}s later`, run.hits().length === 4 && run.f.form === 'car',
    `hits ${run.hits().length}, height ${last.data.y.toFixed(1)}`);
}
for (const pause of [0.05, 0.2, 0.45]) {
  const run = createRun({ x: 0, z: -72 });
  lonelyDummy(run, 0, -40);
  run.pedals(1, 0);
  let left = 200;
  while (run.count('hit') === 0 && left-- > 0) run.wait(1 / 60);
  run.wait(pause).pedals(0, 0).tap('transform', 0.15).tap('heavy', 0.8);
  report.check(`car ram, FLIP, H after ${pause}s`, run.count('scoop') === 1 && run.swings().includes('hoodSmash')
    && run.hits().length === 2, `${run.swings().join(' ')} | damage ${run.f.combo.best.toFixed(1)}`);
}
{
  const run = createRun({ x: -2, z: -72 });
  lonelyDummy(run, -4, -41);
  run.pedals(1, 0).wait(1.0).pedals(1, 1).stick(0.8, 0).wait(0.22).tap('transform', 0.6);
  report.check('drift, FLIP: spinning kick', run.swings().includes('spinKick') && run.hits().length === 1,
    `${run.swings().join(' ')} | hits ${run.hits().length}`);
}
{
  const run = createRun({ x: 0, z: -72 });
  lonelyDummy(run, 0, -38);
  run.pedals(1, 0).wait(0.7).tap('jump', 0.3).tap('transform', 0.08).tap('heavy', 1.2);
  report.check('car jump, FLIP, H: falling slam', run.swings().includes('fallingSlam') && run.count('slam') === 1
    && run.f.combo.name === 'Car Drop Slam' && run.hits().length === 1, `hits ${run.hits().length}`);
}
{
  const run = createRun({ x: -20, z: 0, yaw: Math.PI });
  run.tap('transform', 0.4).stick(0, 1).wait(1.1).stick(0, 0).wait(0.1);
  const climbing = run.f.climb.active;
  run.tap('light', 0.2).tap('heavy', 0.3);
  const target = run.hits().at(-1)?.data.target;
  run.wait(0.8);
  report.check('on a wall, L then H: tear down', climbing && run.swings().join() === 'wallJab,tearDown'
    && target?.home.wall && target.body.y < 1 && run.count('groundSlam') >= 1,
  `height ${run.f.body.y.toFixed(1)}, target fell to ${target?.body.y.toFixed(1)}`);
}
{
  const { run } = arena();
  for (let i = 0; i < 4; i++) play(run, 'LLH', 0.16);
  report.check('one combo never passes the cap', run.f.combo.best <= COMBAT.comboCap + 0.001,
    run.f.combo.best.toFixed(1));
}
{
  const { run } = arena(8);
  run.tap('light', 0.02).tap('light', 0.02).tap('transform', 0.02).tap('transform', 0.02);
  run.tap('light', 0.3);
  report.check('flips are never blocked mid-combo', run.count('flip') === 3 && run.f.form === 'robot');
}
report.finish();
