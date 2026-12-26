import { createReport } from './harness.mjs';
import { BOT, CAR, meet, mostFor, near, say, useSuper, useUltimate } from './roster-kit.mjs';
import { bookOf } from '../src/combat/combo-book.js';
import { CAR_MOVES } from '../src/config/car-moves.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { EXECUTIONS } from '../src/config/finish.js';
import { SIGNATURES } from '../src/ui/signatures.js';
import { TACTICS } from '../src/car-moves/registry.js';

const report = createReport('skyreaver');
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
  const far = useUltimate(id, { form, ...options, gap: 60 }, 0.6);
  check(`${id}: ${kind} touches nobody across the map at once`, dealt(far) === 0, say(dealt(far)));
  return ring;
}

const id = 'skyreaver';

kit(id, [260, 300], [135, 155]);
for (const [key, move] of [['light', 'wing_scythe'], ['heavy', 'thruster_punch']]) {
  const ring = meet(id).combo('heavy', key, 1);
  check(move, ring.swings().includes(move) && dealt(ring) > 15 && dealt(ring) <= 40, ring.swings().join());
}
const lock = meet(id, { gap: 16 }).combo('dash', 'heavy', 0.45);
check('Target Lock only marks', lock.a.lock.target === lock.b && !dealt(lock), lock.swings().join());
lock.combo('jump', 'light', 'heavy', 1.6);
check('Aerial Barrage consumes the lock', lock.saw('skyMissile') === 6 && lock.a.lock.until < 0,
  lock.swings().join());
const drop = meet(id).combo('jump', 'light', 'heavy', 'heavy', 2);
check('Gravity Drop lands', drop.saw('skyLanding') === 1, drop.swings().join());

const bolts = carMove(id, [0, 0], { gap: 18 });
check('Five bolts can hit once', bolts.saw('skyShot') === 5 && near(dealt(bolts), 14), say(dealt(bolts)));
const beam = carMove(id, [0, -1], { gap: 12 });
check('Orbital Strike warns first', beam.saw('skyMark') && near(dealt(beam), 20), say(dealt(beam)));
const shift = carMove(id, [-1, 0], { gap: 0, x: 6 });
check('Vector Shift travels sideways', shift.a.body.x > 3 && dealt(shift) > 0, say(dealt(shift)));
check('Flyby hits', dealt(carMove(id, [0, 1], { gap: 14 })) > 0);
const fall = meet(id, { form: CAR, gap: 10 }).combo('jump', 'light', 2);
check('Skyfall hits the mark', fall.saw('skyMark') && dealt(fall) > 0, say(dealt(fall)));
const runs = useSuper(id, { form: CAR, gap: 12 });
check('Three separate strafing runs', runs.saw('skyPass') === 3 && [30, 45].includes(dealt(runs)), say(dealt(runs)));
const star = useSuper(id, { gap: 10 });
check('Falling Star', near(dealt(star), 45), say(dealt(star)));
const cut = meet(id, { gap: 10 }).charge().combo('super');
cut.a.armor -= 5;
cut.wait(1.5);
check('A hit during ascent cancels Falling Star', cut.saw('starOut') === 1 && !dealt(cut));
ultimate(id, CAR, 'protocol', { gap: 12 });
ultimate(id, BOT, 'judgement', { gap: 12 });
const behind = useUltimate(id, { gap: -10 });
check('The beam leaves a blind side', !dealt(behind), say(dealt(behind)));

finisher(id);
report.finish();
