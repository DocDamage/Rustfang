// Parkour, signature gear, dodges and parries. Run: node tools/test-moves.mjs
import { createDummy } from '../src/combat/dummy.js';
import { addBox } from '../src/physics/colliders.js';
import { createReport, createRun } from './harness.mjs';

const report = createReport('moves');

function start(options, seconds = 0.5) {
  const run = createRun({ x: 0, z: -40, ...options });
  run.world.dummies.length = 0;
  run.world.targets.length = 0;
  if (!options.car) run.tap('transform', seconds);
  return run;
}

const flat = (run) => Math.hypot(run.f.body.vx, run.f.body.vz);

/** Jumps, then presses jump again and keeps it down. */
const fly = (run) => run.tap('jump', 0.35).down('jump');

{
  const run = start({}).stick(0, 1).wait(0.4).tap('jump', 0.45);
  const before = run.f.body.vy;
  run.tap('jump', 0.02);
  report.check('jump again in the air: front flip', run.count('airFlip') === 1 && run.f.body.vy > before + 8
    && run.f.trick.name === 'frontflip', `${before.toFixed(0)} to ${run.f.body.vy.toFixed(0)} m/s`);
  run.wait(2);
  report.check('and it lands back on its feet', run.f.body.grounded);
}
{
  const run = fly(start({}));
  run.wait(2);
  const high = run.f.body.y;
  const fuel = run.f.turbo.value;
  run.up('jump').wait(3);
  report.check('Hellblock flies on rockets', high > 24 && fuel < 60 && run.f.body.grounded,
    `${high.toFixed(0)} m up in 2 s`);
}
{
  const run = start({ id: 'pallbearer', z: -80 });
  Object.assign(run.f.body, { x: 0, y: 60, vz: 12, grounded: false });
  run.stick(0, 1).wait(0.2).down('jump').wait(3.5);
  const gone = run.f.body.z + 80;
  const drop = 60 - run.f.body.y;
  report.check('Pallbearer glides on wings', run.f.gear.on && gone / Math.max(1, drop) > 2.4,
    `${gone.toFixed(0)} m on, ${drop.toFixed(0)} m down`);
}
{
  const run = start({ id: 'gallows' }).stick(0, 1).wait(0.3);
  fly(run).wait(0.25);
  const { hooked } = run.f.gear;
  let fastest = 0;
  run.wait(0.9, () => { fastest = Math.max(fastest, flat(run)); });
  run.up('jump').wait(0.05);
  report.check('Gallows hooks a wall, swings and flings off', hooked && fastest > 20 && run.count('gear') === 1,
    `${fastest.toFixed(0)} m/s, ${run.f.body.y.toFixed(0)} m up`);
}
{
  const run = start({ id: 'sawtooth', z: -40 }).stick(0, 1);
  fly(run).wait(2.4);
  const ground = flat(run);
  report.check('Sawtooth skates faster than anyone runs', run.f.gear.on && run.f.body.grounded && ground > 34,
    `${ground.toFixed(0)} m/s`);
  const wall = start({ id: 'sawtooth', x: 0, z: -20, yaw: Math.PI / 2 });
  fly(wall).wait(0.2).stick(0, 1).wait(0.9);
  const { up, active } = wall.f.climb;
  report.check('and straight up walls', active && wall.f.gear.on && up > 24, `${up.toFixed(0)} m/s`);
}
{
  const run = start({ id: 'guttermaw', x: 4, z: 60, yaw: Math.PI / 2 });
  Object.assign(run.f.body, { x: 37, y: 9, z: 45, grounded: false });
  run.wait(0.2).stick(0, 1).down('jump').wait(1.6);
  report.check('Guttermaw rides its blast up onto a roof', run.f.gear.on && run.f.body.x > 44 && run.f.body.y > 11.5,
    `${run.f.body.y.toFixed(1)} m over a 10 m roof`);
}
{
  const run = start({ id: 'greasetrap' }).stick(0, 1);
  fly(run).wait(4);
  const bounces = run.count('bounce');
  run.up('jump').wait(0.6);
  report.check('Grease Trap bounces, then slams', bounces >= 2 && run.count('slam') === 1 && run.f.body.grounded,
    `${bounces} bounces`);
}
{
  const run = start({});
  addBox(run.world.colliders, -8, 2, -24, 8, 4, -20);
  run.stick(0, 1).wait(0.3).down('dash').wait(1);
  report.check('hold dash: slide under a low beam', run.count('slide') === 1 && run.f.body.z > -20,
    `z ${run.f.body.z.toFixed(0)}`);
  run.up('dash').wait(0.4);
  report.check('and stand up again', !run.f.slide.on && run.f.body.height > 4);
}
{
  const run = start({ x: 5, z: -30 });
  run.cmd.aimYaw = 0.5;
  run.stick(0, 1).tap('jump', 0.02).wait(0.45);
  const running = run.f.climb.run > 0;
  run.wait(0.8);
  const gone = run.f.body.z + 30;
  report.check('meeting a wall at a slant runs along it', running && gone > 18 && run.count('wallRun') === 1,
    `${gone.toFixed(0)} m along`);
}
{
  const run = start({ z: -84 }).stick(0, 1).wait(0.05).tap('jump', 0.25).tap('jump', 0.02);
  run.wait(0.5);
  const caught = run.f.swing.kind === 'bar';
  let round = 0;
  run.wait(1.4, () => { round = Math.max(round, run.f.swing.angle); });
  run.tap('jump', 0.05);
  report.check('a bar is caught, swung round and let go', caught && round > 3.2 && run.count('letGo') === 1,
    `${(round / 6.283).toFixed(1)} turns, leaves at ${flat(run).toFixed(0)} m/s`);
}
{
  const run = start({ z: -52, x: 0 }).stick(0, 1).tap('jump', 0.05);
  run.wait(0.5);
  const caught = run.f.swing.kind === 'rope';
  run.wait(1);
  const { x, z } = run.f.body;
  const still = run.f.swing.kind === 'rope' && Math.hypot(x, z + 47) < 6;
  run.tap('jump', 0.02);
  report.check('a rope swings and lets go', caught && still && run.count('letGo') === 1);
}
for (const [name, x, y, trick] of [['forward', 0, 1, 'roll'], ['back', 0, -1, 'handspring'],
  ['left', -1, 0, 'cartwheel'], ['right', 1, 0, 'cartwheel']]) {
  const run = start({ z: -30 });
  const before = { ...run.f.body };
  run.stick(x, y).tap('shield', 0.05);
  const did = run.f.trick.name;
  run.stick(0, 0).wait(0.35);
  const gone = Math.hypot(run.f.body.x - before.x, run.f.body.z - before.z);
  report.check(`dodge ${name}: ${trick}`, did === trick && gone > 6, `${gone.toFixed(1)} m`);
}
{
  const run = start({ x: 0, z: -72, car: true }).pedals(1, 0).wait(0.6).stick(1, 0).tap('shield', 0.1);
  const rolling = run.f.trick.name === 'barrel';
  run.stick(0, 0).wait(0.7);
  report.check('a car dodges with a barrel roll', rolling && run.f.body.grounded && run.f.body.x < -4,
    `${(-run.f.body.x).toFixed(1)} m to the right`);
}
{
  const run = start({ x: -20, z: -4, yaw: Math.PI }).stick(0, 1).wait(1).stick(1, 0);
  const { x } = run.f.body;
  run.tap('shield', 0.1).wait(0.12);
  report.check('a dodge along a wall stays on it', run.f.climb.active && Math.abs(run.f.body.x - x) > 4);
}

