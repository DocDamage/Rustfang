// What the pause menu and title can ask of the game, in one place.
import { finishMode } from './bout.js';
import { variantOf } from '../modes/variants.js';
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
      match.world.props.sandboxPlace(kind, b.x + Math.sin(f.yaw) * 9, b.y,
        b.z + Math.cos(f.yaw) * 9, f.yaw);
      resume();
    },
    sandboxAdd: async id => {await match.spawnSandboxFighter(id);resume();},
    sandboxRemove() {match.removeSandboxFighter();resume();},
    sandboxClear() {match.world.props.sandboxClear();resume();},
    bankPatrol() {
      const w=match.world,p=w.bout?.mode?.patrol;
      if(p?.endless&&p.completed>0&&w.hero.alive) {
        finishMode(w,w.hero,'Patrol shift complete: '+p.completed+' contracts');resume();
      }
    },
    sandboxPeace() {const m=match.world.bout?.mode;if(m?.rules.id==='sandbox')m.peaceful=!m.peaceful;},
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
    fighterName: () => act.profile?.records[rounds.fighter]?.alt ? variantOf(rounds.fighter)?.name ?? def().name
      : def().name,
    fighterNote: () => `${def().ride}. Signature move: ${TRAVERSAL[rounds.fighter].label.toLowerCase()}.`,
    pick(id) {
      if (!act.roster().includes(id)) return;
      rounds.fighter = id;
      if (!inFight()) match.choose(id); // in a match it waits for the next one
    },
    previewAppearance(id,alternate) {
      if(!act.roster().includes(id)||alternate&&!act.profile.records[id]?.altOwned)return;
      if(!inFight())match.choose(id,alternate);
    },
    selectAppearance(id,alternate) {
      if(!act.roster().includes(id)||alternate&&!act.profile.records[id]?.altOwned)return false;
      act.profile.records[id].alt=alternate;
      act.profile.keep();
      act.pick(id);
      return true;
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
    async pickArena(name) {
      act.selectArena(name);
      if (arenas.coldWorld?.(name) && (!await arenas.prepareWorld(name) || rounds.arena !== name)) return false;
      if (!inFight() && !garage.testing) return arenas.go(name); // the yard stays put until it is left
    },
    nextArena: (direction) => act.pickArena(arenas.beside(rounds.arena, direction)),
    async goTo(name) {
      garage.testing = false;
      try { if (await act.pickArena(name) === false) return; }
      catch(error){console.error(error);act.selectArena(arenas.current);game.ui.pause.show(error.message);return;}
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
