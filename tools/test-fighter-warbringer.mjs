import { minesOf, shootMines } from '../src/weapons/field-mines.js';
import { createReport } from './harness.mjs';
import { BOT, CAR, meet, mostFor, say, useSuper, useUltimate } from './roster-kit.mjs';
import { bookOf } from '../src/combat/combo-book.js';
import { CAR_MOVES } from '../src/config/car-moves.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { EXECUTIONS } from '../src/config/finish.js';
import { SIGNATURES } from '../src/ui/signatures.js';
import { TACTICS } from '../src/car-moves/registry.js';

const report = createReport('warbringer');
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


const id = 'warbringer';
finisher(id);
const cargo = meet(id, { form: CAR, gap: 13 });
cargo.a.meat.cargo.push(2);
cargo.tap(0, 'grab').wait(3.4);
check('launches one passenger', cargo.saw('meatShot') === 1 && !cargo.a.meat.cargo.length);
check('passenger strikes and leaves the pool', cargo.struck() > 0 && !cargo.world.flyers.some((s) => s.life > 0));

kit(id, [380, 410], [85, 105]);
const shell = carMove(id, [0, 0], { gap: 29, seconds: 0.42 });
check('Siege Shot fires after windup with travel time', shell.saw('siegeFire') === 1 && !shell.struck());
check('shell strikes', shell.wait(0.45).struck() > 0);
check('Tracked Charge crosses the gap', carMove(id, [0, 1], { gap: 12 }).struck() > 0);
const mine = carMove(id, [0, -1], { gap: 25 });
const mines = () => minesOf(mine.a, mine.world);
check('three mines deployed', mines().length === 3);
const m = mines()[0];
shootMines(mine.world, mine.b, { x: m.x - 2, y: m.y, z: m.z }, { x: m.x + 2, y: m.y, z: m.z });
mine.wait(0.05);
check('mine can be shot', mines().length === 2);
mine.wait(13);
check('others expire', !mines().length);
const side = carMove(id, [1, 0], { gap: 0, x: -11 });
check('coaxial burst tracks a flank', side.saw('coaxRound') > 8 && side.struck() > 0);
const tank = carMove(id, [0, 0], { gap: 14, seconds: 0.52,
  before: ({ a }) => Object.assign(a.body, { grounded: false, y: 2 }) });
const blow = (f, vz) => f.takeHit({ from: null, heavy: true, stop: 0, vx: 0, vy: 9, vz, damage: 10 });
const armor = tank.a.armor;
blow(tank.a, -10);
check('Fortress Mode resists frontal hits', tank.a.tactic.on === 'fortress_mode' && tank.a.armor > armor - 10);
blow(tank.a, 10);
check('Fortress Mode breaks from behind', !tank.a.tactic.on);
const fist = meet(id).combo('heavy', 'heavy', 0.8);
check('Artillery Fist', fist.swings().includes('artillery_fist') && fist.struck() > 25);
const slam = meet(id).tap(0, 'heavy', 0.2).down(0, 'heavy').wait(0.75).up(0, 'heavy').wait(0.9);
check('Bunker Buster', slam.swings().includes('bunker_buster') && slam.struck() > 25 && slam.struck() <= 40);
const tread = meet(id).combo('dash', 'heavy', 1);
check('Tank Tread', tread.swings().includes('tank_tread') && tread.struck() > 0);
const grab = meet(id).combo('light', 'light', 'heavy', 'heavy', 1.8);
check('Shell Grab catches and throws under cap', grab.saw('grabbed') && grab.struck() === 40 && !grab.b.tie.kind);
const wall = meet(id, { gap: 8 }).down(0, 'light').wait(0.31);
check('Iron Wall', wall.swings().includes('iron_wall'));
wall.a.takeHit({ from: wall.b, heavy: true, stop: 0, vx: 0, vy: 6, vz: -10, damage: 5 });
check('perfect brace opens a counter window', wall.a.state === 'ok' && wall.b.openUntil > wall.world.time);
const roll = useSuper(id, { form: CAR, gap: 26 });
check('Rolling Barrage', roll.saw('siegeFire') === 4 && roll.saw('coaxRound') > 8 && roll.struck() >= 30);
const pods = useSuper(id, { gap: 8 });
check('Total Suppression fires six marked rockets', pods.saw('batteryMark') === 6 && pods.struck() >= 30,
  say(pods.struck()));
ultimate(id, CAR, 'opzero', { gap: 20 });
ultimate(id, BOT, 'firingline', { gap: 12 });
const firing = meet(id, { gap: 12 }).charge().tap(0, 'ultimate').wait(0.5);
blow(firing.a, 10);
check('a rear hit interrupts the barrage', !firing.a.super.on);
report.finish();
