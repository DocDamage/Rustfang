// Stunt pieces, stunt scores and the arena editor's rules. Run: node tools/test-arena.mjs
import { createEdit, START } from '../src/arena/edit.js';
import { fromText, tidyLayout, toText } from '../src/arena/layouts.js';
import { KINDS, PIECES } from '../src/arena/pieces.js';
import { PLAZA } from '../src/arena/plaza.js';
import { arenaPlan } from '../src/core/places.js';
import { createReport, createRun } from './harness.mjs';

const report = createReport('arena');

const yard = (...pieces) => arenaPlan({ name: 'test', spawn: [0, 0, 0], pieces });

/** Sends a car at the pieces, 40 metres from the middle, and returns the run with its highest point. */
function drive(pieces, { speed = 45, seconds = 5, x = 0, z = -40, yaw = 0, throttle = 1 } = {}) {
  const run = createRun({ place: yard(...pieces), x, z, yaw });
  run.f.body.vx = Math.sin(yaw) * speed;
  run.f.body.vz = Math.cos(yaw) * speed;
  run.high = 0;
  run.lowest = 0;
  run.pedals(throttle, 0).wait(seconds, () => {
    run.high = Math.max(run.high, run.f.body.y);
    run.lowest = Math.min(run.lowest, run.f.body.y);
  });
  return run;
}

const stunts = (run) => run.seen.filter((e) => e.name === 'stunt').map((e) => e.data.name);

