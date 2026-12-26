// What the pause menu and title can ask of the game, in one place.
import { FIGHTERS } from '../config/fighters.js';
import { TRAVERSAL } from '../config/traversal.js';

export function createMenuActions(game, match, arenas, shop, rounds, { resume, build, test, begin, garage, workOn }) {
  const def = () => FIGHTERS[rounds.fighter];
  const inFight = () => Boolean(match.world.bout);

  const act = {
    resume, build, test, garage: workOn,
    /** Which main menu to show. */
    mode() {
      if (game.phase === 'results') return 'results';
      if (game.from === 'building') return 'building';
      if (garage.testing) return 'yard';
      return shop.testing ? 'testing' : inFight() ? 'fighting' : 'playing';
    },
    rounds,
    fight: () => begin('fight'),
    practise: () => begin('practice'),
    reset() {
      match.reset();
      resume();
    },
    fighter: def,
    fighterName: () => def().name,
    fighterNote: () => `${def().ride}. Signature move: ${TRAVERSAL[rounds.fighter].label.toLowerCase()}.`,
    pick(id) {
      if (!act.roster().includes(id)) return;
      rounds.fighter = id;
      if (!inFight()) match.choose(id); // in a match it waits for the next one
    },
    nextFighter(direction) {
      const ids = act.roster();
      const count = ids.length;
      act.pick(ids[(ids.indexOf(rounds.fighter) + direction + count) % count]);
    },
    arenaName: () => rounds.arena,
    modes: () => arenas.modes(rounds.arena),
    rules: () => arenas.rules,
    changeRules(dir) {
      arenas.change(rounds.arena, dir);
      if (!inFight() && !garage.testing && arenas.current === rounds.arena) arenas.go(rounds.arena);
    },
    arenas: arenas.names,
    // Browsing districts at the booth should not rebuild a whole city on every arrow press.
    selectArena(name) {
      rounds.arena = name;
      if (!arenas.modes(name).includes(arenas.rules)) arenas.rules = 'Brawl';
    },
    browseArena: (direction) => act.selectArena(arenas.beside(rounds.arena, direction)),
    pickArena(name) {
      act.selectArena(name);
      if (!inFight() && !garage.testing) arenas.go(name); // the yard stays put until it is left
    },
    nextArena: (direction) => act.pickArena(arenas.beside(rounds.arena, direction)),
    goTo(name) {
      garage.testing = false;
      act.pickArena(name);
      if (game.phase === 'results') begin('fight');
      else resume();
    },
    layouts: () => arenas.layouts.names().map((name) => ({ name, own: arenas.layouts.isOwn(name) })),
    load(name) {
      shop.load(arenas.layouts.get(name));
      resume();
    },
    remove: arenas.layouts.remove,
    save: () => shop.save(),
    asText: () => arenas.toText(shop.builder.edit.layout),
    fromText(text) {
      const layout = arenas.fromText(text);
      if (layout) shop.load(layout);
      return Boolean(layout);
    },
    /** Stops editing. A saved arena stays loaded; unsaved work goes back to where saved arenas live. */
    leave() {
      if (game.from === 'building') shop.close();
      shop.testing = false;
      const { name } = shop.builder.edit.layout;
      act.pickArena(arenas.layouts.isOwn(name) ? name : 'Rust Bowl');
      game.from = 'playing';
      resume();
    },
  };
  return act;
}
