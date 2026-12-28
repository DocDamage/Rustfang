import { arenaPlan } from './places.js';
import { EMPTY_YARD } from '../arena/plaza.js';
import { placeIn } from './bout.js';
// The game's states: title, playing, building, garage, paused, and the results of a match.
import { CONTESTANTS, PAIRS } from '../contestants/roster.js';
import { createMatchControls } from './match-controls.js';
import { ACT, clearCommand, isHeld } from './input/actions.js';
import { createProfile, watchAwards } from './profile.js';
import { createHighlights } from '../ui/highlights.js';
import { speak, stopBoothVoice } from '../ui/first-launch.js';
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
import { createRadioWheel } from '../ui/radio-wheel.js';
import { createAudio } from '../audio/audio.js';
import { createLocker } from '../build/locker.js';
import { watchSpoils } from '../build/spoils.js';
import { QUALITY } from '../config/look.js';
import { SHARED } from '../render/ink/shared.js';
import { createStage } from '../render/stage.js';
import { selection } from '../story/progress.js';
import { createStory } from '../story/story.js';
import { createUi } from '../ui/ui.js';

export function createGame(canvas, uiRoot) {
  const args = new URLSearchParams(location.search);
  const smallTest = args.has('hook') && args.has('smallArenaTest');
  const input = createInput(canvas, loadOptions());
  if (smallTest) Object.assign(input.options,{quality:'low',volume:0,resolution:0.75});
  const stage = createStage(canvas, input.options);
  const profile = createProfile();
  const locker = createLocker({ recall, remember });
  const match = createMatch(stage, input, (id) => profile.equip(id, locker.build(id)), smallTest
    ? arenaPlan(EMPTY_YARD) : undefined);
  const highlights = createHighlights(match.world, canvas);
  watchAwards(match.world, profile);
  watchSpoils(match.world, locker);
  const game = { phase: 'title', from: 'playing', match, stage, input, start, pause };
  const audio = createAudio(match.world, match.cast, input, SHARED.inkNeon);
  match.world.calm = true;
  const arenas = createArenas(match);
  const shop = createWorkshop(game, canvas, uiRoot, arenas, { test, menu: () => pause('') });
  const roster = () => selection(profile);
  const rounds = createRounds(match, arenas, roster, locker);
  const garage = createGarage(game, canvas, uiRoot, locker, { roster, test: tryOut,
    leave: toTitle, fight: () => begin('fight'),
    pick: (id) => { rounds.fighter = id; } });
  const act = createMenuActions(game, match, arenas, shop, rounds, { resume, build, test, begin, garage, workOn });
  const story = act.story = createStory(game, uiRoot, act, profile, locker, setPhase);
  Object.assign(act, { roster, home: toTitle, locker, profile, highlights, speak: (text) => speak(input.options, text),
    duel: (id) => begin('duel', id),
    introActive: () => ui.training.active, train: (intro) => {
      rounds.endless = false;
      rounds.arena = rounds.city;
      return begin('practice', intro);
    },
    configure() {
      stage.configure();
      loop.cap = input.options.cap;
      if (!input.options.volume || !input.options.voiceVolume) stopBoothVoice();
    } });
  const controls = createMatchControls(game, act, audio, canvas, uiRoot, setPhase);
  const ui = createUi(uiRoot, input, match, act, audio.radio, controls.display);
  const tuner = createRadioWheel(uiRoot, input, audio);
  const loop = createLoop({ before, tick: match.tick, draw });
  loop.teamActive=()=>!!match.world.sports?.match;
  loop.pace = (dt) => match.pace(dt) * (tuner.open ? 0.18 : 1);
  act.configure();
  let loading = false;
  function setPhase(phase) {
    if (phase !== 'playing') tuner.cancel();
    game.phase = phase;
    controls.phase(phase);
    match.world.calm = phase === 'title' || phase === 'garage';
    loop.running = !['comic', 'paused', 'building', 'photo'].includes(phase);
    ui.setPhase(phase, garage.testing ? 'garage' : shop.testing);
    input.flush();
    match.local?.flush();
  }
  function play() {
    game.from = 'playing';
    ui.pause.hide();
    setPhase('playing');
  }
  async function begin(mode, intro = false) {
    if (loading) return;
    rounds.mode = mode;
    rounds.waiting = mode === 'fight' && rounds.selected === 'classic' && !rounds.prepare(0);
    if (rounds.waiting) {
      ui.pause.hide();
      return;
    }
    loading = true;
    const target = () => (mode === 'fight' ? rounds.destination : rounds.arena), arena = target();
    if (arenas.coldWorld(arena) && (!await arenas.prepareWorld(arena) || arena !== target())) {
      loading = false;
      return;
    }
    ui.training.stop();
    if (game.phase === 'garage') garage.close();
    garage.testing = false;
    shop.testing = false;
    try {
      if (mode === 'duel') {
        const spec = CONTESTANTS[intro] ?? PAIRS[match.player.def.id] ?? CONTESTANTS.mara;
        rounds.fighter = spec.machine;
        await match.duel(spec.id, rounds.level);
      } else await (mode === 'fight' ? rounds.fight() : rounds.practise(intro));
    } catch(error) {
      loading=false;
      arenas.current=match.world.place.name;
      console.error(error);
      ui.pause.show(error.message);
      return;
    }
    if (mode === 'practice') ui.training.start(intro);
    loading = false;
    play();
    if (document.hidden) pause('');
  }
  function resume() {
    if (game.phase === 'results') return;
    if (game.from === 'playing') {
      if (!story.active && rounds.mode !== 'duel' && rounds.stale) begin('fight');
      else play();
      return;
    }
    ui.pause.hide();
    input.menu.arrowsOnly = true;
    setPhase('building');
  }

  async function workOn() {
    if (game.phase === 'garage') return;
    ui.training.stop();
    const back = garage.testing;
    ui.pause.hide();
    match.rumble.stop();
    input.keys.unlock();
    shop.testing = false;
    game.from = 'playing';
    await garage.open(rounds.fighter, back);
    setPhase('garage');
  }
  function tryOut() {
    garage.test();
    play();
  }
  function toTitle() {
    story.leave();
    if (game.phase === 'garage') garage.close();
    match.rumble.stop();
    input.keys.unlock();
    ui.training.stop();
    match.world.slow.left = 0;
    stopBoothVoice();
    shop.testing = false;
    input.menu.arrowsOnly = false;
    game.from = 'playing';
    rounds.waiting = false;
    garage.testing = false;
    if(match.world.place.tokyo){
      // Leaving the city should release it, not fetch and rebuild it behind the title.
      arenas.cancelPending();
      const booth=arenaPlan(EMPTY_YARD);
      arenas.current=booth.name;
      match.go(booth);
    }else arenas.go(arenas.coldWorld(rounds.arena) ? rounds.city : rounds.arena)?.catch(console.error);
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
  function test() {
    shop.close();
    shop.enter();
    play();
  }
  function finish(bout) {
    if (bout.story) return story.finish(bout);
    rounds.lastCareer = rounds.complete(placeIn(bout,match.player,match.world.fighters.length),
      match.world.fighters.filter(f=>f!==match.player).map(f=>({id:f.def.id,rank:placeIn(bout,f,
      match.world.fighters.length)})));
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
  function atTitle(dt) {
    if (rounds.waiting) {
      if (rounds.prepare()) begin('fight');
    } else {
      rounds.prepare();
      ui.title.step(dt);
    }
    input.latched = 0;
    clearCommand(input.command);
  }
  function turnMoves() {
    const pages = ACT.weaponPrev | ACT.weaponNext;
    if (input.latched & pages) ui.turnMoves(input.latched & ACT.weaponNext ? 1 : -1);
    input.latched &= ~pages;
  }
  function before(dt) {
    input.partnership = game.phase === 'playing' && match.partnership.available && !garage.testing && !shop.testing;
    const { wantsPause, lost, secondLost } = controls.poll(dt);
    if (!input.partnership) input.latched &= ~(ACT.pilot | ACT.recall);
    if (game.phase === 'photo') return controls.photo(dt);
    if (rounds.waiting && game.phase !== 'title') {
      if (rounds.prepare()) begin('fight');
      input.latched = 0;
      return;
    }
    if (loading) return;
    if (game.phase === 'playing' && !lost && !secondLost && !wantsPause) tuner.step(match);
    if (game.phase === 'comic') story.step(dt);
    else if (game.phase === 'title') atTitle(dt);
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
    } else if (secondLost) {
      pause('Player 2 controller disconnected. Reconnect to continue.');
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
    if(game.phase!=='playing')stage.club=null;
    if (game.phase === 'photo') return controls.drawPhoto();
    if (game.phase === 'comic') return audio.update(dt, game, 1, stage.camera);
    const covered = game.phase === 'title' && ui.title.coversStage;
    if (game.phase === 'building') shop.builder.draw(dt);
    else if (game.phase === 'paused') {
      if (match.settling()) match.draw(1, 0, dt, false);
    } else {
      const { command } = input;
      if (!covered) match.draw(alpha, flow, dt, game.phase === 'title' || game.phase === 'garage');
      story.meter();
      ui.update(match, isHeld(command, ACT.aim) && match.isRobot(), isHeld(command, ACT.board), stage.camera, dt);
    }
    audio.update(dt, game, dt > 0 ? flow / dt : 1, stage.camera);
    if (covered) return;
    if (game.phase !== 'playing' || !match.drawSplit(controls.display)) {
      stage.draw(game.phase === 'building' ? null : match.panels.panel);
    }
    highlights.capture();
  }
  match.world.events.on('boutOver', finish);
  function start() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && game.phase === 'playing') pause('');
    });
    addEventListener('blur', controls.blur);
    addEventListener('pagehide', () => shop.keep());
    // Capture only on a canvas click. Locking during level load can queue mouse events behind a slow first frame.
    canvas.addEventListener('mousedown', () => {
      if (game.phase === 'playing' && !input.keys.locked) input.keys.lock();
    });
    input.keys.onLockChange = (locked) => {
      if (!locked && game.phase === 'playing' && !controls.display.hasFocus()) pause('');
    };
    // A window in the background is slowed down by the browser, so its frame rate says nothing.
    loop.onSecond = (fps) => {
      ui.showFps(fps);
      if (!controls.focused()) return;
      stage.watchFrameRate(fps);
      match.scenery.weather.rain.thin(QUALITY.steps[stage.quality.step].rain);
    };
    loop.start();
    if (!smallTest) audio.load();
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