{
  const run = drive([{ k: 'loop', x: 5.75, y: 0, z: 0, r: 0, w: 10, h: 26 }], { seconds: 3.8 });
  report.check('a fast car goes all the way round a loop', run.high > 25 && stunts(run).includes('LOOP THE LOOP'),
    `${run.high.toFixed(0)} m up, ${stunts(run)}`);
  report.check('and carries on out of the far side', run.f.body.z > 25 && Math.abs(run.f.yaw) < 0.4,
    `z ${run.f.body.z.toFixed(0)}`);
  const slow = drive([{ k: 'loop', x: 5.75, y: 0, z: 0, r: 0, w: 10, h: 26 }], { speed: 15,
    seconds: 3, throttle: 0, z: -14 });
  report.check('a slow car does not', !stunts(slow).includes('LOOP THE LOOP'), `${slow.high.toFixed(0)} m up`);
}
{
  const run = drive([{ k: 'quarter', x: 0, y: 0, z: 40, r: 0, w: 40, l: 4, h: 10 }], { seconds: 7, throttle: 0.6 });
  report.check('a quarter-pipe throws the car straight up', run.high > 16, `${run.high.toFixed(0)} m up`);
  report.check('and it lands back in the pipe, not on the deck', run.f.body.z < 36 && run.f.body.y < 1,
    `z ${run.f.body.z.toFixed(0)}, y ${run.f.body.y.toFixed(1)}`);
}
{
  const run = drive([{ k: 'kicker', x: 0, y: 0, z: 0, r: 0, w: 12, l: 16, h: 6 }], { seconds: 3 });
  report.check('a kicker makes a big jump', run.high > 9 && run.count('land') > 0, `${run.high.toFixed(0)} m up`);
}
{
  const run = drive([{ k: 'tunnel', x: 0, y: 0, z: 0, r: 0, l: 120, h: 16 }], { seconds: 2.4, z: -55, speed: 50 });
  report.check('a tunnel can be driven', run.lowest > -0.3 && run.f.body.z > 20, `z ${run.f.body.z.toFixed(0)}`);
  const round = createRun({ place: yard({ k: 'tunnel', x: 0, y: 0, z: 0, r: 0, l: 120, h: 16 }), x: 0, z: -58 });
  round.f.body.vz = 40;
  round.f.body.vx = 30;
  round.f.yaw = Math.atan2(30, 40);
  round.f.body.yaw = round.f.yaw;
  let over = 0;
  round.pedals(1, 0).stick(0, 0).wait(2.4, () => { over = Math.max(over, round.f.body.y); });
  report.check('cornering in a tunnel climbs its wall', over > 6, `${over.toFixed(0)} m up`);
}
{
  const run = drive([{ k: 'strip', x: 0, y: 0, z: -20, r: 0, w: 8, l: 12 }], { speed: 20, seconds: 0.8 });
  report.check('a boost strip fires the car forward', run.count('strip') === 1 && run.speed() > 48,
    `${run.speed().toFixed(0)} m/s`);
}
{
  const run = createRun({ place: yard({ k: 'pad', x: 0, y: 0, z: 0, r: 0, w: 6, h: 20 }), x: 0, z: -5 });
  let high = 0;
  run.tap('transform', 0.6).stick(0, 1).wait(2, () => { high = Math.max(high, run.f.body.y); });
  report.check('a launch pad throws a robot to its set height', Math.abs(high - 20) < 4, `${high.toFixed(1)} m`);
}
{
  const run = drive([{ k: 'hoop', x: 0, y: 0, z: -10, r: 0, w: 12, h: 4 }], { seconds: 1.2 });
  report.check('a hoop pays out once', run.count('hoop') === 1, `${run.count('hoop')}`);
}
{
  const bad = tidyLayout({ name: '<b>x</b>', spawn: [9e9, 'a'], pieces: [{ k: 'nope' }, { k: 'block', x: 9999, w: -4 },
    null, { k: 'constructor' }] });
  report.check('damaged layouts are made safe', bad.pieces.length === 1 && bad.pieces[0].w === 2
    && Math.abs(bad.pieces[0].x) <= 140 && bad.spawn[1] === 0 && !bad.name.includes('<'), JSON.stringify(bad));
  report.check('text that is not an arena is refused', fromText('hello') === null && fromText('{"a":1}') === null);
  const copy = fromText(toText(tidyLayout(PLAZA)));
  report.check('an arena survives being shared as text', JSON.stringify(copy) === JSON.stringify(tidyLayout(PLAZA)));
}
{
  const edit = createEdit({ name: 'test', spawn: [0, 0, 0], pieces: [] });
  for (const k of KINDS) {
    edit.mark();
    edit.add(k, 5, 0, 5, 30);
  }
  report.check('every kind of piece can be added and built', arenaPlan(edit.layout).parts.length === KINDS.length);
  edit.nudge('r', 15, 1);
  edit.nudge('r', 15, 1.2);
  const turned = edit.piece.r;
  edit.undo();
  report.check('quick repeats undo in one step', turned === 60 && edit.layout.pieces.at(-1).r === 30, `${turned}`);
  while (edit.canUndo) edit.undo();
  report.check('undo goes back to the beginning', edit.layout.pieces.length === 0);
  while (edit.canRedo) edit.redo();
  report.check('redo brings it all back', edit.layout.pieces.length === KINDS.length
    && edit.layout.pieces.at(-1).r === 60);
  edit.picked = START;
  edit.mark();
  edit.set({ x: 20 });
  report.check('the start flag moves too', arenaPlan(edit.layout).spawn.x === 20);
}
{
  // Drives a car through the middle of every piece at several sizes and angles.
  let bad = '';
  for (const k of KINDS) {
    for (const pick of [0, 1, 2]) {
      const sizes = Object.fromEntries(Object.entries(PIECES[k].sizes).map(([key, size]) => [key, size[pick]]));
      for (const [r, x] of [[0, 0], [37, 3], [90, -4], [211, 1]]) {
        const run = drive([{ k, x, y: 0, z: 10, r, ...sizes }], { seconds: 3, speed: 38 });
        const b = run.f.body;
        const fine = Number.isFinite(b.x + b.y + b.z + b.vx + b.vy + b.vz) && run.lowest > -0.6;
        if (!fine) bad ||= `${k} size ${pick} turned ${r}: low ${run.lowest.toFixed(1)}`;
      }
    }
  }
  report.check('nothing drops a car through the floor', !bad, bad);
}
report.finish();
