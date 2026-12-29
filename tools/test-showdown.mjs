// Checks clashes, Last Gasp, finishers, Rage and both ultimates against the plan.
import { CLASH } from '../src/config/clash.js';
import { GASP } from '../src/config/finish.js';
import { BOT, CAR } from '../src/core/fighter.js';
import { placeFighter } from '../src/core/sim.js';
import { createReport } from './harness.mjs';
import { createRing } from './ring.mjs';

const report = createReport('showdown');
const say = (value) => value.toFixed(1);
const near = (value, want, room = 0.6) => Math.abs(value - want) <= room;

/** Two fighters some way apart down the middle of the main street, with every event noted. */
function meet(gap, options = {}) {
  const ring = createRing(options);
  const { world, a, b, cmds } = ring;
  placeFighter(world, a, 0, undefined, options.z ?? 10, 0);
  placeFighter(world, b, 0, undefined, (options.z ?? 10) + gap, Math.PI);
  cmds[0].aimYaw = 0;
  cmds[1].aimYaw = Math.PI;
  const seen = {};
  const { emit } = world.events;
  world.events.emit = (name, data) => {
    (seen[name] ??= []).push({ at: world.time, data });
    emit.call(world.events, name, data);
  };
  let out = 0;
  let longest = 0;
  const { wait } = ring;
  ring.wait = (seconds, each) => wait(seconds, () => {
    out = b.alive && b.state !== 'ok' ? out + 1 / 60 : 0;
    longest = Math.max(longest, out);
    each?.();
  });
  return Object.assign(ring, { seen, saw: (name) => seen[name]?.length ?? 0, longest: () => longest,
    hurtA: () => a.def.armor - a.armor });
}
const shove = (ring, who, damage = 5) => ring[who].takeHit({ from: null, damage, vx: 9, vy: 5, vz: 0, heavy: true,
  stop: 0, time: ring.world.time });

// Clashes. Each side answers so many seconds after the signal, or not at all.
function clash(one, two, options = {}) {
  const ring = meet(options.cars ? 60 : 4, options.cars ? { forms: [CAR, CAR], z: -30 } : {});
  if (options.cars) {
    ring.cmds.forEach((cmd) => { cmd.throttle = 1; });
    ring.down(0, 'boost').down(1, 'boost');
  } else ring.down(0, 'heavy').down(1, 'heavy').wait(0.05).up(0, 'heavy').up(1, 'heavy');
  let i = 0;
  const until = (done) => { for (i = 0; i < 200 && !done(); i++) ring.wait(1 / 60); };
  until(() => ring.saw('clash'));
  ring.up(0, 'heavy').up(1, 'heavy');
  if (options.meddle) {
    ring.wait(0.15);
    shove(ring, 'b');
    return ring.wait(0.5);
  }
  if (options.early !== undefined) ring.tap(options.early, 'heavy', 0.02);
  until(() => ring.saw('clashCue'));
  const cue = ring.world.time;
  for (i = 0; i < 70; i++) {
    [one, two].forEach((at, who) => {
      if (at === null || ring.world.time - cue < at) return;
      if (ring.world.time - cue < at + 0.05) ring.down(who, 'heavy');
      else ring.up(who, 'heavy');
    });
    ring.wait(1 / 60);
  }
  return ring.wait(1.2);
}
const winner = (ring) => {
  const end = ring.seen.clashEnd?.[0].data;
  return !end ? 'nobody' : end.by === ring.a ? 'a' : end.by === ring.b ? 'b' : 'tie';
};
{
  const ring = clash(0.12, 0.24);
  const [start] = ring.seen.clash;
  const [end] = ring.seen.clashEnd;
  report.check('two heavy blows that meet lock together, and the quicker answer wins', winner(ring) === 'a');
  report.check('it is over within a second', end.at - start.at <= 1, `${(end.at - start.at).toFixed(2)}s`);
  const walls = ring.saw('wallBreak') + ring.saw('wallSlam');
  report.check('the loser takes 15 and goes through the wall', near(ring.lost() - walls * 10, 15) && walls > 0,
    `${say(ring.lost())}, ${walls} walls`);
  report.check('and is back in control within 1.5 seconds', ring.longest() <= 1.55, `${ring.longest().toFixed(2)}s`);
  report.check('winning gives 10 Rage', ring.a.rage >= 10, say(ring.a.rage));
  placeFighter(ring.world, ring.a, 0, undefined, 10, 0);
  placeFighter(ring.world, ring.b, 0, undefined, 14, Math.PI);
  ring.down(0, 'heavy').down(1, 'heavy').wait(0.05).up(0, 'heavy').up(1, 'heavy').wait(0.6);
  report.check('the same pair cannot clash again so soon', ring.saw('clash') === 1 && CLASH.rest === 10);
}
report.check('the other side can win it too', winner(clash(0.3, 0.15)) === 'b');
report.check('the same moment is a tie, and so is no answer', winner(clash(0.2, 0.2)) === 'tie'
  && winner(clash(null, null)) === 'tie');
