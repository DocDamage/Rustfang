// The game's states: title, playing, building, garage, paused, and the results of a match.
import { ACT, clearCommand, isHeld } from './input/actions.js';
import { PAD } from './input/bindings.js';
import { createInput } from './input/input.js';
import { loadOptions } from './input/options.js';
import { createArenas } from './arenas.js';
import { createGarage } from './garage.js';
import { createLoop } from './loop.js';
import { createMatch } from './match.js';
import { createMenuActions } from './menu-actions.js';
import { createRounds } from './rounds.js';
import { recall, remember } from './storage.js';
import { createWorkshop } from './workshop.js';
import { createAudio } from '../audio/audio.js';
import { createLocker } from '../build/locker.js';
import { watchSpoils } from '../build/spoils.js';
import { QUALITY } from '../config/look.js';
import { SHARED } from '../render/ink/shared.js';
import { createStage } from '../render/stage.js';
import { createUi } from '../ui/ui.js';

export function createGame(canvas, uiRoot) {
  const input = createInput(canvas, loadOptions());
  const stage = createStage(canvas);
  const locker = createLocker({ recall, remember });
  const match = createMatch(stage, input, locker.build);
  watchSpoils(match.world, locker);
  // `from` is what a pause goes back to: playing or building.
  const game = { phase: 'title', from: 'playing', match, stage, input, start, pause };
  const audio = createAudio(match.world, match.cast, input, SHARED.inkNeon);
  match.world.calm = true;
  const arenas = createArenas(match);
  const shop = createWorkshop(game, canvas, uiRoot, arenas, { test, menu: () => pause('') });
  const rounds = createRounds(match, arenas);
  const garage = createGarage(game, canvas, uiRoot, locker, { test: tryOut, leave: toTitle, fight: () => begin('fight'),
    pick: (id) => { rounds.fighter = id; } });
  const act = createMenuActions(game, match, arenas, shop, rounds, { resume, build, test, begin, garage, workOn });
  const ui = createUi(uiRoot, input, match, act);
  const loop = createLoop({ before, tick: match.tick, draw });
  loop.pace = match.pace;

  function setPhase(phase) {
    game.phase = phase;
    match.world.calm = phase === 'title' || phase === 'garage';
    loop.running = phase !== 'paused' && phase !== 'building';
    ui.setPhase(phase, garage.testing ? 'garage' : shop.testing);
    input.flush();
  }

  function play() {
    game.from = 'playing';
    ui.pause.hide();
    setPhase('playing');
    if (input.device === 'keys') input.keys.lock();
  }

  /** Starts a match or practice as chosen in the menus. Matches wait until every machine has been put together. */
  async function begin(mode) {
    rounds.mode = mode;
    rounds.waiting = mode === 'fight' && !rounds.prepare(0);
    if (rounds.waiting) return;
    if (game.phase === 'garage') garage.close();
    garage.testing = false;
    shop.testing = false;
    await (mode === 'fight' ? rounds.fight() : rounds.practise());
    play();
  }

  function resume() {
    if (game.phase === 'results') return;
    if (game.from === 'playing') {
      if (rounds.stale) begin('fight');
      else play();
      return;
    }
    ui.pause.hide();
    input.menu.arrowsOnly = true;
    setPhase('building');
  }

  /** To the garage, from the title, the menus or the yard outside it. */
  async function workOn() {
    if (game.phase === 'garage') return;
    const back = garage.testing;
    ui.pause.hide();
    match.rumble.stop();
    input.keys.unlock();
    shop.testing = false;
    game.from = 'playing';
    await garage.open(rounds.fighter, back);
    setPhase('garage');
  }

  /** Out of the garage and into the yard, to see what a build is good for. */
  function tryOut() {
    garage.test();
    play();
  }

  /** Shuts up the garage and goes back to the title, wherever its fight is set. */
  function toTitle() {
    garage.close();
    garage.testing = false;
    arenas.go(rounds.arena);
    ui.pause.hide();
    setPhase('title');
  }

  async function build() {
    ui.pause.hide();
    garage.testing = false;
    await shop.open();
    game.from = 'building';
    setPhase('building');
    match.rumble.stop();
    input.keys.unlock();
  }

  /** Drives the arena being built. */
  function test() {
    shop.close();
    shop.enter();
    play();
  }

  /** The match is over: the camera circles the winner behind the standings. */
  function finish(bout) {
    match.watch.honour(bout.winner);
    game.from = 'playing';
    setPhase('results');
    match.rumble.stop();
    input.keys.unlock();
    ui.pause.show('');
  }

  function pause(message) {
    if (game.phase !== 'playing' && game.phase !== 'building') return;
    if (game.phase === 'building') shop.keep();
    setPhase('paused');
    input.menu.arrowsOnly = false;
    match.rumble.stop();
    input.keys.unlock();
    ui.pause.show(message);
  }

  /** The picked fighter shows off by itself until somebody starts the game. */
  function atTitle() {
    const { left, right, up, down, held } = input.menu;
    if (rounds.waiting) {
      input.latched = 0;
      if (rounds.prepare()) begin('fight');
      return;
    }
    if (input.keys.fresh.has('KeyG') || input.menu.button === PAD.Y) {
      input.latched = 0;
      workOn();
      return;
    }
    if ((left && input.keys.down.has('KeyA')) || input.keys.fresh.has('KeyA') || input.menu.button === PAD.LB) {
      act.nextArena(-1);
    } else if ((right && input.keys.down.has('KeyD')) || input.keys.fresh.has('KeyD') || input.menu.button === PAD.RB) {
      act.nextArena(1);
    } else if ((input.keys.fresh.has('KeyM') || input.menu.button === PAD.X) && act.modes().length) {
      act.changeRules(1);
    } else if (left || right) {
      act.nextFighter(left ? -1 : 1);
    } else if (up || down) {
      rounds.nextMode(up ? -1 : 1);
    } else if (input.anyPress && !held) {
      begin(rounds.mode);
      return;
    }
    rounds.prepare();
    input.latched = 0;
  }

  /** With the move list held open, the buttons that change weapon turn its page. */
  function turnMoves() {
    const pages = ACT.weaponPrev | ACT.weaponNext;
    if (input.latched & pages) ui.turnMoves(input.latched & ACT.weaponNext ? 1 : -1);
    input.latched &= ~pages;
  }

  function before(dt) {
    const { player } = match;
    input.eager = player.tie.kind === 'clash' || player.tie.kind === 'plunge';
    input.signs = Boolean(player.signed);
    if (input.poll(player.form, dt)) ui.deviceChanged();
    const wantsPause = (input.latched & ACT.pause) !== 0;
    const lost = input.pad.takeLost();
    if (rounds.waiting && game.phase !== 'title') {
      if (rounds.prepare()) begin('fight');
      input.latched = 0;
      return;
    }
    if (game.phase === 'title') atTitle();
    else if (game.phase === 'garage') {
      garage.bench.update(dt);
      input.latched = 0;
      clearCommand(input.command);
    }
    else if (game.phase === 'building') shop.builder.update(dt);
    else if (game.phase === 'paused' || game.phase === 'results') {
      ui.pause.update(wantsPause);
      input.latched = 0;
      if (game.phase === 'results') clearCommand(input.command);
    } else if (lost && input.device === 'pad') {
      input.device = 'keys';
      ui.deviceChanged();
      pause('Controller disconnected. Reconnect it, or carry on with the keyboard.');
    } else if (wantsPause) {
      pause('');
    } else if (!match.world.bout && isHeld(input.command, ACT.board)) {
      turnMoves();
    } else if (input.keys.fresh.has('KeyB')) {
      if (garage.testing) workOn();
      else if (shop.testing) build();
    }
    if (loop.running && game.phase !== 'garage') match.aim(dt);
  }

  function draw(alpha, flow, dt) {
    if (game.phase === 'building') shop.builder.draw(dt);
    else if (game.phase === 'paused') {
      if (match.settling()) match.draw(1, 0, dt, false);
    } else {
      const { command } = input;
      match.draw(alpha, flow, dt, game.phase === 'title' || game.phase === 'garage');
      ui.update(match, isHeld(command, ACT.aim) && match.isRobot(), isHeld(command, ACT.board), stage.camera, dt);
    }
    audio.update(dt, game, dt > 0 ? flow / dt : 1, stage.camera);
    stage.draw(game.phase === 'building' ? null : match.panels.panel);
  }

  match.world.events.on('boutOver', finish);

  function start() {
    addEventListener('blur', () => {
      if (game.phase === 'playing') pause('');
    });
    addEventListener('pagehide', () => shop.keep());
    canvas.addEventListener('mousedown', () => {
      if (game.phase === 'playing' && !input.keys.locked) input.keys.lock();
    });
    input.keys.onLockChange = (locked) => {
      if (!locked && game.phase === 'playing') pause('');
    };
    // A window in the background is slowed down by the browser, so its frame rate says nothing.
    loop.onSecond = (fps) => {
      ui.showFps(fps);
      if (!document.hasFocus()) return;
      stage.watchFrameRate(fps);
      match.scenery.weather.rain.thin(QUALITY.steps[stage.quality.step].rain);
    };
    loop.start();
    audio.load();
    const wants = new URLSearchParams(location.search);
    if (wants.has('fighter')) act.pick(wants.get('fighter'));
    if (arenas.names().includes(wants.get('arena'))) act.pickArena(wants.get('arena'));
    if (wants.get('mode') === 'practice') rounds.mode = 'practice';
    if (act.modes().includes(wants.get('rules'))) arenas.rules = wants.get('rules');
    if (wants.has('hook')) import('./test-hook.js').then((hook) => hook.installHook(game));
  }

  Object.assign(game, { loop, ui, audio, play, build, act, arenas, shop, rounds, begin, garage, locker, workOn });
  return game;
}
