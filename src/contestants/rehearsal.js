// Rehearsals send the same commands as a player. Start positions are fixtures; hits and handoffs are simulated.
import { travel } from './catalog.js';
export { contestantLibrary } from './catalog.js';
import { CITY } from '../config/city.js';
import { addBox } from '../physics/colliders.js';
import { deliver } from '../combat/hits.js';
import { ACT, clearCommand, createCommand } from '../core/input/actions.js';
import { rememberPrevious } from '../core/fighter.js';
import { stepWorld } from '../core/sim.js';

export const press = (cmd, name) => { cmd.pressed |= ACT[name]; cmd.held |= ACT[name]; };

const clear = (machine, x, y, z, yaw = 0) => {
  Object.assign(machine.body, { x, y, z, vx: 0, vy: 0, vz: 0, grounded: true, yaw });
  machine.yaw = yaw;
  rememberPrevious(machine);
};
const placeHuman = (h, x, y, z, yaw = 0) => {
  Object.assign(h.body, { x, y, z, vx: 0, vy: 0, vz: 0, grounded: y === 0 });
  Object.assign(h.prev, { x, y, z });
  h.yaw = yaw;
};
const closeTo = (cmd, h, x, z, stop) => {
  const dx = x - h.body.x, dz = z - h.body.z;
  const gap = Math.hypot(dx, dz);
  cmd.aimYaw = Math.atan2(dx, dz);
  if (gap > stop) cmd.moveY = 1;
  return gap <= stop;
};

function goHome(pair, cmd, machine) {
  const b = machine.body, h = pair.human;
  const x = b.x - Math.cos(machine.yaw) * (b.radius + 0.73);
  const z = b.z + Math.sin(machine.yaw) * (b.radius + 0.73);
  if (closeTo(cmd, h, x, z, 0.64) && h.body.grounded && !pair.transition) press(cmd, 'pilot');
}

function rivalStrike(world, rival, h) {
  deliver(world, rival, h, { damage: 11, knock: [5, 0], stop: 0.03, heavy: false, exact: true },
    Math.sin(rival.yaw), Math.cos(rival.yaw));
}

