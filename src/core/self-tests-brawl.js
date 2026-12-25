// Quick checks of the brawl: walls and floors, things in hand, clashes, Last Gasp, finishers and ultimates.
import { ULTIMATES } from '../config/ultimates.js';
import { ACT } from './input/actions.js';
import { pair } from './self-tests-fight.js';
import { placeFighter } from './sim.js';

const lostBy = (f) => f.def.armor - f.armor;

/** Two robots a few steps apart, and a count of everything that happens. */
function fight(gap, x = 0, z = 0) {
  const ring = pair(gap);
  const { world, cmds, fighters: [a, b] } = ring;
  placeFighter(world, a, x, undefined, z - gap / 2, 0);
  placeFighter(world, b, x, undefined, z + gap / 2, Math.PI);
  const count = {};
  for (const name of ['wallBreak', 'floorBreak', 'clash', 'clashEnd', 'gasp', 'saved', 'killed']) {
    world.events.on(name, () => { count[name] = (count[name] ?? 0) + 1; });
  }
  const blow = (damage, vx, vy, vz) => b.takeHit({ from: a, damage, vx, vy, vz, heavy: true, stop: 0.05,
    time: world.time });
  return { ...ring, a, b, count, blow, cmds };
}

function walls() {
  const { a, b, count, blow, press } = fight(3, -6.4, 19);
  b.armor = 90;
  blow(5, -60, 6, 0);
  press(0, 'gun', 100);
  const { wallBreak = 0 } = count;
  return { pass: a.alive && wallBreak >= 1 && wallBreak <= 2 && b.state === 'ok', detail: `${wallBreak} walls` };
}

function floors() {
  const { b, count, blow, press } = fight(3, -20, 19);
  Object.assign(b.body, { y: 38, grounded: false });
  blow(5, 0, -46, 0);
  press(0, 'gun', 130);
  const { floorBreak = 0 } = count;
  return { pass: floorBreak >= 1 && floorBreak <= 3, detail: `${floorBreak} floors` };
}

function throwing() {
  const { world, a, b, press } = fight(16);
  world.props.clear({ x0: -14, x1: 14, z0: -20, z1: 20 });
  const item = world.props.spawn('dumpster', 0, 0.6, a.body.z + 2, 0, 0, 0);
  press(0, 'grab', 20);
  const held = a.grab.item === item;
  press(0, 'heavy', 90);
  return { pass: held && !a.grab.item && lostBy(b) >= 24, detail: `${lostBy(b).toFixed(0)} damage` };
}

function clash() {
  const { cmds, count, b, press } = fight(4);
  cmds[1].pressed |= ACT.heavy;
  press(0, 'heavy', 36);
  for (let i = 0; i < 12; i++) press(0, 'heavy', 5);
  return { pass: count.clash === 1 && count.clashEnd === 1 && lostBy(b) >= 15, detail: `${count.clash ?? 0} clash` };
}

function lastGasp() {
  const { a, b, count, press } = fight(4);
  b.armor = 5;
  b.suffer(9, a);
  press(1, 'light', 40);
  return { pass: count.gasp === 1 && count.saved === 1 && b.alive, detail: `${b.armor.toFixed(0)} armor left` };
}

function finisher() {
  const { b, count, press } = fight(4);
  b.armor = 9;
  press(0, 'finisher', 120);
  return { pass: !b.alive && !count.gasp && count.killed === 1, detail: b.alive ? 'still alive' : 'finished' };
}

function finalRound(leave) {
  const { a, b, cmds, count, press } = fight(9);
  a.rage = 100;
  if (leave) cmds[1].moveX = 1;
  press(0, 'ultimate', 18);
  if (leave) press(1, 'dash', 1);
  let most = 0;
  for (let i = 0; i < 90; i++) {
    press(0, 'gun', 1);
    if (!count.wallBreak) most = Math.max(most, lostBy(b));
  }
  const want = leave ? 0 : Math.min(b.def.armor * ULTIMATES.share, ULTIMATES.most);
  return { pass: Math.abs(most - want) < 0.6, detail: `${most.toFixed(0)} damage` };
}

export const brawlTests = () => ({
  throughWalls: walls(),
  throughFloors: floors(),
  throwDumpster: throwing(),
  clash: clash(),
  lastGasp: lastGasp(),
  finisher: finisher(),
  finalRound: finalRound(false),
  ringEscape: finalRound(true),
});