report.check('jumping the signal costs time', winner(clash(0.1, 0.2, { early: 0 })) === 'b');
{
  const ring = clash(null, null, { meddle: true });
  report.check('anybody else can break it up', ring.saw('clashEnd') === 0 && !ring.a.tie.kind && !ring.b.tie.kind);
}
{
  const ring = clash(0.12, 0.24, { cars: true });
  report.check('boosted cars meeting head-on rear up and clash', ring.saw('clash') === 1 && winner(ring) === 'a'
    && ring.a.form === BOT);
}

// Last Gasp.
const dying = (gap = 4) => {
  const ring = meet(gap);
  ring.b.armor = 5;
  ring.b.suffer(9, ring.a);
  return ring.wait(0.3);
};
{
  const ring = dying(24);
  report.check('the first death is a Last Gasp instead', ring.b.alive && ring.b.gasp.on && ring.saw('gasp') === 1);
  ring.b.suffer(60, ring.a);
  ring.tap(1, 'transform', 0.4).tap(1, 'transform', 0.4);
  report.check('nothing kills a burning wreck early, and it can still move', ring.b.alive && ring.saw('flip') === 2);
  ring.world.bout.left += 1; // as if somebody else were still in it: a match that is over spares the winner
  placeFighter(ring.world, ring.a, ring.b.body.x + 3, undefined, ring.b.body.z, 0);
  ring.wait(GASP.time);
  report.check('time runs out and it explodes, hurting anyone close', !ring.b.alive && ring.hurtA() > 0,
    say(ring.hurtA()));
}
{
  const ring = dying();
  ring.tap(1, 'light', 0.6);
  report.check('landing a blow saves it with some armor', ring.b.alive && !ring.b.gasp.on
    && ring.b.armor === GASP.armor);
  ring.b.suffer(GASP.armor + 5, ring.a);
  ring.wait(0.1);
  report.check('and the second time is for good', !ring.b.alive);
}
{
  const ring = dying(12);
  ring.a.suffer(5, ring.b);
  ring.wait(0.2);
  report.check('fire that is still burning somebody does not count', ring.b.gasp.on);
}

// Finishers.
for (const [name, act] of [['its own button', (ring) => ring.tap(0, 'finisher', 1.9)],
  ['holding heavy', (ring) => ring.down(0, 'heavy').wait(0.4).up(0, 'heavy').wait(1.7)]]) {
  const ring = meet(4);
  ring.b.armor = 9;
  act(ring);
  report.check(`a finisher with ${name} skips Last Gasp`, !ring.b.alive && ring.saw('gasp') === 0
    && ring.seen.killed[0].data.finished && ring.world.props.items.some((item) => item.kind === 'engine'));
}
{
  const ring = meet(4);
  ring.b.armor = ring.b.def.armor * 0.17;
  ring.tap(0, 'finisher', 0.5);
  const healthy = ring.saw('finish');
  ring.b.armor = 9;
  ring.down(0, 'heavy').wait(0.06).up(0, 'heavy').wait(0.6);
  report.check('not at 15% or more, and a tap is still a heavy', healthy === 0 && ring.saw('finish') === 0
    && ring.saw('hit') === 1);
}
{
  const ring = meet(4);
  ring.b.armor = 9;
  ring.tap(0, 'finisher', 0.6);
  const began = ring.saw('finish');
  shove(ring, 'a');
  ring.wait(1.2);
  report.check('hitting whoever is finishing saves the other one', began === 1 && ring.b.alive
    && ring.b.state === 'ok');
}

