import { createReport } from './harness.mjs';
import { BOT, CAR, meet, mostFor, near, say, useSuper, useUltimate } from './roster-kit.mjs';
import { bookOf } from '../src/combat/combo-book.js';
import { CAR_MOVES } from '../src/config/car-moves.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { EXECUTIONS } from '../src/config/finish.js';
import { SIGNATURES } from '../src/ui/signatures.js';
import { TACTICS } from '../src/car-moves/registry.js';

const report = createReport('skidrift');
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
  const far = useUltimate(id, { ...options, form, gap: 60 }, 0.6);
  check(`${id}: ${kind} touches nobody across the map at once`, dealt(far) === 0, say(dealt(far)));
  return ring;
}


const id = 'skidrift';
kit(id, [230, 260], [155, 170]);
finisher(id);
const cross = meet(id).combo('heavy', 'heavy', 0.9);
check('two blades cross', cross.swings().includes('crosscut') && dealt(cross) > 20 && dealt(cross) <= 40,
  say(dealt(cross)));
const waltz = meet(id).down(0, 'light').wait(2).up(0, 'light').wait(0.5);
check('holding light chains through four turns', waltz.swings().includes('blade_waltz_4') && dealt(waltz) <= 40,
  waltz.swings().join());
const echo = meet(id).combo('light', 'light', 'dash', 'light', 1);
check('one decoy per dash combo', echo.saw('skidImage') === 1, echo.swings().join());
const spiral = carMove(id, [0, 0], { gap: 3 });
check('blades spin and land', spiral.saw('skidSpin') > 1 && dealt(spiral) > 5, say(dealt(spiral)));
const low = carMove(id, [0, 1]);
check('one low pass', near(dealt(low), 17), say(dealt(low)));
const air = carMove(id, [0, 1], { before: ({ b }) => Object.assign(b.body, { y: 8, grounded: false }) });
check('leaping clears it', !dealt(air), say(dealt(air)));
const front = carMove(id, [0, -1], { gap: 25, seconds: 0.5 });
const rear = carMove(id, [0, -1], { gap: -7 });
check('backfire only interrupts pursuit', !dealt(front) && near(dealt(rear), 9)
  && rear.saw('skidBackfire') === 3, say(dealt(rear)));
const smoke = carMove(id, [1, 0], { gap: 15, seconds: 0.45 });
check('smoke moves, never hits', Math.abs(smoke.a.body.x) > 3 && !dealt(smoke) && smoke.saw('skidSmoke') === 1);
check('smoke clears', smoke.a.smokeUntil < smoke.wait(2).world.time);
const pin = meet(id, { form: CAR, gap: 10 }).tap(0, 'jump', 0.05).tap(0, 'light').wait(2);
check('air attack uses pinball', pin.seen.carMove?.[0].data.id === 'pinball');
const wizard = useSuper(id, { form: CAR, gap: 20 });
check('one wizard hit per victim', near(dealt(wizard), 38), say(dealt(wizard)));
const cuts = useSuper(id, { gap: 6 });
check('a flurry ends in a heavy cut', near(dealt(cuts), 42), say(dealt(cuts)));
ultimate(id, CAR, 'lanes', { gap: 16 });
ultimate(id, BOT, 'chain', { gap: 7 });
report.finish();
