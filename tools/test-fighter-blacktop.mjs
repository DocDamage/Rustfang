import { createReport } from './harness.mjs';
import { BOT, CAR, meet, mostFor, near, say, useSuper, useUltimate } from './roster-kit.mjs';
import { bookOf } from '../src/combat/combo-book.js';
import { CAR_MOVES } from '../src/config/car-moves.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { EXECUTIONS } from '../src/config/finish.js';
import { SIGNATURES } from '../src/ui/signatures.js';
import { TACTICS } from '../src/car-moves/registry.js';

const report = createReport('blacktop');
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
  const far = useUltimate(id, { ...options, form, gap: 60, away: true }, 0.6);
  check(`${id}: ${kind} touches nobody across the map at once`, dealt(far) === 0, say(dealt(far)));
  return ring;
}


const id = 'blacktop';
finisher(id);
const cargo = meet(id, { form: CAR, gap: 13 });
cargo.a.meat.cargo.push(2);
cargo.tap(0, 'grab').wait(3.4);
check('launches one passenger', cargo.saw('meatShot') === 1 && !cargo.a.meat.cargo.length);
check('passenger strikes and leaves the pool', cargo.struck() > 0 && !cargo.world.flyers.some((s) => s.life > 0));

kit(id, [290, 325], [140, 155]);
const ram = carMove(id, [0, 0]);
const charging = carMove(id, [0, 0], { before: ({ b }) => { b.body.vz = -10; } });
check('Apex Break punishes a charge', ram.struck() > 0 && charging.struck() > ram.struck());
check('Full Throttle makes contact', carMove(id, [0, 1], { gap: 17 }).struck() > 0);
const dodge = carMove(id, [1, 0]);
check('Blackout changes lanes without invulnerability', Math.abs(dodge.a.body.x) > 4 && dodge.saw('tailSmoke')
  && dodge.a.evade.safe < 0);
check('Dead Stop alone is a feint', !carMove(id, [0, -1]).struck());
const answer = carMove(id, [0, -1], { seconds: 0.1 }).tap(0, 'light').wait(1);
check('second press counters and ejects a spike', answer.struck() > 0 && answer.saw('flyer') === 1);
const air = carMove(id, [0, 0], { gap: 4, before: ({ a }) => Object.assign(a.body, { y: 3, grounded: false }) });
check('Street Sweep lands and opens fire', air.saw('bullet') && air.struck() > 0);
const three = meet(id).combo('heavy', 'heavy', 'heavy', 1);
check('Double Barrel caps a three-hit string', three.swings().join() === 'straight,engine_block,double_barrel'
  && three.struck() === 40);
check('Low Blow after a dash', meet(id).combo('dash', 0.05, 'light').swings().includes('low_blow'));
check('Hot Exhaust from held light', meet(id).down(0, 'light').wait(0.7).saw('hotAir'));
const guard = meet(id).tap(0, 'shield').tap(1, 'light').tap(0, 'heavy').wait(0.5);
check('guard into Counterpunch', guard.swings().includes('counterpunch'));
check('nothing to counter', !meet(id).tap(0, 'shield').tap(0, 'heavy').swings().includes('counterpunch'));
check('Burnout Boulevard leaves heat', useSuper(id, { form: CAR, gap: 19 }).struck() >= 30);
check('Eight Count needs an opponent', useSuper(id).struck() === 0);
const eight = meet(id).charge().tap(0, 'super').tap(1, 'light').wait(2);
check('Eight Count answers eight times', eight.saw('parry') && eight.saw('hit') === 8);
ultimate(id, CAR, 'lastlap', { gap: 17 });
check('unanswered invitations are harmless', !useUltimate(id, { form: BOT }).struck());
const lap = meet(id).charge().tap(0, 'ultimate').wait(0.43).tap(1, 'light').wait(4);
check('Last Lap punishes attacks only during a window', lap.saw('parry') && near(lap.struck(), mostFor(lap.b) * 0.33)
  && lap.seen.ultEnd[0].at - lap.seen.ultGo[0].at <= 4);
report.finish();