// Rage.
{
  const ring = meet(4);
  ring.tap(0, 'light', 0.6);
  const damage = ring.lost();
  report.check('1 Rage for damage dealt, half for damage taken', near(ring.a.rage, damage, 0.1)
    && near(ring.b.rage, damage / 2, 0.1), `${say(ring.a.rage)} and ${say(ring.b.rage)} for ${say(damage)}`);
  const kept = ring.a.rage;
  ring.tap(0, 'transform', 0.6);
  report.check('it carries through a flip', ring.a.rage >= kept && ring.a.form === CAR);
  ring.a.rage = 60;
  ring.tap(0, 'ultimate', 0.3);
  report.check('an ultimate needs all of it', ring.saw('ultimate') === 0 && ring.saw('notReady') === 1);
}

// Ultimates.
function ultimate(gap, options) {
  const ring = meet(gap, options);
  ring.a.rage = 100;
  return ring.tap(0, 'ultimate', 0);
}
for (const [id, most] of [['hellblock', 60], ['greasetrap', 60], ['sawtooth', 60]]) {
  const ring = ultimate(9, { ids: ['hellblock', id] });
  ring.wait(1.68);
  const early = ring.lost();
  ring.wait(2.5);
  const punches = ring.saw('ultPunch');
  report.check(`Final Round on ${id}: twelve punches and ${most} at most`, punches === 12 && near(early, most),
    `${say(early)} damage`);
  report.check('  over within four seconds, and nobody out of control for long', !ring.a.super.on
    && ring.longest() <= 1.55, `${ring.longest().toFixed(2)}s`);
}
{
  const ring = ultimate(9);
  let top = 0;
  ring.wait(4, () => { top = Math.max(top, ring.b.body.y); });
  report.check('its uppercut clears the skyline', top > 45, `${say(top)} m`);
}
for (const [name, act] of [['run out of', (ring) => {
  ring.cmds[1].moveX = 1;
  ring.wait(0.25).tap(1, 'dash', 0.4);
}], ['rolled away from', (ring) => {
  ring.cmds[1].moveX = 1;
  ring.wait(0.36).tap(1, 'shield', 0.4);
}]]) {
  const ring = ultimate(9);
  act(ring);
  ring.wait(1);
  report.check(`the ring can be ${name} after a normal reaction time`, ring.lost() === 0, `${say(ring.lost())} damage`);
}
{
  const ring = ultimate(9);
  ring.wait(0.25);
  shove(ring, 'a');
  ring.wait(1.5);
  report.check('a blow during the wind-up stops it', ring.lost() === 0 && ring.a.rage >= 50 && !ring.a.super.on);
}
{
  const ring = ultimate(30, { forms: [CAR, BOT], z: -20 });
  let fastest = 0;
  ring.wait(3.2, () => {
    if (ring.a.super.on) fastest = Math.max(fastest, Math.hypot(ring.a.body.vx, ring.a.body.vz));
  });
  report.check('Hell on Wheels runs at twice top speed and ends in an explosion', ring.saw('ultEnd') === 1
    && ring.saw('blast') === 1 && near(fastest, ring.a.def.topSpeed * 2, 1), `${say(fastest)} m/s`);
  const walls = ring.saw('wallBreak') + ring.saw('wallSlam');
  // Rubble it knocks loose hurts by itself, like the walls do.
  const rubble = (ring.seen.debrisStrike ?? []).filter((e) => e.data.target === ring.b)
    .reduce((sum, e) => sum + e.data.damage, 0);
  const own = ring.lost() - walls * 10 - rubble;
  report.check('  54 damage at most, walls and rubble aside', own <= 54.1 && own >= 27,
    `${say(own)} of ${say(ring.lost())}`);
}
{
  const ring = ultimate(80, { forms: [CAR, BOT], z: 0 });
  placeFighter(ring.world, ring.b, -90, undefined, -90, 0);
  ring.a.yaw = 0.7;
  ring.wait(3.5);
  report.check('it goes straight through buildings', ring.saw('breach') + ring.saw('smashed') >= 2,
    `${ring.saw('breach')} walls, ${ring.saw('smashed')} smashed`);
}
report.finish();
