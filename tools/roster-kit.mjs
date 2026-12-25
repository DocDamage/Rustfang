// What the roster tests share: two fighters face to face, with every event noted.
import { BOT, CAR } from '../src/core/fighter.js';
import { placeFighter } from '../src/core/sim.js';
import { ULTIMATES } from '../src/config/ultimates.js';
import { createRing } from './ring.mjs';

export const say = (value) => value.toFixed(1);
export const near = (value, want, room = 0.6) => Math.abs(value - want) <= room;

/** `id` stands in the main street with somebody `gap` metres ahead. */
export function meet(id, { gap = 3, foe = 'hellblock', form = BOT, foeForm = BOT, z = -20 } = {}) {
  const ring = createRing({ ids: [id, foe], forms: [form, foeForm] });
  const { world, a, b, cmds } = ring;
  placeFighter(world, a, 0, undefined, z, 0);
  placeFighter(world, b, 0, undefined, z + gap, Math.PI);
  cmds[0].aimYaw = 0;
  cmds[1].aimYaw = Math.PI;
  const seen = {};
  const { emit } = world.events;
  world.events.emit = (name, data) => {
    (seen[name] ??= []).push({ at: world.time, data });
    emit.call(world.events, name, data);
  };
  return Object.assign(ring, { seen, saw: (name) => seen[name]?.length ?? 0,
    swings: () => (seen.swing ?? []).filter((e) => e.data.by === a).map((e) => e.data.move.id),
    /** Presses each action in turn as soon as the last one lets it. */
    combo(...actions) {
      for (const action of actions) {
        if (typeof action === 'number') ring.wait(action);
        else ring.tap(0, action, 0.13);
      }
      return ring;
    },
    charge() {
      a.super.charge = 1;
      a.rage = 100;
      return ring;
    } });
}

/** Uses a super and lets it run its course. Returns the ring. */
export function useSuper(id, options, seconds = 4) {
  const ring = meet(id, options).charge();
  ring.tap(0, 'super').wait(seconds);
  return ring;
}

export function useUltimate(id, options, seconds = 5) {
  const ring = meet(id, options).charge();
  ring.tap(0, 'ultimate').wait(seconds);
  return ring;
}

/** The most one ultimate may do to somebody. */
export const mostFor = (f) => Math.min(ULTIMATES.most, f.def.armor * ULTIMATES.share);

export { BOT, CAR };
