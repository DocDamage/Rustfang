// Checks every weapon, shield, super and rule of Stage 2 against the numbers in the plan.
import { WEAPONS } from '../src/config/weapons.js';
import { BOT, CAR } from '../src/core/fighter.js';
import { carry } from '../src/weapons/arms.js';
import { createReport } from './harness.mjs';
import { createRing } from './ring.mjs';

const report = createReport('fight');
const near = (value, want, room = 0.6) => Math.abs(value - want) <= room;
const say = (value) => value.toFixed(1);

for (const [form, gap] of [[BOT, 14], [CAR, 14]]) {
  for (const [id, want, wait] of [['homing', 12, 1.2], ['fire', 20, 1.2], ['power', 40, 1.2], ['ricochet', 25, 2.5],
    ['lightning', 15, 0.6]]) {
    const ring = createRing({ gap, forms: [form, BOT] }).give('a', id);
    ring.tap(0, 'fire', wait);
    report.check(`${WEAPONS[id].name} from a ${form}`, near(ring.lost(), want), `${say(ring.lost())} damage`);
  }
}
{
  const ring = createRing({ gap: 12 }).give('a', 'napalm');
  ring.tap(0, 'fire', 0.9);
  const early = ring.lost();
  ring.wait(6);
  report.check('napalm burns for 20 over four seconds', near(ring.lost(), 20, 2) && early < 9,
    `${say(early)} at first, ${say(ring.lost())} in all`);
}
{
  const ring = createRing({ gap: 12 });
  ring.down(0, 'gun').wait(1);
  const rate = ring.times('bullet');
  ring.wait(3.95);
  const cool = ring.a.arms.hot;
  ring.wait(0.2);
  const hot = ring.a.arms.hot;
  ring.up(0, 'gun').wait(1.8);
  const still = ring.a.arms.hot;
  ring.wait(0.3);
  report.check('guns fire six a second', near(rate, 6, 1), `${rate}`);
  report.check('guns overheat after five seconds and cool in two', !cool && hot && still && !ring.a.arms.hot);
}
{
  const ring = createRing({ gap: 14 }).give('a', 'power');
  ring.tap(0, 'fire', 0).wait(0.02).tap(1, 'shield', 1);
  report.check('a shield stops a missile', ring.lost() === 0, `${say(ring.lost())} damage`);
}
{
  const ring = createRing({ gap: 30 }).give('a', 'homing');
  ring.tap(0, 'fire', 0);
  ring.wait(3, () => {
    const s = ring.world.shots.find((shot) => shot.life > 0 && shot.by === ring.a);
    if (s && Math.hypot(s.x - ring.b.body.x, s.z - ring.b.body.z) < 6.5 && !(ring.cmds[1].held)) ring.down(1, 'shield');
  });
  const back = ring.a.def.armor - ring.a.armor;
  report.check('raised at the last moment it throws the missile back', ring.times('reflect') === 1 && near(back, 12)
    && ring.lost() === 0, `${back} to the thrower`);
}
{
  const ring = createRing({ gap: 14 }).give('a', 'lightning');
  ring.down(1, 'shield').wait(0.1).tap(0, 'fire', 0.3);
  report.check('lightning ignores shields', near(ring.lost(), 15), say(ring.lost()));
  const far = createRing({ gap: 29 }).give('a', 'lightning');
  far.tap(0, 'fire', 0.5);
  report.check('lightning stops at 25 metres', far.lost() === 0);
}
{
  const ring = createRing({ gap: 3 });
  const before = ring.b.turbo.value;
  ring.down(1, 'shield').wait(0.3).tap(0, 'light', 0.18);
  report.check('a shield costs 25 and stops a light blow', ring.lost() === 0 && ring.times('blocked') === 1
    && near(before - ring.b.turbo.value, 25, 3), `${say(before - ring.b.turbo.value)} turbo`);
  const late = createRing({ gap: 3 });
  late.b.shield.until = late.world.time + 0.6;
  late.tap(0, 'heavy', 0.6);
  report.check('a heavy blow breaks a shield', late.times('shattered') === 1 && late.lost() > 0, say(late.lost()));
}
{
  const ring = createRing({ gap: 3 });
  ring.tap(0, 'light', 0.12).tap(0, 'light', 0.08);
  const caught = ring.b.state !== 'ok';
  const before = ring.b.turbo.value;
  ring.tap(1, 'shield', 0.05);
  report.check('shield during a combo breaks out for 50', caught && ring.times('break') === 1 && ring.b.state === 'ok'
    && near(before - ring.b.turbo.value, 50, 3), `${say(before - ring.b.turbo.value)} turbo`);
}
{
  const ring = createRing({ gap: 26, forms: [BOT, CAR] }).give('a', 'fire');
  ring.tap(0, 'fire', 0);
  ring.wait(1.2, () => {
    const s = ring.world.shots.find((shot) => shot.life > 0);
    if (s && Math.hypot(s.x - ring.b.body.x, s.z - ring.b.body.z) < 7 && !ring.cmds[1].held) ring.down(1, 'transform');
  });
  report.check('a flip timed against a shot halves it', near(ring.lost(), 10, 1), say(ring.lost()));
}
{
  const ring = createRing({ gap: 40 }).give('a', 'homing').give('b', 'mine');
  ring.b.yaw = 0; // driving away from the thrower
  ring.tap(1, 'fire', 0.8).tap(0, 'fire', 1.5);
  report.check('a mine catches a missile', ring.times('intercept') === 1 && ring.lost() === 0);
  const own = createRing({ gap: 5 }).give('a', 'mine');
  own.a.yaw = Math.PI;
  own.a.body.z -= 7;
  own.tap(0, 'fire', 0.9).tap(0, 'fire', 0.3);
  report.check('a mine is set off with the same button', own.lost() > 10, say(own.lost()));
}
for (const [form, name, want, gap] of [[CAR, 'nitro charge', 40, 26], [BOT, 'piston rush', 45, 9]]) {
  const ring = createRing({ gap, forms: [form, BOT] });
  ring.a.super.charge = 1;
  let out = 0;
  ring.tap(0, 'super', 0).wait(2.2, () => { out = Math.max(out, ring.struck()); });
  report.check(`super: ${name}`, near(out, want), `${say(out)} damage`);
  report.check(`super: ${name} empties the meter`, ring.a.super.charge < 0.2);
}
{
  const ring = createRing({ gap: 60 });
  ring.wait(14.5);
  const early = ring.a.super.charge;
  ring.wait(0.7);
  report.check("Hellblock's super takes 15 seconds", early < 1 && ring.a.super.charge >= 1);
}
for (const boost of [false, true]) {
  const ring = createRing({ gap: 44, forms: [CAR, BOT] });
  ring.cmds[0].throttle = 1;
  if (boost) ring.down(0, 'boost');
  let down = 0;
  ring.wait(3.2, () => {
    if (ring.lost() > 0) Object.assign(ring.cmds[0], { throttle: 0, brake: 1, held: 0 });
    if (ring.b.state === 'down') down += 1 / 60;
  });
  const ok = ring.struck() >= 10 && ring.struck() <= 30 && (!boost || near(down, 1, 0.15));
  report.check(boost ? 'a boosted ram floors a robot for a second' : 'a ram does 10 to 30', ok,
    `${say(ring.struck())} damage, down ${down.toFixed(2)}s`);
}
{
  const ring = createRing({ gap: 3.4, forms: [BOT, CAR] });
  let high = 0;
  ring.tap(0, 'heavy', 0).wait(1.2, () => { high = Math.max(high, ring.b.body.y); });
  report.check('a heavy blow launches a car', high > 2.5, `${say(high)} m`);
}
{
  const ring = createRing({ gap: 3 });
  let longest = 0;
  let since = 0;
  ring.b.armor = 1e6;
  for (let i = 0; i < 60; i++) {
    ring.tap(0, i % 4 === 3 ? 'heavy' : 'light', 0.06);
    ring.wait(1 / 60);
    since = ring.b.state === 'ok' ? 0 : since + 7 / 60;
    longest = Math.max(longest, since);
  }
  report.check('nobody loses control for more than 1.5 seconds', longest <= 1.6, `${longest.toFixed(2)}s`);
}
{
  const { a, pickups } = createRing({ gap: 50 });
  const took = ['homing', 'fire', 'power', 'mine'].map((id) => carry(a, id));
  report.check('three kinds of weapon at once', took.join() === 'true,true,true,false');
  const health = pickups.filter((p) => p.health);
  report.check('four health pickups in the city', health.length === 4);
}
{
  const ring = createRing({ gap: 50 });
  const p = ring.pickups.find((item) => item.health);
  ring.world.pickups.push(p);
  ring.a.armor = 40;
  Object.assign(ring.a.body, { x: p.x, z: p.z });
  ring.wait(0.1);
  const healed = ring.a.armor;
  ring.a.body.x += 12;
  ring.wait(24.5);
  const gone = p.wait > 0;
  ring.wait(0.8);
  report.check('health gives 120 and is back after 25 seconds', near(healed, 160, 1) && gone && p.wait <= 0,
    `${healed - 40}`);
}
report.finish();
