import { Group } from 'three';
import { PARTS } from '../config/parts.js';
import { FIGHTERS, FIGHTER_IDS } from '../config/fighters.js';
import { createBook } from '../ui/story-book.js';
import { eligible, habits, itinerary, selection, tickets } from './progress.js';
import { SECRET, faceBoss } from './encounter.js';
import { epilogue, prize, prologue, setback, turnPage } from './script.js';

const load = {
  'iron-tithe': () => Promise.all([import('./iron-tithe.js'), import('../render/iron-tithe.js')]),
  prismwrit: () => Promise.all([import('./prismwrit.js'), import('../render/prismwrit.js')]),
  till: () => Promise.all([import('./till.js'), import('../render/till/view.js')]),
};

function release(root) {
  if (!root) return;
  root.removeFromParent();
  const used = new Set();
  root.traverse(({ geometry, material }) => {
    if (geometry) used.add(geometry);
    for (const m of [material].flat()) if (m) {
      used.add(m);
      if (m.map) used.add(m.map);
    }
  });
  for (const resource of used) resource.dispose();
}

export function createStory(game, uiRoot, act, profile, locker, setPhase) {
  const { match, input } = game;
  const { player, world } = match;
  const save = tickets(profile);
  const book = createBook(uiRoot, game, () => act.home());
  let run, root, busy;
  const rival = () => run.match === 5 ? run.boss || 'till' : itinerary(run.id)[run.match];

  function stop() {
    game.ui.pause.hide();
    setPhase('comic');
    match.rumble.stop();
    input.keys.unlock();
    world.slow.left = 0;
  }
  function show(pages, after) {
    stop();
    book.show(pages, after);
  }
  function play() {
    game.quiet = false;
    book.close();
    game.play();
    if (document.hidden) game.pause('');
  }
  function leave() {
    game.quiet = false;
    book.close();
    run = null;
    release(root);
    root = null;
  }
  function ahead() {
    save.store(run);
    game.quiet = run.match === 5 && !run.boss;
    const pages = game.quiet && run.phase ? turnPage(run.phase) : prologue(run, rival());
    show(pages, start);
  }
  function enter(id, boss = '', resume = false) {
    if (busy || !selection(profile).includes(id) || !FIGHTER_IDS.includes(id)) return;
    if (boss && (!SECRET[boss] || boss === id || !eligible(boss, profile))) return;
    const key = boss ? 'side-' + boss : id;
    run = resume && save.runs[key] || { id, match: boss ? 5 : 0, boss, phase: 0, attempts: 0,
      parts: { ...locker.build(id).parts } };
    act.rounds.fighter = run.id;
    ahead();
  }

  function mount(story, [logic, art]) {
    root = new Group();
    const update = art.makeView(root);
    const spec = logic.TILL ?? SECRET[story.rival];
    story.start = () => {
      faceBoss(world, spec, logic.pattern, run.phase, (phase) => {
        if (run.phase === phase) return;
        run.phase = phase;
        run.memory = habits(world.encounter.memory);
        save.store(run);
        if (!run.boss) show(turnPage(phase), play);
      }, habits(run.memory));
    };
    story.draw = (stage, cast, dt) => update(world, world.encounter, dt, stage, cast);
  }

  async function start() {
    if (busy || !run) return;
    busy = true;
    stop();
    try {
      const { id, parts } = run;
      release(root);
      root = null;
      const story = { rival: rival(), boss: run.match === 5, number: run.match + 1 };
      if (story.boss) mount(story, await load[story.rival]());
      await match.choose(id);
      match.wear(id, { ...profile.equip(id, locker.build(id)), parts });
      const name = story.boss ? SECRET[story.rival]?.arena ?? 'Empty yard' : act.rounds.city;
      const place = game.arenas.plan(name);
      place.sinkOff = true;
      if (!story.boss) place.plan = { ...place.plan, starts: [[0, -20, 0], [0, 20, Math.PI]] };
      game.arenas.current = name;
      await match.fight(place, act.rounds.level, 1, story);
      if (root) game.stage.scene.add(root);
      play();
    } catch (err) {
      console.error(err);
      show([{ src: 'assets/covers/till.webp', label: 'TICKET HELD', time: Infinity,
        words: 'The ride could not load. Your checkpoint is safe. Try again or return to the title.' }], start);
    } finally {
      busy = false;
    }
  }

  function finish(bout) {
    if (!run) return;
    if (bout.winner !== player) {
      run.attempts++;
      save.store(run);
      return show(setback(run), start);
    }
    if (run.match < 5) {
      run.parts = { ...player.build, ...player.stolen };
      for (const part of bout.spoils ?? []) run.parts[PARTS[part].slot] = part;
      run.match++;
      return ahead();
    }
    const { boss, id } = run;
    const first = !profile.storyCleared;
    if (boss) {
      if (!profile.secrets.includes(boss)) {
        profile.secrets.push(boss);
        locker.master(boss);
      }
    } else {
      profile.records[id].ending = FIGHTERS[id].name + ' • Wish granted';
      profile.storyCleared = true;
    }
    profile.keep();
    save.clear(run);
    show(boss ? prize(boss) : epilogue(id, first), act.home);
  }
  return {
    runs: save.runs, enter, finish, leave, retry: start, step: book.step, meter: book.meter,
    get active() { return Boolean(run); },
    replay(id) { if (profile.records[id]?.ending) show(epilogue(id), act.home); },
  };
}
