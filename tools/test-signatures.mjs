// Exercise the real owner and shared fittings for each signature.
import assert from 'node:assert/strict';
import { createCrew } from '../src/ai/crew.js';
import { trySign } from '../src/ai/signature.js';
import { unstick } from '../src/ai/unstick.js';
import { createLocker } from '../src/build/locker.js';
import { breakSign } from '../src/combat/loss.js';
import { salvage } from '../src/combat/salvage.js';
import { FIGHTER_IDS } from '../src/config/fighters.js';
import { PART_IDS, PARTS } from '../src/config/parts.js';
import { KIT } from '../src/config/paint.js';
import { SIGN_PARTS, signOf, SOCKETS } from '../src/config/signature.js';
import { ACT } from '../src/core/input/actions.js';
import { tickReturns } from '../src/core/comeback.js';
import { shapeBody } from '../src/core/fighter.js';
import { fitKit } from '../src/garage/fit.js';
import { SIGN_MODELS } from '../src/garage/signature.js';
import { BULL_DOJO } from '../src/signature/hellblock/bull-dojo.js';
import { pressSignature, runSignature, signBlock } from '../src/signature/signature.js';
import { loadLook } from '../src/vehicles/roster.js';
import { createRun, lonelyDummy } from './harness.mjs';

assert.equal(Object.keys(SIGN_PARTS).length, 36);
assert.equal(PART_IDS.length, 24);
let stored;
const store = { recall: () => stored, remember: (key, state) => { stored = structuredClone(state); } };
const locker = createLocker(store);
let pairs = 0;
let calls = 0;

for (const owner of FIGHTER_IDS) {
  const { model } = await loadLook(owner);
  const build = locker.build(owner);
  locker.put(owner, { ...build, sign: 'discipline' });
  assert.equal(locker.build(owner).sign, 'crest');
  for (let i = 0; i < 6; i++) locker.finish(owner);
  locker.put(owner, { ...build, sign: 'discipline' });
  assert.equal(createLocker(store).build(owner).sign, 'discipline');
  locker.choose(owner, 1);
  assert.equal(locker.build(owner).sign, 'crest');
  locker.put(owner, { ...build, sign: 'oni_kabuto' });
  assert.equal(locker.build(owner).sign, 'crest');

  for (const socket of SOCKETS) {
    const { id } = signOf(owner, socket);
    assert.equal(locker.earn(id), false);
    const { f, world } = createRun({ id: owner });
    f.signed = socket;
    let broken;
    world.events.on('signLost', ({ item }) => { broken = item; });
    breakSign(f, socket, null, world);
    assert.equal(signBlock(f, world.time), 'lost');
    const other = createRun({ id: owner === 'hellblock' ? 'gallows' : 'hellblock' });
    breakSign(other.f, socket, null, other.world);
    assert.equal(salvage(other.f, broken, other.world), false);
    assert.equal(salvage(f, broken, world), true);
    assert.equal(f.loss.sign[socket], false);
    const paint = { ...f.paint, main: 'mint' };
    Object.assign(f, { alive: false, backAt: 0, lives: 2, paint });
    tickReturns(world);
    assert.equal(f.signed, socket);
    assert.equal(f.paint, paint);
    assert.equal(f.alive, true);

    for (const shared of PART_IDS) {
      const kit = fitKit(owner, model.parts, { [PARTS[shared].slot]: shared });
      const group = kit.groups.find(({ key }) => key === owner + '/' + id);
      assert.ok(group.list.some((piece) => piece.breaks));
      assert.ok(group.list.some((piece) => piece.when === 'lost'));
      assert.ok(group.list.some((piece) => piece.work));
      assert.ok(kit.pieces.length <= KIT.bones);
      assert.ok(group.list.every((p) => p.host >= 0 || (p.car && p.bot && p.bone)));
      pairs++;
    }
  }
}

