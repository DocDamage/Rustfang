// A local contestant duel uses the usual bout, damage and win rules and a second pilot controller.
import { arenaPlan } from '../core/places.js';
import { EMPTY_YARD } from '../arena/plaza.js';
import { ACT, clearCommand, createCommand } from '../core/input/actions.js';
import { rememberPrevious } from '../core/fighter.js';
import { CONTESTANTS } from './roster.js';
import { createPartnership } from './partnership.js';

export function opponentOf(id) {
  return id === 'mara' ? CONTESTANTS.luz : CONTESTANTS.mara;
}

export const duelArena = () => arenaPlan(EMPTY_YARD);

function stand(machine, x, z, yaw) {
  Object.assign(machine.body, { x, z, y: 0, vx: 0, vy: 0, vz: 0, yaw, grounded: true });
  machine.yaw = yaw;
  machine.lives = 1;
  rememberPrevious(machine);
}

export function startContestantDuel(world, player, owner, choice) {
  const rivalSpec = opponentOf(choice.id);
  const rival = createPartnership(world, owner, false);
  stand(world.hero, -4, -3.1, 0);
  stand(owner, 4, 3.1, Math.PI);
  player.start(choice.id);
  rival.start(rivalSpec.id);
  Object.assign(player.human.body, { x: 0, y: 0, z: -3, grounded: true });
  Object.assign(rival.human.body, { x: 0, y: 0, z: 3, grounded: true });
  for (const pair of [player, rival]) Object.assign(pair.human.prev, pair.human.body);
  world.bout.phase = 'fight';
  const command = createCommand();
  let next = world.time + 0.45;
  let attacks = 0;
  return {
    commands: [command],
    think() {
      clearCommand(command);
      const h = rival.human;
      const target = player.active && player.human.alive ? player.human : world.hero;
      if (!rival.active || !h?.alive || !target.alive) return;
      const dx = target.body.x - h.body.x, dz = target.body.z - h.body.z;
      const gap = Math.hypot(dx, dz);
      command.aimYaw = Math.atan2(dx, dz);
      if (!h.move && world.time >= next) {
        const ranged = gap > 4 && gap < 14 && attacks % 3 === 0;
        if (ranged) {
          h.armory.slot = h.armory.ids.findIndex((key) => h.armory.items[key].type === 'gun');
          command.pressed = ACT.fire;
        } else if (gap < 2.5) {
          const armed = attacks % 4 === 2;
          h.armory.slot = armed ? h.armory.ids.findIndex((key) => h.armory.items[key].type === 'melee') : -1;
          command.pressed = armed ? ACT.fire : attacks % 4 === 1 ? ACT.heavy : ACT.light;
        }
        if (command.pressed) {
          attacks++;
          next = world.time + (rivalSpec.id === 'mara' ? 0.48 : 0.44);
        }
      }
      if (gap > 1.7) command.moveY = 0.95;
      if (gap > 2.4 && gap < 6) command.moveX = Math.sin(world.time * 3) * 0.3;
      if (gap < 2.1 && !command.pressed && attacks % 4 === 3 && Math.sin(world.time * 6) > 0.55) {
        command.held = ACT.shield;
      }
    },
  };
}
