// The city going under: the order, the warning, the drop, swimming and climbing out, and bots getting out of
// the way. Run: node tools/test-sinking.mjs
import { createCrew } from '../src/ai/crew.js';
import { evacuate } from '../src/ai/shore.js';
import { drawOrder } from '../src/city/sinking.js';
import { BLOCKS, joined, nextTo } from '../src/city/grid.js';
import { CITY, SINK } from '../src/config/city.js';
import { FIGHTER_IDS } from '../src/config/fighters.js';
import { SWIM } from '../src/config/swim.js';
import { BOT, shapeBody } from '../src/core/fighter.js';
import { createCommand } from '../src/core/input/actions.js';
import { rivalsOf, startBout } from '../src/core/line-up.js';
import { cityPlan } from '../src/core/places.js';
import { createRng } from '../src/core/rng.js';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { createReport } from './harness.mjs';

const { check, finish } = createReport('sinking');

const orders = new Set();
let cut = 0;
for (let seed = 1; seed <= 300; seed++) {
  const order = drawOrder(createRng(seed));
  orders.add(order.join());
  for (let n = 1; n < BLOCKS; n++) if (!joined(order.slice(n))) cut += 1;
  if (new Set(order).size !== BLOCKS) cut += 100;
}
check('what is left always hangs together', cut === 0, `${cut} breaks in 300 matches`);
check('the order changes from match to match', orders.size > 250, `${orders.size} orders in 300 matches`);

function start(seed, first = 'hellblock') {
  const world = createWorld(seed);
  addFighter(world, first);
  world.hero = null;
  startBout(world, cityPlan(), rivalsOf(first), 1);
  const log = [];
  for (const name of ['blockWarned', 'blockFalls', 'blockGone', 'splash', 'killed', 'lampDies']) {
    world.events.on(name, (e) => log.push({ name, e, at: world.sinking.clock }));
  }
  const still = world.fighters.map(() => createCommand());
  const step = (seconds, commands = still) => {
    for (let i = 0; i < seconds * 60; i++) stepWorld(world, commands);
  };
  while (world.bout.phase === 'countdown') stepWorld(world, still);
  return { world, log, step };
}

// Starting to escape is a commitment. Nearer the exit, the shorter route must not send the bot back to fight.
{
  const { world, step } = start(3);
  check('adding rivals leaves an all-bot lineup without a player', world.hero === null);
  const { sinking } = world;
  sinking.skip(SINK.first - SINK.warn - sinking.clock);
  step(1);
  const { x, z } = sinking.next;
  const [brain] = createCrew(world, world.fighters, 1).brains;
  brain.goAt = world.time;
  Object.assign(brain.f.body, { x, z });
  const leaving = evacuate(brain, world);
  const { way } = brain;
  // Cross the block until only one metre of it remains.
  const gap = Math.hypot(way.x - x, way.z - z);
  const edge = (CITY.cell / 2 - 1) / gap;
  brain.f.body.x = x + (way.x - x) * edge;
  brain.f.body.z = z + (way.z - z) * edge;
  check('bots keep heading out as they approach the edge', leaving && evacuate(brain, world));
}

/** Puts everybody on the block that lasts longest, out of the way. */
function park(world, but = []) {
  const { sinking } = world;
  const last = sinking.blocks[sinking.order.at(-1)];
  world.fighters.filter((f) => !but.includes(f)).forEach((f, i) => {
    Object.assign(f.body, { x: last.x - 44, z: last.z - 30 + i * 9, y: 0.1, vx: 0, vz: 0 });
    f.body.prev && Object.assign(f.body.prev, { x: f.body.x, z: f.body.z });
  });
}

{
  const { world, log, step } = start(3);
  const { sinking } = world;
  park(world);
  sinking.skip(SINK.first - SINK.warn - sinking.clock - 0.5);
  step(0.3);
  check('no sirens before their time', !log.length);
  step(0.4);
  const warned = log.find((l) => l.name === 'blockWarned');
  check('ten seconds of warning', warned && Math.abs(warned.at - (SINK.first - SINK.warn)) < 0.1, `${warned?.at}`);
  const block = sinking.blocks[sinking.order[0]];
  const [near] = nextTo(block.i).map(({ to }) => sinking.blocks[to]);
  const shape = world.colliders.list.find((s) => Math.abs(s.cx - block.x) < 40 && Math.abs(s.cz - block.z) < 40
    && s.maxY > 10);
  const top = shape.maxY;
  step(SINK.warn + 0.2);
  const fell = log.find((l) => l.name === 'blockFalls');
  check('it lets go when it should', fell && Math.abs(fell.at - SINK.first) < 0.1, `${fell?.at}`);
  check('its streetlights have died', log.filter((l) => l.name === 'lampDies').length > 3);
  step(6);
  check('its buildings go down with it', shape.maxY < top - 20, `${(top - shape.maxY).toFixed(0)} m`);
  check('the next block does not move', near.drop === 0);
  step(SINK.every);
  check('the next goes a minute later', log.filter((l) => l.name === 'blockFalls').length === 2);
  sinking.skip(SINK.every * 8);
  step(20);
  check('one block is left at the end', sinking.blocks.filter((b) => b.state === 'up').length === 1
    && sinking.blocks[sinking.order.at(-1)].state === 'up');
  check('nobody standing on it was harmed', world.fighters.filter((f) => f.alive).length === 6);
}

