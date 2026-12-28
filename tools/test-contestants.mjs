import assert from 'node:assert/strict';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { createCommand, clearCommand } from '../src/core/input/actions.js';
import { arenaPlan } from '../src/core/places.js';
import { EMPTY_YARD } from '../src/arena/plaza.js';
import { startBout } from '../src/core/line-up.js';
import { startContestantDuel } from '../src/contestants/duel.js';
import { BOT, CAR, shapeBody } from '../src/core/fighter.js';
import { createPartnership } from '../src/contestants/partnership.js';
import { CONTESTANTS } from '../src/contestants/roster.js';
import { press, createRehearsal } from '../src/contestants/rehearsal.js';
import { ARMORIES } from '../src/contestants/weapons.js';
import { createDemo } from '../src/showroom/demo.js';

function setup(id, form = CAR) {
  const spec = CONTESTANTS[id];
  const world = createWorld(19, arenaPlan(EMPTY_YARD));
  const machine = addFighter(world, spec.machine);
  Object.assign(machine, { form, yaw: 0 });
  machine.flip.p = machine.prev.p = Number(form === BOT);
  Object.assign(machine.body, { x: 0, y: 0, z: 0, grounded: true });
  shapeBody(machine);
  const pair = createPartnership(world, machine);
  const cmd = createCommand();
  function tick(action, frames = 1) {
    for (let frame = 0; frame < frames; frame++) {
      clearCommand(cmd);
      if (typeof action === 'function') action(cmd, frame);
      else if (action && !frame) press(cmd, action);
      stepWorld(world, [cmd]);
    }
  }
  return { spec, world, machine, pair, tick };
}

for (const [id, spec] of Object.entries(CONTESTANTS)) {
  for (const form of [CAR, BOT]) {
    const { world, machine, pair, tick } = setup(id, form);
    const seen = [];
    world.events.on('contestantHandoff', (event) => seen.push(event.kind + ':' + event.form));
    tick('pilot', 43);
    assert.ok(pair.active && pair.human.visible, id + ' exits ' + form);
    assert.ok(world.targets.includes(pair.human));
    assert.ok(world.crowd?.people.every((person) => person !== pair.human) ?? true);
    const before = [machine.body.x, machine.body.z];
    tick((cmd) => { cmd.moveY = 1; cmd.aimYaw = 0; }, 90);
    assert.deepEqual([machine.body.x, machine.body.z], before);
    assert.ok(pair.human.body.z > 4);
    tick('pilot', 1);
    assert.ok(pair.active && !pair.transition, 'Cannot board remotely');
    tick('recall', 1);
    assert.ok(pair.returning, id + ' recalls ' + form);
    tick(null, 240);
    assert.ok(!pair.returning && machine.body.z > 4, id + ' arrivals');
    const { body: b, yaw } = machine;
    const x = b.x - Math.cos(yaw) * (b.radius + 0.65), z = b.z + Math.sin(yaw) * (b.radius + 0.65);
    tick((cmd) => {
      const h = pair.human.body;
      cmd.aimYaw = Math.atan2(x - h.x, z - h.z);
      if (Math.hypot(x - h.x, z - h.z) > 0.6) cmd.moveY = 1;
      else if (!pair.transition && pair.active) press(cmd, 'pilot');
    }, 110);
    assert.ok(!pair.active, id + ' boards ' + form);
    assert.equal(machine.form, form);
    assert.deepEqual(seen, ['exit:' + form, 'enter:' + form]);
  }

  const deck = createDemo();
  const pair = createPartnership(deck.world, deck.hero);
  const rehearsal = createRehearsal(deck.world, deck.hero);
  deck.reset(spec.machine, CAR, { key: 'contestant' });
  rehearsal.reset(pair, spec, { key: 'showcase' }, true);
  const events = [];
  const names = ['contestantHandoff', 'contestantMove', 'contestantHit', 'contestantTraversal', 'contestantRecall'];
  for (const event of names) {
    deck.world.events.on(event, ({ key, kind, form, status }) =>
      events.push([event, key ?? kind ?? status, form]));
  }
  for (let i = 0; i < 650; i++) rehearsal.tick();
  const move = id === 'mara' ? 'heavy' : 'airHeavy';
  assert.ok(events.some(([event, key]) => event === 'contestantMove' && key === move), JSON.stringify(events));
  assert.ok(events.some(([event, key]) => event === 'contestantHit' && key === move), JSON.stringify(events));
  assert.ok(events.some(([event, kind, form]) => event === 'contestantHandoff' && kind === 'enter'
    && form === (id === 'mara' ? CAR : BOT)), JSON.stringify(events));
  if (id === 'luz') {
    assert.ok(events.some(([event, kind]) => event === 'contestantTraversal' && kind === 'wallKick'));
    assert.equal(events.filter(([event, kind]) => event === 'contestantRecall' && kind === 'arrived').length, 2);
  }
  for (const [key, item] of Object.entries(ARMORIES[id])) {
    deck.reset(spec.machine, BOT, { key: 'contestant' });
    rehearsal.reset(pair, spec, { key }, false);
    events.length = 0;
    assert.equal(pair.solo, true);
    for (let i = 0; i < 115; i++) rehearsal.tick();
    assert.ok(events.some(([event, weapon]) => event === 'contestantMove' && weapon === key),
      spec.short + ' equips ' + item.name);
    if (item.type === 'gun') assert.ok(pair.human.armory.cells[key] < item.cells);
    assert.ok(events.some(([event, weapon]) => event === 'contestantHit' && weapon === key),
      spec.short + ' hits a robot with ' + item.name);
  }
}
{
  const { world, machine, pair, spec } = setup('mara');
  startBout(world, world.place, ['skidrift'], 1);
  const second = world.fighters[1];
  const ai = startContestantDuel(world, pair, second, spec);
  const rival = world.rivalPartnership;
  const mara = pair.human, luz = rival.human;
  const player = createCommand();
  const replies = [];
  world.events.on('contestantHit', ({ human, target, key }) => replies.push([human.spec.id, target.spec?.id, key]));
  assert.ok(world.targets.includes(mara) && world.targets.includes(luz));
  mara.body.z = -0.7;
  luz.body.z = 0.7;
  const other = ai.commands[0];
  for (let i = 0; i < 24; i++) {
    clearCommand(player);
    clearCommand(other);
    player.aimYaw = 0;
    other.aimYaw = Math.PI;
    if (!i) press(player, 'light');
    stepWorld(world, [player, other]);
  }
  assert.ok(luz.armor < luz.spec.armor);
  mara.body.z = -1.2;
  luz.body.z = 1.2;
  luz.armory.slot = luz.armory.ids.indexOf('laneLaser');
  const before = mara.armor;
  for (let i = 0; i < 35; i++) {
    clearCommand(player);
    clearCommand(other);
    other.aimYaw = Math.PI;
    if (!i) press(other, 'fire');
    stepWorld(world, [player, other]);
  }
  assert.ok(mara.armor < before);
  assert.deepEqual(replies, [['mara', 'luz', 'light'], ['luz', 'mara', 'laneLaser']]);
  luz.body.z = mara.body.z + 1.65;
  for (let i = 0; i < 140; i++) {
    clearCommand(player);
    ai.think();
    stepWorld(world, [player, other]);
  }
  assert.ok(replies.length > 2, 'The CPU fights back unassisted');
  assert.ok(machine.parked && second.parked);
}
console.log('Mara and Luz passed handoffs, parked chassis, recalls, showcase routes, weapons, and two-way duel hits.');
