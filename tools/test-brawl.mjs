// Checks the rules of Stage 3 against the plan: walls and floors, chases, falling fights, and things in hand.
import { BOT, CAR } from '../src/core/fighter.js';
import { placeFighter } from '../src/core/sim.js';
import { HEAVY, PROPS } from '../src/config/props.js';
import { startClimb } from '../src/robots/climb.js';
import { createReport } from './harness.mjs';
import { createRing } from './ring.mjs';

const report = createReport('brawl');
const PLENTY = 500;
const say = (value) => value.toFixed(1);
const near = (value, want, room = 0.6) => Math.abs(value - want) <= room;

/** Two fighters at chosen spots, facing each other, with armor to spare. Counts every event by name. */
function meet(ax, az, bx, bz, options = {}) {
  const ring = createRing(options);
  const { world, a, b, cmds } = ring;
  const yaw = Math.atan2(bx - ax, bz - az);
  placeFighter(world, a, ax, undefined, az, yaw);
  placeFighter(world, b, bx, undefined, bz, yaw + Math.PI);
  cmds[0].aimYaw = yaw;
  cmds[1].aimYaw = yaw + Math.PI;
  if (!options.mortal) a.armor = b.armor = PLENTY;
  const seen = {};
  const { emit } = world.events;
  world.events.emit = (name, data) => {
    (seen[name] ??= []).push({ at: world.time, data });
    emit.call(world.events, name, data);
  };
  const from = [a.armor, b.armor];
  return Object.assign(ring, {
    seen, saw: (name) => seen[name]?.length ?? 0, hurtA: () => from[0] - a.armor, hurtB: () => from[1] - b.armor,
  });
}

const throwB = (ring, damage, vx, vy, vz) => ring.b.takeHit({ from: ring.a, damage, vx, vy, vz, heavy: true, stop: 0.1,
  time: ring.world.time });

// Fights that travel.
{
  const ring = meet(-3.5, 19, -6.4, 19);
  ring.down(0, 'heavy').wait(1.1).up(0, 'heavy').wait(2.5);
  report.check('a charged blow sends its victim through a wall', ring.saw('wallBreak') > 0);
  report.check('10 for each wall, and two walls at most', ring.saw('wallBreak') <= 2
    && ring.seen.wallBreak.every(({ data }) => data.damage <= 10), `${ring.saw('wallBreak')} walls`);
  report.check('one combo, walls included, does 40 at most', ring.hurtB() <= 40.01, say(ring.hurtB()));
  report.check('the room behind it is opened, and only then', ring.world.ruin.hulls.list.some((h) =>
    h.storeys.some((s) => s.open)) && ring.saw('roomOpen') <= 3, `${ring.saw('roomOpen')} rooms`);
}
{
  const ring = meet(-3.5, 19, -6.4, 19);
  ring.down(0, 'heavy').wait(1.1).up(0, 'heavy').wait(0.35).tap(0, 'dash', 1.4);
  report.check('a dash after a launch catches up and hits', ring.saw('chase') === 1 && ring.saw('caught') === 1
    && ring.saw('hit') >= 2);
}
{
  const ring = meet(-3.5, 19, -6.4, 19);
  ring.down(0, 'heavy').wait(1.1).up(0, 'heavy').wait(0.35).tap(0, 'transform', 0.6);
  report.check('a flip after a launch gives chase as a car', ring.saw('chase') === 1 && ring.a.form === CAR);
}
{
  const ring = meet(-3.5, 19, -6.4, 19);
  ring.down(0, 'heavy').wait(1.1).up(0, 'heavy').wait(1.1).tap(0, 'dash', 0.4);
  report.check('0.6 seconds later the chance has gone', ring.saw('chase') === 0);
}
{
  const ring = meet(-20, 19, -20, 16);
  Object.assign(ring.b.body, { y: 38, grounded: false });
  Object.assign(ring.a.body, { y: 40, grounded: false });
  throwB(ring, 15, 0, -46, -6);
  ring.wait(3);
  report.check('a spike goes through floors, three at most', ring.saw('floorBreak') >= 2 && ring.saw('floorBreak') <= 3,
    `${ring.saw('floorBreak')} floors`);
}
function onWall() {
  const ring = meet(0, 18, 0, 22, { mortal: true });
  const [shape] = ring.world.ruin.hulls.list.find((h) => h.group.name === 'tower-a').shapes;
  [ring.a, ring.b].forEach((f, i) => {
    placeFighter(ring.world, f, 8, 0, 18 + i * 2.2, Math.PI / 2);
    Object.assign(f.body, { y: 24, x: 9 - 1.1 });
    startClimb(f, { nx: -1, nz: 0, shape }, 0, ring.world);
    f.climb.up = 0;
    ring.cmds[i].aimYaw = Math.PI / 2;
  });
  ring.a.yaw = ring.cmds[0].aimYaw = 0;
  return ring.tap(0, 'light', 0.3);
}
{
  const ring = onWall();
  report.check('hitting a climber pulls both off the wall', ring.saw('plunge') === 1 && !ring.b.climb.active
    && ring.a.tie.kind === 'plunge');
  ring.wait(2.2);
  report.check('whoever is underneath takes the landing', ring.hurtB() > 15 && ring.hurtA() === 0, say(ring.hurtB()));
}
{
  const ring = onWall();
  ring.wait(0.15).tap(1, 'transform', 0.2);
  report.check('a flip gets out of a falling fight', !ring.b.tie.kind && ring.b.form === CAR);
}