/** Drops somebody into the hole a block left. */
function dunk(form = 'car') {
  const run = start(5);
  const { world } = run;
  const [f] = world.fighters;
  park(world);
  world.sinking.skip(SINK.first - world.sinking.clock);
  run.step(12);
  const hole = world.sinking.blocks[world.sinking.order[0]];
  if (form === BOT) Object.assign(f, { form, flip: { ...f.flip, p: 1 } });
  shapeBody(f);
  Object.assign(f.body, { x: hole.x, z: hole.z, y: 6, vx: 0, vy: 0, vz: 0, grounded: false });
  const mine = createCommand();
  const orders = world.fighters.map((o) => (o === f ? mine : createCommand()));
  return { ...run, f, mine, orders, hole };
}
for (const form of ['car', BOT]) {
  const { world, f, mine, orders, log, step } = dunk(form);
  f.arms.burn = 3;
  step(3, orders);
  const { body: b } = f;
  check(`a ${form} floats`, f.alive && f.swims && Math.abs(b.y + b.draft - CITY.water) < 0.1,
    `feet at ${b.y.toFixed(2)}`);
  check(`a ${form} goes in with one splash`, log.filter((l) => l.name === 'splash').length === 1);
  check(`water puts out a ${form}`, f.arms.burn <= 0);
  f.armor = 60;
  const [x, z] = [b.x, b.z];
  mine.throttle = 1;
  mine.moveY = 1;
  step(1.5, orders);
  const gone = Math.hypot(b.x - x, b.z - z);
  const most = form === 'car' ? SWIM.car : SWIM.robot;
  check(`a ${form} swims, slower than it moves on land`, gone > most * 0.8 && gone < most * 1.6,
    `${gone.toFixed(1)} m`);
  mine.throttle = 0;
  mine.moveY = 0;
  step(12, orders);
  check(`a ${form} is alive and unmended after a long bath`, f.alive && f.armor === 60, `${f.armor.toFixed(0)}`);
}
{
  const { world, f, mine, orders, step, hole } = dunk(BOT);
  step(2, orders);
  const out = { x: 0, z: 0 };
  world.sinking.wayOut(f.body.x, f.body.z, out);
  mine.aimYaw = Math.atan2(out.x - f.body.x, out.z - f.body.z);
  mine.moveY = 1;
  let took = 0;
  while (took < 20 && (world.sinking.at(f.body.x, f.body.z) === hole || !f.body.grounded)) {
    step(0.1, orders);
    took += 0.1;
  }
  check('a robot swims to the side and climbs out', took < 9 && f.body.y > -1 && !f.swims, `${took.toFixed(1)} s`);
}

// Bots alone, with the clock pushed on: who gets out, and who goes in.
let doomed = 0;
let caught = 0;
let baths = 0;
let soaked = 0;
let longest = 0;
let ended = 0;
const MATCHES = 8;
for (let i = 0; i < MATCHES; i++) {
  const first = FIGHTER_IDS[i % FIGHTER_IDS.length];
  const { world } = start(40 + i, first);
  const crew = createCrew(world, world.fighters, 1);
  world.sinking.skip(SINK.first - SINK.warn - 3 - world.sinking.clock);
  let slab = null;
  world.events.on('blockWarned', (block) => {
    slab = block.i;
    doomed += world.fighters.filter((f) => f.alive && world.sinking.at(f.body.x, f.body.z) === block).length;
  });
  world.events.on('blockFalls', (block) => {
    caught += world.fighters.filter((f) => f.alive && f.body.y > CITY.water && f.state === 'ok'
      && world.sinking.at(f.body.x, f.body.z) === block).length;
  });
  world.events.on('splash', () => { baths += 1; });
  const since = new Map();
  while (world.bout.phase !== 'over' && world.time < 1200) {
    crew.think();
    stepWorld(world, crew.commands);
    for (const f of world.fighters) {
      if (f.alive && world.sinking.lost && !world.sinking.isDry(f.body.x, f.body.z)) {
        const secs = world.time - (since.get(f) ?? since.set(f, world.time).get(f));
        longest = Math.max(longest, secs);
        soaked += f.swims ? 1 / 60 : 0;
      } else since.delete(f);
    }
  }
  ended += world.bout.phase === 'over' ? 1 : 0;
  if (process.env.SAY) console.log(first, slab, world.time.toFixed(0), { doomed, caught, baths, longest });
}
check('bots clear a block before it goes', doomed > 10 && caught <= doomed * 0.12, `${caught} of ${doomed} too late`);
check('bots end up in the water now and then', baths >= MATCHES, `${baths} splashes in ${MATCHES} matches`);
check('and get out again', soaked / baths < 9 && longest < 60,
  `${(soaked / baths).toFixed(1)} s a time, ${longest.toFixed(0)} s at the longest`);
check('every match ends', ended === MATCHES, `${ended}`);
finish();
