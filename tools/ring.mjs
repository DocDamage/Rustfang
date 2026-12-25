// Two hand-driven fighters face to face in a match, for testing one exchange at a time.
import { BOT, shapeBody } from '../src/core/fighter.js';
import { ACT, createCommand } from '../src/core/input/actions.js';
import { stepWorld } from '../src/core/sim.js';
import { faceOff } from './duel.mjs';

export function createRing({ gap = 14, forms = [BOT, BOT], ids, seed = 5 } = {}) {
  const { world, a, b } = faceOff(seed, ids, gap);
  const pickups = world.pickups.splice(0); // nothing lying around may get in the way
  const cmds = [createCommand(), createCommand()];
  [a, b].forEach((f, i) => {
    f.form = forms[i];
    f.flip.p = forms[i] === BOT ? 1 : 0;
    shapeBody(f);
    cmds[i].aimYaw = f.yaw;
  });
  const count = {};
  let struck = 0;
  world.events.on('hit', (hit) => { struck += hit.damage; });
  const events = ['bullet', 'reflect', 'blocked', 'shattered', 'break', 'intercept', 'parry', 'slipShot', 'pickup',
    'blast', 'overheat', 'crushed', 'leapOff', 'recover', 'zap', 'ricochet'];
  for (const name of events) world.events.on(name, () => { count[name] = (count[name] ?? 0) + 1; });

  const ring = {
    world, a, b, cmds, pickups,
    times: (name) => count[name] ?? 0,
    wait(seconds, each) {
      for (let i = 0; i < Math.max(1, Math.round(seconds * 60)); i++) {
        stepWorld(world, cmds);
        for (const cmd of cmds) Object.assign(cmd, { pressed: 0, released: 0 });
        each?.();
      }
      return ring;
    },
    down(who, action) {
      cmds[who].held |= ACT[action];
      cmds[who].pressed |= ACT[action];
      return ring;
    },
    up(who, action) {
      cmds[who].held &= ~ACT[action];
      cmds[who].released |= ACT[action];
      return ring;
    },
    tap: (who, action, after = 0.1) => ring.down(who, action).wait(0.05).up(who, action).wait(after),
    give(who, id, ammo = 9) {
      ring[who].arms.slots = [{ id, ammo }];
      ring[who].arms.pick = 0;
      return ring;
    },
    /** Damage done by blows and shots, leaving out walls. */
    struck: () => struck,
    /** Armor the second fighter has lost. */
    lost: () => b.def.armor - b.armor,
  };
  return ring;
}
