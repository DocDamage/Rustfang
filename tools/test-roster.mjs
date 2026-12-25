// Checks every other fighter's own combos, supers, ultimates and finishers against the plan.
import { createReport } from './harness.mjs';
import { launch } from '../src/weapons/shots.js';
import { BOT, CAR, meet, mostFor, near, say, useSuper, useUltimate } from './roster-kit.mjs';

const report = createReport('roster');

/** Damage done to the foe by blows alone. */
const dealt = (ring) => ring.struck();

function finisher(id, way) {
  const ring = meet(id, { gap: 2.6 });
  ring.b.armor = 5;
  ring.tap(0, 'finisher');
  const began = ring.world.time;
  ring.wait(2.4);
  const death = ring.seen.killed?.[0];
  report.check(`${id}: the finisher kills`, Boolean(death?.data.finished) && death.data.way === way, death?.data.way);
  const time = death ? death.at - began : 0;
  report.check(`${id}: in about two seconds`, time > 1.3 && time < 2.1, say(time));
  const cut = meet(id, { gap: 2.6 });
  cut.b.armor = 5;
  cut.tap(0, 'finisher').wait(0.6);
  cut.a.takeHit({ from: null, damage: 5, vx: 9, vy: 6, vz: 0, heavy: true, stop: 0, time: cut.world.time });
  cut.wait(1);
  report.check(`${id}: hitting them sets the victim free`, cut.b.alive && !cut.b.tie.kind);
}

/** An ultimate from half a second of warning to the end, for the most it may do and no more. */
function ultimate(id, form, kind, options = {}, seconds = 5) {
  const ring = useUltimate(id, { form, ...options }, seconds);
  const { ultimate: asked, ultGo: went, ultEnd: ended } = ring.seen;
  report.check(`${id}: ${kind} starts`, asked?.[0].data.kind === kind);
  report.check(`${id}: ${kind} warns for half a second`, went && near(went[0].at - asked[0].at, 0.5, 0.03));
  report.check(`${id}: ${kind} is over within four seconds`, ended && ended[0].at - went[0].at <= 4.05,
    ended ? say(ended[0].at - went[0].at) : 'never');
  const most = mostFor(ring.b);
  report.check(`${id}: ${kind} does up to ${say(most)}`, dealt(ring) > most * 0.45 && dealt(ring) <= most + 0.5,
    say(dealt(ring)));
  return ring;
}

function sawtooth() {
  const id = 'sawtooth';
  const paper = meet(id).combo('light', 'light', 'light', 'light', 'light', 0.05, 'heavy', 0.4);
  report.check('sawtooth: Paper Shredder', paper.swings().join() === 'jab,cross,hook,rushEnder,shred,paperShredder',
    paper.swings().join());
  report.check('sawtooth: and it all lands, capped at 40', dealt(paper) > 30 && dealt(paper) <= 40, say(dealt(paper)));
  const rope = meet(id, { gap: 2.5 });
  rope.tap(0, 'jump', 0.12).tap(0, 'light', 0.05).tap(0, 'transform', 0.08).tap(0, 'light', 0.6);
  report.check('sawtooth: Skip Rope', rope.swings().join() === 'airJab,skipRope' && rope.a.form === BOT,
    rope.swings().join());
  const saw = useSuper(id, { form: CAR, gap: 30 });
  report.check('sawtooth: the ripsaw does 30', near(dealt(saw), 30), say(dealt(saw)));
  const corner = meet(id, { form: CAR, gap: 30 }).charge();
  corner.b.body.x = 26; // round the corner of a building
  corner.b.body.z = 0;
  corner.tap(0, 'super').wait(4);
  report.check('sawtooth: and it ricochets', corner.saw('sawBounce') > 0, corner.saw('sawBounce'));
  const spin = useSuper(id, { gap: 8 });
  report.check('sawtooth: the cyclone does 35', near(dealt(spin), 35), say(dealt(spin)));
  ultimate(id, CAR, 'buzzsaw', { gap: 34 });
  const four = ultimate(id, BOT, 'cuts', { gap: 16 });
  report.check('sawtooth: every cut lands at once', four.saw('cutsLand') === 1 && four.saw('flicker') === 2);
  finisher(id, 'halves');
}

