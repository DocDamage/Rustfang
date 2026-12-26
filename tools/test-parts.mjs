// Parts, torn-off limbs, repairs, builds and what is kept of them. Run: node tools/test-parts.mjs
import { randomParts, tidyParts } from '../src/build/builds.js';
import { dress } from '../src/build/dress.js';
import { createLocker, LOCKER_KEY, tidyLocker } from '../src/build/locker.js';
import { hideousPaint, tidyPaint } from '../src/build/paint-job.js';
import { spoilsOf, watchSpoils } from '../src/build/spoils.js';
import { statsOf } from '../src/build/stats.js';
import { tuneOf } from '../src/build/tune.js';
import { loosen, tear } from '../src/combat/loss.js';
import { asThrown } from '../src/combat/maimed.js';
import { bookOf } from '../src/combat/combo-book.js';
import { FIGHTER_IDS, FIGHTERS } from '../src/config/fighters.js';
import { LOSS } from '../src/config/loss.js';
import { FACTORY } from '../src/config/paint.js';
import { PART_IDS, PARTS, partsIn, SLOTS, STARTERS } from '../src/config/parts.js';
import { TILL_LINES } from '../src/config/till.js';
import { BOT } from '../src/core/fighter.js';
import { createRng } from '../src/core/rng.js';
import { fitKit } from '../src/garage/fit.js';
import { loadLook, lookOf } from '../src/vehicles/roster.js';
import { faceOff } from './duel.mjs';
import { createReport, createRun } from './harness.mjs';

const { check, finish } = createReport('parts');

// The catalogue.
check('six slots of four', SLOTS.length === 6 && SLOTS.every((slot) => partsIn(slot).length === 4));
check('two of each to start with', SLOTS.every((slot) => STARTERS.filter((id) =>
  PARTS[id].slot === slot).length === 2));
const lopsided = PART_IDS.filter((id) => {
  if (['junk'].includes(PARTS[id].slot) || id === 'twin') return false;
  if (PARTS[id].slot === 'guns') return !PARTS[id].bad;
  const changes = statsOf('hellblock', { [PARTS[id].slot]: id }).map(({ change }) => change);
  const { tune } = PARTS[id];
  const gains = changes.some((v) => v > 0.004) || tune.bleed || tune.hold || tune.thorns || tune.absorbs;
  return !gains || !changes.some((v) => v < -0.004);
});
check('every working part gives something and takes something', !lopsided.length, lopsided.join(' '));
check('Mister Till has a word for every part', PART_IDS.every((id) => TILL_LINES[id]?.length));

// Every part on every fighter.
await Promise.all(FIGHTER_IDS.map(loadLook));
let fitted = 0;
const bare = [];
for (const id of FIGHTER_IDS) {
  const { parts } = lookOf(id).model;
  for (const part of PART_IDS) {
    const kit = fitKit(id, parts, { [PARTS[part].slot]: part });
    const own = kit.groups.find(({ key }) => key === `${id}/${part}`);
    const sound = own?.list.every((p) => (p.host >= 0 || (p.car && p.bot && p.bone)) && p.shape && p.delay <= 0.3);
    if (own?.list.length && sound) fitted += 1;
    else bare.push(`${id}/${part}`);
  }
}
check('all 24 parts bolt onto every fighter, in both forms',
  fitted === FIGHTER_IDS.length * 24, `${fitted} ${bare.join(' ')}`);

