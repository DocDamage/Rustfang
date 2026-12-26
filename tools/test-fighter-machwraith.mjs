import { createReport } from './harness.mjs';
import { BOT, CAR, meet, mostFor, near, say, useSuper, useUltimate } from './roster-kit.mjs';
import { bookOf } from '../src/combat/combo-book.js';
import { CAR_MOVES } from '../src/config/car-moves.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { EXECUTIONS } from '../src/config/finish.js';
import { SIGNATURES } from '../src/ui/signatures.js';
import { TACTICS } from '../src/car-moves/registry.js';

const report = createReport('machwraith');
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

const id = 'machwraith';

kit(id, [240, 275], [165, 180]);
for (const [keys, move] of [['HH', 'jet_fist'], ['LLL', 'machwraith_kick'], ['LHL', 'exhaust_sweep'],
  ['DH', 'sonic_dash'], ['HL', 'skyhook']]) {
  const presses = { H: 'heavy', L: 'light', D: 'dash' };
  const ring = meet(id).combo(...[...keys].map((key) => presses[key]), 2);
  check(move, ring.swings().includes(move) && dealt(ring) > 15 && dealt(ring) <= 40, ring.swings().join());
}
const out = meet(id).combo('heavy', 'light');
for (let i = 0; i < 40 && !out.saw('grabbed'); i++) out.wait(0.02);
for (let i = 0; i < 6; i++) out.tap(1, 'transform', 0.02);
check('Skyhook can be broken', out.saw('burstFree') === 1);
const lance = carMove(id, [0, 0], { gap: 18 });
check('Lance Run strikes straight ahead', near(dealt(lance), 19), say(dealt(lance)));
const aside = carMove(id, [0, 0], { gap: 18, x: 6 });
check('Lance Run misses to the side', dealt(aside) === 0 && aside.saw('carWhiff') === 1, say(dealt(aside)));
const short = carMove(id, [0, 1], { gap: 9 });
const long = carMove(id, [0, 1], { gap: 22 });
check('Mach Breaker needs a run-up', dealt(short) < dealt(long), [dealt(short), dealt(long)].join());
const wash = carMove(id, [0, -1], { gap: -7 });
check('Jet Wash hits behind', near(dealt(wash), 14), say(dealt(wash)));
check('Jet Wash misses ahead', !dealt(carMove(id, [0, -1], { gap: 22 })));
const twin = carMove(id, [-1, 0], { gap: 2.6, x: 11 });
check('Twin Burn', dealt(twin) > 0, say(dealt(twin)));
const drift = meet(id, { form: CAR, gap: 15 }).combo('jump', 'light', 2.6);
check('Airborne Drift lands', drift.seen.carMove?.[0].data.id === 'airborne_drift' && drift.a.body.grounded);
const route = useSuper(id, { form: CAR, gap: 15 });
check('Mach Madness makes three runs', route.saw('machPass') === 3 && dealt(route) >= 30 && dealt(route) <= 45,
  say(dealt(route)));
const fists = useSuper(id, { gap: 10 });
check('Twin Turbine has five punches', fists.saw('machPunch') === 5 && near(dealt(fists), 42), say(dealt(fists)));
ultimate(id, CAR, 'redline_run', { gap: 16 });
const dive = ultimate(id, BOT, 'redline_dive', { gap: 16 });
check('Six darts, no leftovers', dive.saw('machLaunch') === 6 && !dive.world.flyers.some((s) => s.life > 0));

finisher(id);
report.finish();