function pallbearer() {
  const id = 'pallbearer';
  const rites = meet(id).combo('heavy', 0.42, 'heavy', 0.8);
  report.check('pallbearer: Last Rites after a pause', rites.swings().join() === 'straight,lastRites',
    rites.swings().join());
  const quick = meet(id).combo('heavy', 0.1, 'heavy', 0.6);
  report.check('pallbearer: but not without one', !quick.swings().includes('lastRites'), quick.swings().join());
  const behind = meet(id).combo('light', 'light', 0.05, 'dash', 0.05, 'heavy', 0.12);
  report.check('pallbearer: Behind You', behind.swings().join() === 'jab,cross,behindYou', behind.swings().join());
  report.check('pallbearer: from the far side', behind.saw('vanish') === 1 && behind.a.body.z > behind.b.body.z,
    say(behind.a.body.z - behind.b.body.z));
  behind.wait(0.5);
  report.check('pallbearer: and it lands', dealt(behind) > 24, say(dealt(behind)));
  const box = useSuper(id, { form: CAR, gap: 34 });
  report.check('pallbearer: coffin and ghosts do 35', near(dealt(box), 35), say(dealt(box)));
  report.check('pallbearer: three of them', box.saw('ghostBite') === 3, box.saw('ghostBite'));
  const reap = meet(id, { gap: 6 }).charge();
  reap.a.armor = 40;
  const { armor } = reap.a;
  reap.a.hurtAt = reap.world.time; // so that none of it is his own mending
  reap.tap(0, 'super').wait(1.4);
  report.check('pallbearer: the scythe does 35', near(dealt(reap), 35), say(dealt(reap)));
  report.check('pallbearer: and puts 45 armor back', near(reap.a.armor, armor + 45, 1), say(reap.a.armor));
  ultimate(id, CAR, 'procession', { gap: 30 });
  ultimate(id, BOT, 'grave', { gap: 14 });
  const out = meet(id, { gap: 14 }).charge();
  out.tap(0, 'ultimate');
  out.b.body.z += 18;
  out.wait(3);
  report.check('pallbearer: off the grave in time', out.struck() === 0, say(out.struck()));
  finisher(id, 'boxed');
}

function gallows() {
  const id = 'gallows';
  const gang = meet(id).combo('heavy', 'light', 'light', 'heavy', 0.8);
  report.check('gallows: Chain Gang', gang.swings().join() === 'straight,chainWhip,chainBack,chainGang',
    gang.swings().join());
  const repo = meet(id, { gap: 4 }).combo('light', 0.1);
  repo.tap(0, 'heavy').wait(0.28);
  repo.down(0, 'heavy').wait(0.5).up(0, 'heavy').wait(0.75);
  report.check('gallows: Repossession', repo.swings().join() === 'jab,guardBreak,groundSlam,repossession',
    repo.swings().join());
  report.check('gallows: and they end up behind him', repo.b.body.z < repo.a.body.z,
    say(repo.b.body.z - repo.a.body.z));
  const pull = useSuper(id, { form: CAR, gap: 22 });
  report.check('gallows: the chain does 35', near(dealt(pull), 35), say(dealt(pull)));
  report.check('gallows: caught once', pull.saw('hooked') === 1);
  report.check('gallows: and they are free', !pull.b.tie.kind && !pull.a.tie.kind && pull.b.state !== 'held',
    pull.b.state);
  const spin = useSuper(id, { gap: 7 });
  report.check('gallows: the carousel does 40', near(dealt(spin), 40), say(dealt(spin)));
  const broken = meet(id, { gap: 5 }).charge();
  broken.tap(0, 'super').wait(0.4);
  const held = broken.a.tie.kind === 'whirl';
  broken.a.takeHit({ from: null, damage: 5, vx: 9, vy: 9, vz: 0, heavy: true, stop: 0 });
  broken.wait(0.1);
  report.check('gallows: hitting him sets them free', held && broken.b.state !== 'held' && !broken.b.tie.kind,
    `${held} ${broken.b.state}`);
  ultimate(id, CAR, 'impound', { gap: 20 });
  ultimate(id, BOT, 'wrecking', { gap: 7 });
  finisher(id, 'cube');
}

