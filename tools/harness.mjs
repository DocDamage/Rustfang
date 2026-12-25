// Drives the real simulation with scripted controller input, without a browser.
import { ACT, createCommand } from '../src/core/input/actions.js';
import { CAR } from '../src/core/fighter.js';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { blockPlan } from './fixtures/block.mjs';

export function createRun(options = {}) {
  const world = createWorld(options.seed, options.place ?? blockPlan());
  const { x, z, yaw } = { ...world.place.spawn, ...options };
  const f = addFighter(world, options.id ?? 'hellblock', { x, z, yaw });
  if (options.y !== undefined) f.body.y = options.y;
  const cmd = createCommand();
  cmd.aimYaw = f.yaw;
  const seen = [];
  const names = ['hit', 'wallSlam', 'slam', 'groundSlam', 'vault', 'stick', 'crash', 'flip', 'perfect', 'scoop',
    'swing', 'dash', 'jump', 'land', 'airFlip', 'gear', 'slide', 'roll', 'wallRun', 'barSwing', 'rope', 'letGo',
    'dodge', 'nearMiss', 'parry', 'hurt', 'returned', 'bounce', 'rankUp', 'tyreHit',
    'pad', 'strip', 'hoop', 'stunt'];
  for (const name of names) world.events.on(name, (data) => seen.push({ name, data, at: world.time }));

  const run = {
    world, f, cmd, seen,
    /** Advances `seconds` with the current held input. */
    wait(seconds, each) {
      const ticks = Math.max(1, Math.round(seconds * 60));
      for (let i = 0; i < ticks; i++) {
        if (f.form === CAR) cmd.aimYaw = f.yaw;
        else if (f.climb.active && !(f.climb.run > 0)) cmd.aimYaw = Math.atan2(-f.climb.nx, -f.climb.nz);
        stepWorld(world, [cmd]);
        cmd.pressed = 0;
        cmd.released = 0;
        each?.(run);
      }
      return run;
    },
    down(...actions) {
      for (const a of actions) {
        cmd.held |= ACT[a];
        cmd.pressed |= ACT[a];
      }
      return run;
    },
    up(...actions) {
      for (const a of actions) {
        cmd.held &= ~ACT[a];
        cmd.released |= ACT[a];
      }
      return run;
    },
    /** A button press lasting `hold` seconds, then `after` seconds of nothing. */
    tap(action, after = 0.1, hold = 0.05) {
      return run.down(action).wait(hold).up(action).wait(after);
    },
    stick(x, y) {
      cmd.moveX = x;
      cmd.moveY = y;
      return run;
    },
    pedals(throttle, brake) {
      cmd.throttle = throttle;
      cmd.brake = brake;
      return run;
    },
    swings: () => seen.filter((e) => e.name === 'swing').map((e) => e.data.move.id),
    hits: () => seen.filter((e) => e.name === 'hit'),
    count: (name) => seen.filter((e) => e.name === name).length,
    speed: () => Math.hypot(f.body.vx, f.body.vz),
  };
  return run;
}

/** Removes every dummy except one, and stands it at a chosen spot. */
export function lonelyDummy(run, x, z, y) {
  const d = run.world.dummies[0];
  run.world.dummies.length = 0;
  run.world.targets.length = 0;
  run.world.dummies.push(d);
  run.world.targets.push(d);
  d.home.x = x;
  d.home.z = z;
  d.home.y = y ?? d.home.y;
  d.body.x = x;
  d.body.z = z;
  d.body.y = d.home.y;
  return d;
}

export function createReport(title) {
  const failures = [];
  let passed = 0;
  return {
    check(name, ok, detail = '') {
      if (ok) passed += 1;
      else failures.push(`${name}${detail === '' ? '' : ` (${detail})`}`);
      console.log(`  ${ok ? 'pass' : 'FAIL'}  ${name}${detail === '' ? '' : `  ${detail}`}`);
    },
    finish() {
      console.log(`${title}: ${passed} passed, ${failures.length} failed`);
      if (failures.length) process.exitCode = 1;
    },
  };
}
