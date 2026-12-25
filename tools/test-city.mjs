// The city itself: its size, what stands in it, that people can stand on all of it, the six towers, the refinery's
// tanks and the big wheel. Run: node tools/test-city.mjs
import { createStreets, isOpen, openNear, spread, lost, SIZE } from '../src/ai/streets.js';
import { CITY, FERRIS } from '../src/config/city.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { TOWER } from '../src/config/ruin.js';
import { createCommand } from '../src/core/input/actions.js';
import { BOT } from '../src/core/fighter.js';
import { rivalsOf, startBout } from '../src/core/line-up.js';
import { cityPlan } from '../src/core/places.js';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { floorOf } from '../src/physics/land.js';
import { groundAt } from '../src/physics/queries.js';
import { createReport } from './harness.mjs';

const { check, finish } = createReport('city');
const place = cityPlan();
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

check('nine blocks, three by three', place.plan.blocks.length === 9 && CITY.across === 3);
check('about 300 metres across', place.colliders.limit * 2 === 300);
check('six towers that can come down', place.plan.towers.length === 6, place.plan.towers.join(', '));

function start(seed = 3, first = 'hellblock') {
  const world = createWorld(seed);
  addFighter(world, first);
  world.hero = null;
  startBout(world, cityPlan(), rivalsOf(first), 1);
  const commands = world.fighters.map(() => createCommand());
  const step = (seconds, each) => {
    for (let i = 0; i < seconds * 60; i++) {
      stepWorld(world, commands);
      each?.();
    }
  };
  while (world.bout.phase === 'countdown') stepWorld(world, commands);
  return { world, commands, step };
}

{
  const { world } = start();
  const { items } = world.props;
  const small = items.filter((item) => item.spec.size < 3 && item.home);
  check('at least 60 small things to break', small.length >= 60, `${small.length}`);
  check('plenty to pick up', items.filter((item) => item.spec.swing).length >= 40, `${items.length} things`);
  const kinds = new Set(items.map((item) => item.kind));
  check('of many kinds', kinds.size >= 10, `${kinds.size}`);
  const streets = createStreets(world);
  const far = new Int16Array(SIZE * SIZE);
  const { spawn } = world.place;
  spread(streets, openNear(streets, spawn.x, spawn.z), far);
  const apart = world.fighters.filter((f) => lost(far[openNear(streets, f.body.x, f.body.z)]));
  check('every fighter can drive to every other', !apart.length, apart.map((f) => f.def.id).join());
  const blocks = world.sinking.blocks.filter((b) => {
    for (let a = 0; a < 40; a++) {
      const [x, z] = [b.x + Math.sin(a) * 46, b.z + Math.cos(a * 1.7) * 46];
      if (isOpen(streets, x, z) && !lost(far[openNear(streets, x, z)])) return false;
    }
    return true;
  });
  check('every block can be driven to', !blocks.length, blocks.map((b) => b.name).join());
  const bad = world.pickups.filter((p) => {
    const y = groundAt(world.colliders, p.x, p.z, p.y + 0.5, 0, 0.3, ground).y;
    return Math.abs(y - p.y) > 1.6 || floorOf(world.colliders.land, p.x, p.z) < -20;
  });
  check('every pickup stands on something', !bad.length, bad.map((p) => [p.id, p.x, p.y, p.z].join(' ')).join('; '));
}

/** Seconds of steady hitting it takes one fighter to bring a tower down. */
function fell(id, name) {
  const { world, step } = start(4, id);
  const f = world.fighters[0];
  const tower = world.ruin.towers.find((t) => t.group.name === name);
  const { box: b } = tower;
  let blows = 0;
  while (tower.phase === 'stand' && blows < 400) {
    world.ruin.hurt(b.x0, 3, tower.middle.z, 2.2, 8, f);
    blows += 1;
  }
  const before = world.colliders.list.length;
  step(TOWER.groan + 9);
  return { blows, tower, world, before };
}
{
  const results = place.plan.towers.map((name) => fell('hellblock', name));
  check('all six fall', results.every((r) => r.tower.phase === 'down'), results.map((r) => r.tower.phase).join());
  check('each leaves a wreck to climb on', results.every((r) => r.tower.plan.wreck.blocks.length > 2));
  const [light, heavy] = ['sawtooth', 'greasetrap'].map((id) => fell(id, place.plan.towers[0]).blows);
  check('heavy fighters bring one down faster', heavy * 1.8 < light, `${heavy} blows against ${light}`);
}

{
  const { world, step } = start(6);
  let blasts = 0;
  world.events.on('blast', (e) => { blasts += e.id === 'fuel' ? 1 : 0; });
  const tank = world.place.city.groups.find((g) => g.name?.startsWith('fuel-a'));
  const { round } = tank.boxes[0];
  for (let i = 0; i < 40; i++) world.ruin.hurt(round.x, 3, round.z + round.r, 4, 30, world.fighters[0]);
  step(3);
  check('a refinery tank goes up', blasts >= 1, `${blasts} blasts`);
}

{
  const { fighters } = start(5).world;
  const gaps = fighters.flatMap((a, i) => fighters.slice(i + 1).map((b) => Math.hypot(a.body.x - b.body.x,
    a.body.z - b.body.z)));
  check('six fighters start well apart', fighters.length === Object.keys(FIGHTERS).length && Math.min(...gaps) > 25,
    `${Math.min(...gaps).toFixed(0)} m at the closest`);
}

{
  const { world, step } = start(8);
  const { ferris } = world;
  const f = world.fighters[0];
  const angle = ferris.angle;
  const car = ferris.cars.reduce((a, c) => (c.y < a.y ? c : a));
  Object.assign(f, { form: BOT });
  Object.assign(f.body, { x: car.x, y: car.y + FERRIS.car[1] + 0.6, z: car.z, vx: 0, vy: 0, vz: 0, grounded: false });
  step(1);
  const from = f.body.y;
  let off = 0;
  step(20, () => { off = Math.max(off, Math.hypot(f.body.x - car.x, f.body.z - car.z)); });
  check('the wheel turns', Math.abs(ferris.angle - angle) > FERRIS.rate * 15);
  check('and lifts whoever stands on it', f.body.y > from + 8 && off < 3, `${(f.body.y - from).toFixed(1)} m up`);
}
finish();
