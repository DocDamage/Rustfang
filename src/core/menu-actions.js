// What the pause menu and title can ask of the game, in one place.
import { FIGHTER_IDS, FIGHTERS } from '../config/fighters.js';
import { TRAVERSAL } from '../config/traversal.js';

export function createMenuActions(game, match, arenas, shop, rounds, { resume, build, test, begin, garage, workOn }) {
  const def = () => FIGHTERS[rounds.fighter];
  const inFight = () => Boolean(match.world.bout);

  const act = {
    resume, build, test, garage: workOn,
    /** Which main menu to show. */
    mode() {
      if (game.phase === 'results') return 'results';
      if (game.from === 'title') return 'title';
      if (game.from === 'building') return 'building';
      if (garage.testing) return 'yard';
      return shop.testing ? 'testing' : inFight() ? 'fighting' : 'playing';
    },
    rounds,
    startMode(id) { rounds.career.active = null; rounds.select(id); begin('fight'); },
    startCareer(id) {
      const event = rounds.career.start(id);
      if (event) { rounds.select(event); begin('fight'); }
    },
    spawnSandbox(kind) {
      if (match.world.bout?.mode?.rules.id !== 'sandbox') return;
      const f = match.player, b = f.body;
      match.world.props.spawn(kind, b.x + Math.sin(f.yaw) * 9, b.y + 2,
        b.z + Math.cos(f.yaw) * 9, 0, 0, 0);
      resume();
    },
    nextCareer() {
      if (rounds.career.current) { rounds.select(rounds.career.current); begin('fight'); }
    },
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
      if (!FIGHTERS[id]) return;
      rounds.fighter = id;
      if (!inFight()) match.choose(id); // in a match it waits for the next one
    },
    nextFighter(direction) {
      const count = FIGHTER_IDS.length;
      act.pick(FIGHTER_IDS[(FIGHTER_IDS.indexOf(rounds.fighter) + direction + count) % count]);
    },
    arenaName: () => rounds.arena,
    arenas: arenas.names,
    pickArena(name) {
      rounds.arena = name;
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
