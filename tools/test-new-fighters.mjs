// Checks the fighters of the expansion: what each of them has to have before it may be picked, and what its own moves
// do. One section each.
import { readFileSync } from 'node:fs';
import { createReport } from './harness.mjs';
import { BOT, CAR, meet, mostFor, near, say, useSuper, useUltimate } from './roster-kit.mjs';
import { bookOf } from '../src/combat/combo-book.js';
import { CAR_MOVES } from '../src/config/car-moves.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { EXECUTIONS } from '../src/config/finish.js';
import { SIGNATURES } from '../src/ui/signatures.js';
import { TACTICS } from '../src/car-moves/registry.js';

const report = createReport('new fighters');
const { check } = report;
const dealt = (ring) => ring.struck();

/** Steers, presses the attack button of a car and lets it play out. */
function carMove(id, way, { gap = 8, seconds = 2.2, before, foeForm = BOT, x = 0 } = {}) {
  const ring = meet(id, { form: CAR, gap, foeForm });
  ring.b.body.x += x;
  before?.(ring);
  Object.assign(ring.cmds[0], { moveX: way[0], moveY: way[1] });
  ring.tap(0, 'light');
  Object.assign(ring.cmds[0], { moveX: 0, moveY: 0 });
  return ring.wait(seconds);
}

function kit(id, armor, speed) {
  const def = FIGHTERS[id];
  check(`${id}: armor within its band`, def.armor >= armor[0] && def.armor <= armor[1], def.armor);
  check(`${id}: speed within its band`, def.topSpeed * 3.6 >= speed[0] && def.topSpeed * 3.6 <= speed[1] + 0.01,
    say(def.topSpeed * 3.6));
  check(`${id}: five car moves, each with code behind it`, Object.values(CAR_MOVES[id]).length === 5
    && Object.values(CAR_MOVES[id]).every((spec) => TACTICS[spec.id]));
  const { ids } = bookOf({ def });
  const labels = new Set([...ids.values()].map(({ label }) => label));
  check(`${id}: every combo it lists exists`, SIGNATURES[id].combos.every(({ name }) => labels.has(name)),
    SIGNATURES[id].combos.filter(({ name }) => !labels.has(name)).map(({ name }) => name).join());
}

function finisher(id) {
  const ring = meet(id, { gap: 2.6 });
  ring.b.armor = 5;
  ring.tap(0, 'finisher').wait(2.6);
  const death = ring.seen.killed?.[0];
  check(`${id}: the finisher kills, in its own way`, death?.data.finished && death.data.way === EXECUTIONS[id].way,
    death?.data.way);
  const cut = meet(id, { gap: 2.6 });
  cut.b.armor = 5;
  cut.tap(0, 'finisher').wait(0.6);
  cut.a.takeHit({ from: null, damage: 5, vx: 9, vy: 6, vz: 0, heavy: true, stop: 0, time: cut.world.time });
  cut.wait(1);
  check(`${id}: hitting it sets the victim free`, cut.b.alive && !cut.b.tie.kind);
}

function ultimate(id, form, kind, options) {
  const ring = useUltimate(id, { form, ...options });
  const { ultGo: went, ultEnd: ended } = ring.seen;
  const most = mostFor(ring.b);
  check(`${id}: ${kind} is over within four seconds`, ended && ended[0].at - went[0].at <= 4.05,
    ended ? say(ended[0].at - went[0].at) : 'never');
  check(`${id}: ${kind} does up to ${say(most)}`, dealt(ring) > most * 0.45 && dealt(ring) <= most + 0.5,
    say(dealt(ring)));
  const far = useUltimate(id, { form, gap: 60, ...options, away: true }, 0.6);
  check(`${id}: ${kind} touches nobody across the map at once`, dealt(far) === 0, say(dealt(far)));
  return ring;
}

