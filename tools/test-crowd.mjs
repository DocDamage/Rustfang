// The people in the streets: they walk, run, get caught, and leave by whichever way their driver prefers.
import { MEAT } from '../src/config/crowd.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { middleOf } from '../src/city/grid.js';
import { mapKeys } from '../src/core/input/map-keys.js';
import { mapPad } from '../src/core/input/map-pad.js';
import { ACT, createCommand } from '../src/core/input/actions.js';
import { defaultPadBindings } from '../src/core/input/bindings.js';
import { cityPlan } from '../src/core/places.js';
import { createDummy } from '../src/combat/dummy.js';
import { placeFighter } from '../src/core/sim.js';
import { createReport, createRun } from './harness.mjs';

const { check, finish } = createReport('crowd');
const ids = Object.keys(FIGHTERS);
const street = { x: -52, z: -136 }; // the road between two blocks, heading north

function begin(id = 'hellblock', seed = 7) {
  const run = createRun({ place: cityPlan(), id, seed, ...street, yaw: 0 });
  const { world } = run;
  world.dummies.length = 0;
  world.targets.length = 0;
  const events = [];
  for (const name of ['scooped', 'runOver', 'meatShot', 'splat', 'panic', 'whirlStart', 'meatBounce']) {
    world.events.on(name, (data) => events.push({ name, ...data }));
  }
  return { ...run, run, events, count: (name) => events.filter((e) => e.name === name).length };
}

/** Somebody standing in the road, `ahead` metres in front. */
function stand(world, f, ahead, side = 0, n = 0) {
  const p = world.crowd.people[n];
  Object.assign(p, { state: 'walk', x: f.body.x + side, y: f.body.y, z: f.body.z + ahead, fear: 0, lookAt: Infinity,
    speed: 0, pace: 0, block: 0 });
  return p;
}

{
  const { run, world } = begin();
  placeFighter(world, world.fighters[0], -140, 0, -140, 0);
  const before = world.crowd.people.map((p) => ({ x: p.x, z: p.z }));
  check('people are out in the streets', world.crowd.count > 60, `${world.crowd.count}`);
  run.wait(20);
  const moved = world.crowd.people.filter((p, i) => p.state === 'walk' && Math.hypot(p.x - before[i].x,
    p.z - before[i].z) > 3);
  check('they get somewhere', moved.length > 40, `${moved.length}`);
  const walking = world.crowd.people.filter((p) => p.state === 'walk' || p.state === 'flee');
  const inside = walking.filter((p) => {
    const m = middleOf(p.block);
    return Math.max(Math.abs(p.x - m.x), Math.abs(p.z - m.z)) < 34;
  });
  check('nobody walks through a building', inside.length === 0, `${inside.length}`);
  check('every position is a number', world.crowd.people.every((p) => Number.isFinite(p.x + p.y + p.z)));
}

{
  const { run, world, f, count } = begin();
  const p = stand(world, f, 12, 3);
  Object.assign(p, { lookAt: 0, pace: 1.5 });
  f.body.vz = 15;
  run.pedals(1, 0).wait(0.5);
  check('they run from a car', p.state === 'flee' && count('panic') > 0, p.state);
}

for (const id of ids) {
  const { run, world, f, events, count } = begin(id);
  const spec = MEAT[id];
  for (let i = 0; i < spec.carry + 2; i++) stand(world, f, 5 + i * 1.6, 0, i);
  f.body.vz = 16;
  run.pedals(1, 0).wait(1.6);
  check(`${id} fills up`, f.meat.cargo.length === spec.carry, `${f.meat.cargo.length} of ${spec.carry}`);
  check(`${id} runs over the rest`, count('runOver') > 0);

  placeFighter(world, f, street.x, 0, street.z, 0);
  check(`${id} starts a round empty`, f.meat.cargo.length === 0);
  f.meat.cargo = Array.from({ length: spec.carry }, (_, i) => i);
  const foe = createDummy(world, 0, { x: street.x + 0.4, z: street.z + (id === 'gallows' ? 6 : 22), yaw: 0 });
  world.dummies.push(foe);
  world.targets.push(foe);
  world.calm = true;
  let dealt = 0;
  world.events.on('hit', (h) => { dealt += h.target === foe && h.shot ? h.damage : 0; });
  run.pedals(0, 0).down('grab').wait(0.05).up('grab');
  const one = events.filter((e) => e.name === 'meatShot').length;
  if (id === 'gallows') {
    check('gallows swings them first', count('whirlStart') === 1 && one === 0);
    run.wait(1.9);
    check('the flail hits whoever is near', dealt >= spec.damage, `${dealt}`);
    run.wait(1);
    check('and lets go of everybody', count('meatShot') === spec.carry && f.meat.cargo.length === 0);
  } else {
    check(`${id} fires ${id === 'hellblock' ? 'everybody' : 'one'}`, one === (id === 'hellblock' ? spec.carry : 1),
      `${one}`);
    run.wait(2.5);
    check(`${id} hits somebody with it`, dealt >= spec.damage * 0.99, `${dealt.toFixed(1)}`);
    check(`${id} makes a mess`, count('splat') > 0);
  }
  if (id === 'guttermaw') {
    run.down('grab').wait(2).up('grab');
    check('the cannon keeps firing while held', f.meat.cargo.length === 0, `${f.meat.cargo.length} left`);
  }
  check(`${id} leaves nothing in the air`, run.wait(4) && world.flyers.every((s) => s.life <= 0));
}

{
  const { run, world, f, count } = begin();
  f.meat.cargo = [1, 2];
  run.down('gun', 'grab').wait(0.1);
  check('guns stay quiet while people fly', f.arms.heat === 0 && count('meatShot') === 2);
  run.down('gun').wait(0.3);
  check('and carry on once the car is empty', f.arms.heat > 0);
}

{
  const { run, world, f, count } = begin();
  f.meat.cargo = [1, 2, 3];
  run.tap('transform', 0.6);
  run.tap('grab', 0.2);
  check('a robot keeps its passengers but cannot fire them', f.form === 'robot' && f.meat.cargo.length === 3
    && count('meatShot') === 0);
  f.alive = false;
  world.events.emit('wrecked', f);
  check('a wreck throws them all out', f.meat.cargo.length === 0
    && world.crowd.people.filter((p) => p.state === 'fly' && p.by === f).length === 3);
}

{
  const { run, world, f } = begin();
  const p = stand(world, f, 6);
  world.events.emit('blast', { x: p.x + 1, y: 0.5, z: p.z, size: 5, id: 'homing', by: f });
  check('explosions throw people', p.state === 'fly');
  run.wait(4);
  check('and they come down again', p.state !== 'fly' && p.y < 1, `${p.state} ${p.y.toFixed(1)}`);
}

{
  const keys = { down: new Set(['KeyT']), pressed: new Set(['KeyT']), wheel: 0 };
  const cmd = createCommand();
  mapKeys(keys, 'car', { time: 0, open: false }, 1 / 60, cmd);
  check('T fires them on a keyboard', Boolean(cmd.pressed & ACT.grab));
  const pad = { buttons: (1 << 2) | (1 << 6), previous: 1 << 6, values: Array(16).fill(0) };
  pad.values[6] = 1;
  const other = createCommand();
  mapPad(pad, { pad: defaultPadBindings(), southpaw: false }, 'car', {}, other);
  check('LT + X fires them on a controller', Boolean(other.pressed & ACT.grab) && Boolean(other.held & ACT.gun));
}

finish();