// Losing things.
for (const id of FIGHTER_IDS) {
  const run = createRun({ id });
  const { f, world } = run;
  tear(f, 'arm', null, world);
  tear(f, 'wheel', null, world);
  const slower = Math.abs(f.def.topSpeed / FIGHTERS[id].topSpeed - LOSS.slower) < 1e-6;
  const moves = [...bookOf(f).ids.values()];
  const weaker = moves.map((move) => [move, asThrown(f, move)]).filter(([a, b]) => a !== b);
  const right = weaker.length && weaker.every(([a, b]) => b.standIn && Math.abs(b.damage - a.damage * 0.85) < 1e-6);
  run.tap('transform', 0.9);
  const flipped = f.form === BOT;
  run.tap('light', 0.25).tap('light', 0.25).tap('light', 0.6);
  const swung = run.swings().length;
  check(`${id} fights on without an arm or a wheel`, slower && right && flipped && swung >= 3,
    `${weaker.length} attacks change, ${swung} thrown`);
}
{
  const run = createRun({});
  const { f, world } = run;
  tear(f, 'arm', null, world);
  const item = world.props.spawn('wheel', f.body.x, 1, f.body.z, 0, 0, 0);
  item.bornAt = world.time;
  run.wait(3);
  check('any loose part will do for an arm', !f.loss.arm && f.loss.spare.arm?.size !== 1, f.loss.spare.arm?.kind);
}
{
  const run = createRun({});
  const { f, world } = run;
  dress(f, 'hellblock', { front: 'ramskull', armor: 'boilerplate' });
  const full = f.def.armor;
  loosen(f, 'armor', null, world);
  const less = f.def.armor;
  const lost = f.lost.armor;
  dress(f, 'hellblock', f.build);
  check('a part knocked loose takes its benefit with it, and is back next time', full === 400 && less === 340 && lost
    && f.fit.armor === 'boilerplate');
}
{
  const { world, a, b } = faceOff(5);
  world.hero = a;
  dress(b, 'hellblock', { armor: 'junkplate', front: 'ramskull' });
  const before = b.armor;
  const blast = () => b.takeHit({ kind: 'blast', damage: 40, from: a, vx: 0, vy: 0, vz: 10, stop: 0, shot: true });
  blast();
  const saved = b.armor === before && !b.fit.armor && b.lost.armor;
  blast();
  check('junk plating soaks up one missile and falls off, and the next one hurts', saved && b.armor < before,
    `${before} to ${b.armor}`);
}

// Builds that come from anywhere.
const memory = new Map();
const store = { recall: (key) => JSON.parse(memory.get(key) ?? 'null'),
  remember: (key, value) => { memory.set(key, JSON.stringify(value)); return 'browser'; } };
const locker = createLocker(store);
locker.choose('gallows', 3);
locker.put('gallows', { parts: { front: 'ramskull', guns: 'flamer' }, paint: { main: 'mint', decal: 'duck' } });
locker.earn('sausage');
const again = createLocker(store);
const kept = again.build('gallows');
check('builds, paint and winnings are still there next time', again.at('gallows') === 3 && kept.paint.main === 'mint'
  && kept.parts.front === 'ramskull' && again.has('sausage'));
check('nobody keeps what they have not earned', kept.parts.guns === null);
const rubbish = [null, 7, 'x', [], {}, { owned: 5 }, { owned: ['nope', 3, null], fighters: 9 },
  { fighters: { hellblock: { at: 99, saves: 'abc' }, gallows: null, nobody: {} } },
  { fighters: { hellblock: { at: -1, saves: [null, 3, { parts: { front: 'slicks', guns: 'constructor' },
    paint: { main: '__proto__', grime: 77, pattern: {} } }] } } }];
check('rubbish in storage is survived', rubbish.every((raw) => {
  const safe = tidyLocker(raw);
  const { at, saves } = safe.fighters.hellblock;
  return safe.owned.size === STARTERS.length && at === 0 && saves.length === 5
    && saves.every(({ parts, paint }) => SLOTS.every((slot) => parts[slot] === null) && paint.grime === FACTORY.grime
      && paint.main === '');
}));
const broken = createLocker({ recall: () => ({ owned: PART_IDS }), remember: () => 'page' });
check('refused storage still works for now', broken.total === 24);

// Winning parts.
{
  const { world, a, b } = faceOff(9, ['hellblock', 'gallows']);
  world.hero = a;
  const won = [];
  const mine = createLocker({ recall: () => null, remember: () => 'page' });
  watchSpoils(world, mine);
  world.events.on('unlocked', ({ part }) => won.push(part));
  dress(b, 'gallows', { front: 'ramskull', guns: 'flamer', junk: 'disco' });
  world.events.emit('killed', { target: b, by: a, finished: false });
  const early = won.length;
  world.events.emit('killed', { target: b, by: a, finished: true });
  check('a finisher earns one new part off the victim, and only a finisher', !early && won.join() === 'flamer'
    && mine.has('flamer') && !mine.has('disco'));
  check('there is nothing to take from somebody with nothing new', spoilsOf(b, () => true) === null);
}

// Rolling the dice.
const rng = createRng(12);
const many = Array.from({ length: 400 }, () => [tidyParts(randomParts(rng)), hideousPaint(rng)]);
check('random builds use everything', new Set(many.flatMap(([parts]) => Object.values(parts))).size === 25);
check('hideous paint always clashes', many.every(([, p]) => p.main !== p.trim && p.pattern !== 'none'
  && p.decal !== 'none' && tidyPaint(p).main === p.main));
const worst = many.map(([parts]) => tuneOf(parts));
check('no build makes anybody helpless', worst.every((t) => t.top > 0.7 && t.accel > 0.5 && t.turn > 0.6));
finish();