function tombhaul() {
  const id = 'tombhaul';
  kit(id, [360, 390], [90, 110]);
  const swings = (list, ...keys) => {
    const ring = meet(id).combo(...keys);
    check(`${id}: ${list.at(-1)}`, ring.swings().join() === list.join(), ring.swings().join());
    check(`${id}: ${list.at(-1)} lands, inside the limit`, dealt(ring) > 14 && dealt(ring) <= 40, say(dealt(ring)));
    return ring;
  };
  swings(['straight', 'coffin_crusher'], 'heavy', 'heavy', 0.6);
  swings(['straight', 'coffin_crusher', 'earthquake_stomp'], 'heavy', 'heavy', 'heavy', 0.9);
  const lift = swings(['jab', 'cross', 'uppercut', 'roadkill'], 'light', 'light', 'heavy', 'heavy', 1.6);
  check(`${id}: Roadkill takes hold of them first`, lift.saw('grabbed') === 1, lift.saw('grabbed'));
  const out = meet(id).combo('light', 'light', 'heavy', 'heavy');
  for (let i = 0; i < 40 && !out.saw('grabbed'); i++) out.wait(0.02);
  for (let i = 0; i < 6; i++) out.tap(1, 'transform', 0.02);
  check(`${id}: and can be broken out of`, out.saw('burstFree') === 1, out.saw('burstFree'));
  const grind = meet(id).down(0, 'light').wait(1.3).up(0, 'light').wait(0.5);
  check(`${id}: Tire Grinder`, grind.swings().join() === 'jab,tire_grinder' && dealt(grind) > 10, say(dealt(grind)));
  const big = meet(id).tap(0, 'light', 0.13).down(0, 'heavy').wait(1.4).up(0, 'heavy').wait(0.8);
  check(`${id}: Big Finish`, big.swings().includes('guardBreak') || big.swings().includes('big_finish'),
    big.swings().join());

  const slow = carMove(id, [0, 1], { gap: 14 });
  const fast = carMove(id, [0, 1], { gap: 14, before: ({ a }) => { a.body.vz = a.def.topSpeed; } });
  check(`${id}: Grave Rush lands`, dealt(slow) >= 11 && slow.saw('carMoveGo') === 1, say(dealt(slow)));
  check(`${id}: and harder at speed`, dealt(fast) > dealt(slow) + 5, `${say(dealt(slow))} and ${say(dealt(fast))}`);
  const missed = carMove(id, [0, 1], { gap: 14, x: 9, seconds: 1.15 });
  check(`${id}: missing leaves him open`, dealt(missed) === 0 && missed.saw('carWhiff') === 1, say(dealt(missed)));
  check(`${id}: Tirequake`, near(dealt(carMove(id, [0, -1], { gap: 5 })), 15), 'hits the ground around him');
  const over = carMove(id, [0, -1], { gap: 5, before: ({ b }) => {
    Object.assign(b.body, { y: b.body.y + 6, vy: 4, grounded: false });
  } });
  check(`${id}: but not whoever is over it`, dealt(over) === 0, say(dealt(over)));
  const direct = carMove(id, [0, 0], { gap: 18 });
  check(`${id}: Skullshot, direct`, near(dealt(direct), 20), say(dealt(direct)));
  const beside = carMove(id, [0, 0], { gap: 18, before: ({ b }) => { b.evade.safe = -100; b.body.x += 3.4; } });
  check(`${id}: Skullshot never does more than that`, dealt(beside) <= 20.1, say(dealt(beside)));
  const roll = carMove(id, [-1, 0], { gap: 0.1, x: 5 });
  const other = carMove(id, [1, 0], { gap: 0.1, x: 5 });
  check(`${id}: Rolling Death goes one way only`, (dealt(roll) > 10) !== (dealt(other) > 10),
    `${say(dealt(roll))} and ${say(dealt(other))}`);
  const hop = meet(id, { form: CAR, gap: 12 });
  hop.tap(0, 'jump', 0.05).tap(0, 'light').wait(3);
  check(`${id}: Monster Hop comes down on them`, hop.seen.carMove?.[0].data.id === 'monster_hop' && dealt(hop) > 14,
    `${hop.seen.carMove?.[0].data.id} ${say(dealt(hop))}`);

  const charge = useSuper(id, { form: CAR, gap: 24 });
  check(`${id}: Highway Extinction does 42`, near(dealt(charge), 42), say(dealt(charge)));
  const aside = meet(id, { form: CAR, gap: 34 }).charge();
  aside.tap(0, 'super').wait(0.45);
  aside.b.body.x += 9;
  aside.wait(2);
  check(`${id}: and stepping aside is enough`, dealt(aside) === 0, say(dealt(aside)));
  const bury = useSuper(id, { gap: 6 });
  check(`${id}: Six Feet Under does 45`, near(dealt(bury), 45), say(dealt(bury)));
  const empty = useSuper(id, { gap: 40 }, 1);
  check(`${id}: a miss leaves him wide open`, dealt(empty) === 0 && empty.a.openUntil > empty.world.time);
  ultimate(id, CAR, 'crusher', { gap: 20 });
  ultimate(id, BOT, 'crawl', { gap: 7 });
  finisher(id);
}

check('no fighter shares a name with another', new Set(Object.values(FIGHTERS).map(({ name }) => name)).size
  === Object.keys(FIGHTERS).length);
check('the move list knows the button', readFileSync(new URL('../src/ui/move-data.js', import.meta.url), 'utf8')
  .includes('carMove'));
for (const run of [tombhaul]) run();
report.finish();