function guttermaw() {
  const id = 'guttermaw';
  const held = meet(id, { gap: 2.6 });
  held.down(0, 'light').wait(0.9);
  const ground = dealt(held);
  held.up(0, 'light').tap(0, 'heavy').wait(0.6);
  report.check('guttermaw: Garbage Disposal', held.swings().join() === 'jab,grind,garbageDisposal',
    held.swings().join());
  report.check('guttermaw: the brushes keep biting, inside the limit', ground > 12 && dealt(held) <= 40,
    `${say(ground)} ${say(dealt(held))}`);
  const bulk = meet(id).combo('light', 'light', 'heavy', 0.12, 'heavy', 0.6);
  report.check('guttermaw: Bulk Pickup', bulk.swings().join() === 'jab,cross,uppercut,bulkPickup',
    bulk.swings().join());
  report.check('guttermaw: brings them back down', dealt(bulk) > 30 && dealt(bulk) <= 40, say(dealt(bulk)));
  const plain = useSuper(id, { form: CAR, gap: 24 });
  report.check('guttermaw: an empty load does 35', near(dealt(plain), 35), say(dealt(plain)));
  const fed = meet(id, { form: CAR, gap: 26 }).charge();
  fed.tap(0, 'super');
  for (let i = 0; i < 4; i++) {
    launch(fed.world, fed.b, 'homing', { x: 0, y: 2, z: fed.b.body.z - 3 }, { x: 0, y: 0, z: -1, target: fed.a });
    fed.wait(0.12);
  }
  const before = fed.a.armor;
  fed.wait(3);
  report.check('guttermaw: swallows what is fired at him', fed.saw('swallowed') === 4 && fed.a.armor >= before,
    fed.saw('swallowed'));
  report.check('guttermaw: and sends back 45', near(dealt(fed), 45), say(dealt(fed)));
  const whirl = useSuper(id, { gap: 13 });
  report.check('guttermaw: the vortex does 35', near(dealt(whirl), 35), say(dealt(whirl)));
  ultimate(id, CAR, 'cleaning', { gap: 20 });
  const eaten = ultimate(id, BOT, 'swallow', { gap: 14 });
  report.check('guttermaw: swallowed whole', eaten.saw('gulped') === 1);
  finisher(id, 'eaten');
}

function greasetrap() {
  const id = 'greasetrap';
  const pound = meet(id).combo('heavy', 'heavy', 'heavy', 0.8);
  report.check('greasetrap: Tenderize', pound.swings().join() === 'straight,poundTwo,tenderize', pound.swings().join());
  report.check('greasetrap: all three land, inside the limit', dealt(pound) > 35 && dealt(pound) <= 40,
    say(dealt(pound)));
  const order = meet(id).combo('light', 'heavy', 0.1, 'jump', 0.16, 'heavy', 0.8);
  report.check('greasetrap: Order Up', order.swings().join() === 'jab,guardBreak,orderUp', order.swings().join());
  report.check('greasetrap: served', dealt(order) > 25 && dealt(order) <= 40, say(dealt(order)));
  const pot = useSuper(id, { form: CAR, gap: 30 });
  report.check('greasetrap: the cooker does 45', near(dealt(pot), 45), say(dealt(pot)));
  report.check('greasetrap: and bounces on the way', pot.saw('cookerBounce') > 0, pot.saw('cookerBounce'));
  const fire = useSuper(id, { gap: 8 });
  report.check('greasetrap: the grease fire does 45', near(dealt(fire), 45), say(dealt(fire)));
  const side = meet(id, { gap: 8 }).charge();
  side.b.body.x += 9;
  side.tap(0, 'super').wait(1.6);
  report.check('greasetrap: but only in front', dealt(side) === 0, say(dealt(side)));
  ultimate(id, CAR, 'dinner', { gap: 30, wait: 5 });
  const plate = ultimate(id, BOT, 'special', { gap: 14 });
  report.check('greasetrap: comes back down', plate.a.body.y < 2 && plate.a.super.on === '', say(plate.a.body.y));
  finisher(id, 'served');
}

for (const run of [sawtooth, pallbearer, gallows, guttermaw, greasetrap]) run();
report.finish();
