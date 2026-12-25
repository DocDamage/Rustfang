// Scripted play on a private copy of the simulation.
import { CAR } from './fighter.js';
import { ACT, createCommand } from './input/actions.js';
import { blockPlan } from './self-test-block.js';
import { addFighter, createWorld, stepWorld } from './sim.js';

/** A private world with one fighter in it, driven by scripted buttons. */
export function session({ x = 0, z = 0, yaw = 0, id = 'hellblock', place } = {}) {
  const world = createWorld(7, place ?? blockPlan());
  world.calm = true;
  const f = addFighter(world, id, { x, z, yaw });
  const cmd = createCommand();
  const count = { hit: 0, flip: 0 };
  world.events.on('hit', () => { count.hit += 1; });
  world.events.on('flip', () => { count.flip += 1; });
  cmd.aimYaw = yaw;
  const run = {
    world, f, cmd, count,
    wait(ticks, each) {
      for (let i = 0; i < ticks; i++) {
        if (f.form === CAR) cmd.aimYaw = f.yaw;
        else if (f.climb.active) cmd.aimYaw = Math.atan2(-f.climb.nx, -f.climb.nz);
        stepWorld(world, [cmd]);
        cmd.pressed = 0;
        cmd.released = 0;
        each?.();
      }
    },
    down(action) {
      cmd.held |= ACT[action];
      cmd.pressed |= ACT[action];
    },
    up(action) {
      cmd.held &= ~ACT[action];
      cmd.released |= ACT[action];
    },
    tap(action, after) {
      run.down(action);
      run.wait(3);
      run.up(action);
      run.wait(after);
    },
  };
  return run;
}