// Everything is a weapon.
report.check('swings do 10 to 15, and the biggest throws 25', Object.values(PROPS).every((p) => p.swing >= 10
  && p.swing <= 15 && p.toss <= 25 && p.swings >= 2 && p.swings <= 5)
  && Object.values(PROPS).filter((p) => p.size >= HEAVY).every((p) => p.toss === 25));
/** Puts one thing down in front of the first fighter and has it picked up. */
function lift(kind, gap, options) {
  const ring = meet(0, 10, 0, 10 + gap, options);
  ring.world.props.clear({ x0: -14, x1: 14, z0: -6, z1: 40 });
  const item = ring.world.props.spawn(kind, 0, 0.6, 12, 0, 0, 0);
  ring.wait(0.8);
  Object.assign(item, { x: 0, z: 12 });
  placeFighter(ring.world, ring.b, 0, undefined, 10 + gap, Math.PI);
  ring.b.armor = PLENTY;
  return Object.assign(ring.tap(0, 'grab', 0.15), { item });
}
{
  const ring = lift('door', 4);
  report.check('grab picks up what is in front', ring.a.grab.item === ring.item);
  ring.tap(0, 'light', 0.6);
  report.check('a swing with it does what it says', near(ring.hurtB(), PROPS.door.swing), say(ring.hurtB()));
  for (let i = 0; i < 9 && ring.a.grab.item; i++) ring.tap(0, 'light', 1.2);
  const swings = ring.seen.propSwing.length;
  report.check('it breaks after three to five', !ring.a.grab.item && swings >= 3 && swings <= 5, `${swings}`);
}
{
  const ring = lift('dumpster', 18);
  ring.tap(0, 'heavy', 1.6);
  report.check('a large throw does 25', near(ring.hurtB() - ring.saw('wallBreak') * 10 - ring.saw('wallSlam') * 10, 25),
    `${say(ring.hurtB())} with ${ring.saw('wallBreak') + ring.saw('wallSlam')} walls`);
}
{
  const ring = lift('door', 30);
  ring.tap(0, 'transform', 0.4);
  report.check('flipping drops it', !ring.a.grab.item && ring.a.form === CAR);
}
{
  const small = meet(2.2, 50, -20, 50, { ids: ['sawtooth', 'hellblock'] });
  small.a.yaw = small.cmds[0].aimYaw = Math.PI / 2;
  small.tap(0, 'grab', 0.6);
  const large = meet(2.2, 50, -20, 50);
  large.a.yaw = large.cmds[0].aimYaw = Math.PI / 2;
  large.tap(0, 'grab', 0.3);
  report.check('Sawtooth kicks a bus, Hellblock lifts it', !small.a.grab.item && small.saw('propKnock') > 0
    && large.a.grab.item?.kind === 'bus');
}

// Grabbing cars.
const grabCar = () => meet(0, 10, 0, 14, { forms: [BOT, CAR] }).tap(0, 'grab', 0.1);
{
  const ring = grabCar();
  report.check('a car within reach can be picked up', ring.a.tie.kind === 'grab' && ring.b.state === 'held');
  let held = 0;
  ring.wait(2.4, () => { held += ring.b.state === 'held' ? 1 / 60 : 0; });
  report.check('for a second and a half at most', held < 1.5 && ring.b.state === 'ok', `${held.toFixed(2)}s`);
  placeFighter(ring.world, ring.b, 0, undefined, ring.a.body.z + 4, 0);
  ring.tap(0, 'grab', 0.2);
  report.check('and not again for five seconds', ring.a.tie.kind !== 'grab');
}
{
  const ring = grabCar();
  const before = ring.hurtB();
  ring.tap(0, 'light', 0.5);
  report.check('swinging a car hurts it for 10', near(ring.hurtB() - before, 10), say(ring.hurtB() - before));
}
{
  const ring = grabCar();
  ring.wait(0.25);
  for (let i = 0; i < 5; i++) ring.tap(1, 'transform', 0.1);
  report.check('hammering flip breaks out within a second, and staggers the holder', ring.saw('burstFree') === 1
    && ring.a.state === 'stagger' && !ring.b.tie.kind);
}
{
  const ring = grabCar();
  ring.wait(0.2);
  ring.a.takeHit({ from: null, damage: 5, vx: 9, vy: 4, vz: 0, heavy: true, stop: 0, time: ring.world.time });
  ring.wait(0.1);
  report.check('hitting the holder frees whoever is held', !ring.b.tie.kind && ring.b.state !== 'held');
}
report.finish();
