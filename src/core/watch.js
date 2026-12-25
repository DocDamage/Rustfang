// Who the camera follows. Normally the player; after a wreck, whoever did it, and then anyone still fighting.
import { ACT } from './input/actions.js';

const LINGER = 2.2; // seconds spent looking at your own wreck

export function createWatch(world, input) {
  let wrecked = 0;
  let target = null;
  let killer = null;
  world.events.on('killed', ({ target: f, by }) => { if (f === world.hero) killer = by; });

  function next() {
    const alive = world.fighters.filter((f) => f.alive);
    if (alive.length) target = alive[(alive.indexOf(target) + 1) % alive.length];
  }

  const watch = {
    /** True while the camera is on somebody other than the player. */
    away: false,
    /** Set once a match is over: the camera stays on the winner. */
    winner: null,
    honour(f) {
      watch.winner = f;
      target = f;
      watch.away = true;
    },
    /** Whoever is being watched. */
    get target() { return target; },
    reset() {
      wrecked = 0;
      target = null;
      killer = null;
      watch.away = false;
      watch.winner = null;
    },
    /** Returns the picture to follow this frame. */
    pick(own, cast, dt) {
      if (watch.winner) return cast.viewOf(watch.winner) ?? own;
      if (world.hero.alive) {
        if (watch.away) watch.reset();
        return own;
      }
      wrecked += dt;
      watch.away = true;
      if (wrecked < LINGER || world.hero.lives > 0) return own;
      if (!target) target = killer?.alive ? killer : null;
      if (!target?.alive || input.command.pressed & (ACT.jump | ACT.light | ACT.gun)) next();
      return cast.viewOf(target) ?? own;
    },
  };
  return watch;
}