// Faultline has to reach the rival after Tombhaul plants his feet.
{
  const run = createRun({ id: 'tombhaul', x: 0, z: 0, yaw: 0 });
  const { f, world } = run;
  f.signed = 'relic';
  f.body.grounded = true;
  const [brain] = createCrew(world, [f], 1).brains;
  brain.target = lonelyDummy(run, 0, 9, 0);
  world.rng.next = () => 0; // Take every available opening.
  brain.target.body.vz = 20;
  assert.equal(trySign(brain, world), false);
  brain.target.body.vz = 0;
  assert.equal(trySign(brain, world), true);
}

// A charge needs a clear lane and owns the steering until it releases.
{
  const run = createRun({ x: 0, z: 0, yaw: 0 });
  const { world, f } = run;
  const t = lonelyDummy(run, 0, 13, 0);
  t.body.grounded = f.body.grounded = true;
  f.signed = 'discipline';
  const attempt = () => BULL_DOJO.bot.seize({ f, t, gap: 13, off: 0, world });
  assert.ok(attempt() > 0);
  t.body.y = 6;
  assert.equal(attempt(), null, 'do not launch at a different elevation');
  t.body.y = 0;
  t.body.x = f.body.x = 16; // The north-east tower blocks the lane.
  assert.equal(attempt(), null, 'do not launch through a wall');
  t.body.x = f.body.x = 0;

  const [brain] = createCrew(world, [f], 1).brains;
  const { cmd } = brain.hands;
  cmd.pressed = cmd.held = ACT.signature;
  pressSignature(f, cmd, world);
  assert.equal(f.sign.on, 'bull_dojo');
  world.time += 0.8;
  brain.snag.until = world.time + 0.3;
  cmd.aimYaw = -1;
  cmd.moveX = 1;
  BULL_DOJO.bot.steer({ f, cmd, off: 0.2, phase: 'go', step: 0 });
  assert.equal(cmd.aimYaw, f.yaw + 0.2);
  assert.equal(cmd.moveX, 0);
  assert.equal(unstick(brain, world), false);
  assert.equal(cmd.brake, 0);
  assert.equal(brain.snag.until, 0);
  assert.equal(brain.snag.since, 0, 'a charge into a wall should count towards the recovery time');
  assert.ok(cmd.moveY > 0);
  BULL_DOJO.bot.steer({ f, cmd, off: 0.2, phase: 'rest', step: 1 });
  assert.equal(cmd.moveY, 0);
}

// Exercise both hooks through the real signature control, with enough energy and a standing target.
for (const part of Object.values(SIGN_PARTS)) {
  assert.ok(SIGN_MODELS[part.id]().every(({ shape }) => shape.flat(Infinity).every((p) => p.kind && p.color)));
  for (const form of ['car', 'robot']) {
    const run = createRun({ id: part.owner, x: 0, z: 0, yaw: 0 });
    const { f, world, cmd } = run;
    f.signed = part.socket;
    f.body.grounded = true;
    f.form = form;
    shapeBody(f);
    Object.assign(f.sign, { drift: 1, gyro: true, heat: 2, grime: 1 });
    f.marks.dash = 0;
    lonelyDummy(run, 0, 3);
    world.props.spawn('door', 0, 1, 2, 0, 0, 0);
    world.props.spawn('chunk', 2, 1, 0, 0, 0, 0);
    cmd.moveX = part.id === 'bull_dojo' ? 0 : 1;
    cmd.pressed = ACT.signature;
    pressSignature(f, cmd, world);
    assert.equal(f.sign.on, part.id);
    cmd.pressed = 0;
    cmd.held = ACT.signature;
    for (let i = 0; i < 250 && f.sign.on; i++) {
      world.time += 1 / 60;
      if (i > 72) cmd.held = 0;
      runSignature(f, cmd, 1 / 60, world);
      assert.ok([f.yaw, f.body.vx, f.body.vy, f.body.vz].every(Number.isFinite), part.id);
    }
    assert.equal(f.sign.on, '', part.id);
    assert.ok(f.sign.free > world.time, part.id);
    assert.ok(signBlock(f, world.time), part.id);
    calls++;
  }
}
console.log('Signatures:', calls, 'form actions,', pairs, 'shared fittings, mastery, breakage and repair passed.');