export function createRehearsal(world, machine) {
  let frame = 0, key = '', path = '', pair, spec, stage = 0, rival;
  const cmd = createCommand(), foe = createCommand();
  function reset(controller, pilot, demo, paired) {
    pair = controller;
    spec = pilot;
    key = demo?.key ?? '';
    path = spec.id;
    frame = stage = 0;
    clearCommand(cmd);
    cmd.aimYaw = 0;
    world.contestantFixture = null;
    rival = world.fighters[1];
    const foot = !key.startsWith('exit') && !(key === 'showcase' && path === 'luz');
    if (foot) pair.start(spec.id, !paired);
    else pair.reset(spec);
    if (foot && pair.solo) placeHuman(pair.human, 0, 0, 0);
    if (rival) clear(rival, 0, 0, key && !travel.some(([name]) => name === key) ? 2.15 : 85, Math.PI);
    if (key === 'showcase' && path === 'mara') {
      clear(machine, -5, 0, -1);
      placeHuman(pair.human, 0, 0, 0);
      clear(rival, 0.8, 0, 2.65, Math.PI);
    }
    if (key === 'showcase' && path === 'luz') {
      machine.body.vz = 16;
      clear(rival, -2.22, 0, 1.17, Math.PI);
    }
    if (key === 'recall') {
      placeHuman(pair.human, -5, 0, 9);
      clear(rival, 0, 0, 85);
    }
    if (!foot && key === 'exit-car') machine.body.vz = 10;
    if (key === 'finish') rival.armor = 14;
    if (foot && pair.human.armory.items[key]) {
      pair.human.armory.slot = pair.human.armory.ids.indexOf(key);
      const gun = pair.human.armory.items[key].type === 'gun';
      clear(rival, pair.human.body.x, 0, gun ? 6.5 : 2.25, Math.PI);
    }
    if (['vault', 'wall'].includes(key)) {
      const wallY = key === 'vault' ? 1.35 : 5.4;
      world.contestantFixture = { box: addBox(world.colliders, -4, 0, 2.9, 4, wallY, 3.8) };
    }
    if (key === 'showcase' && path === 'luz') {
      world.contestantFixture = { box: addBox(world.colliders, -3.8, 0, 3.25, -0.9, 5, 4.45) };
    }
    if (['bar', 'rail'].includes(key)) {
      const y = key === 'bar' ? 3 : 1.2;
      world.perches.bars.push({ x: 0, y, z: 0, dx: 1, dz: 0, half: 4 });
      world.contestantFixture = { rail: { from: { x: -4, y, z: 0 }, to: { x: 4, y, z: 0 } } };
      placeHuman(pair.human, 0, 1.38, 0);
    }
    if (key === 'zipline') {
      world.perches.lines = [{ from: { x: 0, y: 4.6, z: 0 }, to: { x: 1, y: 2, z: 11 } }];
      world.contestantFixture = { rail: world.perches.lines[0] };
      placeHuman(pair.human, 0, 2.95, 0);
    }
    if (key === 'swim') {
      world.colliders.land = {
        drops: new Array(CITY.across ** 2).fill(0),
        pits: [{ x0: -25, x1: 25, z0: -20, z1: 28, deep: 13 }],
      };
      placeHuman(pair.human, 0, CITY.water - 0.65, 0);
      world.contestantFixture = { water: CITY.water };
      clear(machine, -28, 0, 0);
    }
    machine.rage = 100;
    machine.super.charge = 1;
  }

  function showcase(h) {
    if (path === 'mara') {
      if (frame === 6) { cmd.moveX = 1; press(cmd, 'shield'); }
      if (frame === 7) rivalStrike(world, rival, h);
      if (frame === 18) {
        cmd.aimYaw = Math.atan2(rival.body.x - h.body.x, rival.body.z - h.body.z);
        press(cmd, 'heavy');
      }
      if (frame > 68 && pair.active) goHome(pair, cmd, machine);
      return;
    }
    if (frame === 0) press(cmd, 'pilot');
    if (pair.transition || !h) return;
    if (!pair.active) {
      if (stage === 4) { press(cmd, 'transform'); stage = 5; }
      else if (stage === 5 && machine.form === 'robot' && machine.flip.p > 0.96 && machine.body.grounded) {
        press(cmd, 'pilot');
        stage = 6;
      }
      return;
    }
    if (stage === 0) {
      cmd.moveY = 1;
      cmd.held |= ACT.dash | ACT.jump;
      if (h.body.grounded && h.body.z < 2.3) press(cmd, 'jump');
      if (h.wall) {
        cmd.moveY = 0;
        press(cmd, 'jump');
        stage = 2;
      }
    } else if (stage === 2) {
      if (!h.body.grounded) {
        cmd.aimYaw = Math.atan2(rival.body.x - h.body.x, rival.body.z - h.body.z);
        cmd.moveY = 0.6;
        press(cmd, 'heavy');
        stage = 3;
      }
    } else if (stage === 3 && !h.move && h.body.grounded) {
      press(cmd, 'recall');
      stage = 4;
    } else if (stage === 4 && !pair.returning) goHome(pair, cmd, machine);
    else if (stage === 6) {
      cmd.aimYaw = -Math.PI / 2;
      cmd.moveY = 1;
      if (Math.hypot(h.body.x - machine.body.x, h.body.z - machine.body.z) > 5) {
        press(cmd, 'recall');
        stage = 7;
      }
    } else if (stage === 7 && !pair.returning) goHome(pair, cmd, machine);
  }

  function preview(h) {
    if (key.startsWith('exit') || key.startsWith('enter')) {
      if (frame === 8) press(cmd, 'pilot');
      return;
    }
    if (key === 'recall') {
      if (frame === 6) press(cmd, 'recall');
      else if (frame > 25 && pair.active && !pair.returning) goHome(pair, cmd, machine);
      return;
    }
    if (!pair.active || !h || !key) return;
    if (h.armory.items[key]) {
      cmd.aimYaw = Math.atan2(rival.body.x - h.body.x, rival.body.z - h.body.z);
      if (frame === 8 || frame === 45) press(cmd, 'fire');
      return;
    }
    if (['sprint', 'vault', 'wall'].includes(key)) {
      cmd.moveY = 1;
      cmd.held |= ACT.dash;
      if (key === 'wall' && frame >= 7 && frame < 104) cmd.held |= ACT.jump;
      if (key === 'wall' && (frame === 7 || frame === 70)) press(cmd, 'jump');
    } else if (['bar', 'rail', 'zipline'].includes(key)) {
      if (frame < 50) cmd.held |= ACT.grab;
      cmd.moveX = 0.45;
      if (frame === 47) press(cmd, 'jump');
    } else if (key === 'guard' || key === 'sidestep') {
      cmd.moveX = key === 'sidestep' ? 1 : 0;
      if (frame === 4) press(cmd, 'shield');
      if (frame < 28) cmd.held |= ACT.shield;
    } else if (key === 'swim') {
      cmd.moveY = 1;
      if (frame > 38 && frame < 86) cmd.held |= ACT.shield;
    } else {
      if (['air', 'airHeavy'].includes(key) && frame === 4) press(cmd, 'jump');
      if (['dash', 'dashHeavy', 'slide'].includes(key) && frame === 4) {
        if (key === 'slide') h.body.vz = 8.4;
        cmd.moveY = 0.9;
        press(cmd, 'dash');
      }
      if (key === 'counter' && frame === 13) rivalStrike(world, rival, h);
      if (['guardLight', 'guardHeavy'].includes(key)) cmd.held |= ACT.shield;
      if (key === 'joint' && frame === 4) press(cmd, 'grab');
      if (key === 'counter' && frame === 12) { cmd.moveX = 0.7; press(cmd, 'shield'); }
      if (key === 'forward' || key === 'back') cmd.moveY = key === 'forward' ? 0.86 : -0.86;
      if (frame === 12 && key !== 'counter' || key === 'counter' && frame === 15
        || key === 'light2' && frame === 20 || key === 'light3' && [20, 32].includes(frame)) {
        const special = ['super', 'ultimate', 'grab'].includes(key) ? key : key === 'finish' ? 'finisher' : '';
        const heavy = ['heavy', 'forward', 'back', 'slide', 'airHeavy', 'dashHeavy', 'guardHeavy'].includes(key);
        press(cmd, special || (heavy ? 'heavy' : 'light'));
      }
      if (key === 'super' && path === 'mara' && frame === 22) rivalStrike(world, rival, h);
    }
  }

  function tick() {
    clearCommand(cmd);
    if (key === 'showcase') showcase(pair.human);
    else preview(pair.human);
    stepWorld(world, [cmd, foe]);
    frame++;
  }
  return { reset, tick };
}