/** A sparring dummy in front of the robot, ready to swing. */
function spar(kind = 'swing', gap = 4) {
  const run = start({ z: -36 });
  const d = createDummy(run.world, 0, { x: 0, z: -36 + gap, yaw: Math.PI, spar: kind });
  run.world.dummies.push(d);
  run.world.targets.push(d);
  return { run, d };
}

function untilBlow(run, d, early) {
  for (let i = 0; i < 400 && d.spar.wind < 1 - early / 0.62; i++) run.wait(1 / 60);
}
{
  const { run } = spar();
  run.wait(2.2);
  report.check('standing still gets hit', run.count('hurt') === 1);
}
{
  const { run, d } = spar();
  untilBlow(run, d, 0.05);
  run.tap('shield', 0.3);
  const parried = run.count('parry') === 1 && run.count('hurt') === 0;
  report.check('a parry sends the attacker flying', parried && run.world.slow.left > 0 && d.state === 'air',
    `thrown at ${Math.hypot(d.body.vx, d.body.vz).toFixed(0)} m/s`);
}
{
  const { run, d } = spar();
  untilBlow(run, d, 0.18);
  run.tap('shield', 0.3);
  const reeling = d.state === 'reel';
  run.tap('light', 0.4);
  const hit = run.hits()[0]?.data;
  report.check('a loose parry opens it for a counter', reeling && hit?.open && hit.damage > 11,
    `counter for ${hit?.damage}`);
}
{
  const { run, d } = spar();
  untilBlow(run, d, 0.05);
  run.stick(1, 0).tap('shield', 0.35).stick(0, 0);
  report.check('dodging a blow slows time', run.count('nearMiss') === 1 && run.count('hurt') === 0);
}
{
  const { run } = spar('pitch', 30);
  for (let i = 0; i < 400 && !run.world.tyres.some((t) => t.life > 0
    && Math.hypot(t.x - run.f.body.x, t.z - run.f.body.z) < 7); i++) run.wait(1 / 60);
  run.tap('shield', 0.9);
  report.check('a parried tyre goes back to its thrower', run.count('parry') === 1 && run.count('returned') === 1);
}
{
  const run = start({ z: -76 }).stick(0, 1);
  for (const key of ['jump', 'jump', 'dash', 'shield', 'jump', 'jump', 'dash', 'transform', 'jump', 'transform',
    'jump', 'shield', 'jump', 'jump']) run.tap(key, 0.22);
  const { chain, value, rank } = run.f.style;
  report.check('mixing moves builds style', chain >= 6 && rank >= 1, `chain ${chain}, ${value.toFixed(0)} points`);
}
report.finish();
