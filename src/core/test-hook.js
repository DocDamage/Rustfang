// Lets automated play sessions drive and inspect the game. Loaded only when the address contains ?hook.
import { ACT } from './input/actions.js';
import { runSelfTests } from './self-tests.js';

const round = (v) => Math.round(v * 100) / 100;

export function installHook(game) {
  const { match, stage } = game;
  const { player, world } = match;

  function getState() {
    const { partnership } = match;
    const { x, y, z } = partnership.active ? partnership.human.body : player.body;
    return {
      tick: world.tick,
      phase: game.phase === 'playing' ? 'playing' : 'ready',
      selfId: 'player-1',
      players: {
        'player-1': {
          connected: true, x: round(x), y: round(y), z: round(z), form: partnership.active ? 'human' : player.form,
          climbing: partnership.active ? Boolean(partnership.human.wall) : player.climb.active,
          turbo: round(player.turbo.value),
          pilot: partnership.human?.spec.id, machineForm: player.form, recalling: partnership.returning,
        },
      },
    };
  }

  function getStats() {
    const { calls, triangles } = stage.renderer.info.render;
    return {
      calls, triangles, speed: round(Math.hypot(player.body.vx, player.body.vz)), combo: player.combo.name,
      bestCombo: round(player.combo.best),
    };
  }

  /** Accepts { press: 'transform' }, using any action name, or { reset: true }. */
  function sendAction(action = {}) {
    if (game.phase === 'title') game.begin('practice');
    else if (game.phase !== 'playing') game.play();
    if (action.reset) match.reset();
    if (ACT[action.press]) game.input.latched |= ACT[action.press];
  }

  Object.defineProperty(globalThis, '__omGame', {
    configurable: true,
    value: { game, getState, getStats, sendAction, runSelfTests, start: () => game.begin('practice') },
  });
}
