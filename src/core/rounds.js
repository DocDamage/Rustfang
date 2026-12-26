// What is being played: a match or practice, how hard, and where. Starts both, and knows when a choice needs a restart.
import { MODES, CUSTOM, modeById, rulesFor } from '../modes/catalog.js';
import { createCareer } from '../modes/career.js';
import { LEVELS } from '../config/bout.js';
import { recall, remember } from './storage.js';

const KEY = 'rustfang.round.v1';
const READY_BUDGET = 28; // milliseconds a frame spent finishing the other machines while the player waits

export function createRounds(match, arenas, locker) {
  const saved = recall(KEY) ?? {};
  const custom = { ...CUSTOM, ...(recall('rustfang.custom.v1') ?? {}), id: 'custom', name: 'Custom Match' };
  const rounds = {
    selected: [...MODES.map(m => m.id), 'custom'].includes(saved.selected) ? saved.selected : 'classic',
    custom, career: createCareer(locker),
    get preset() { return rounds.selected === 'custom' ? custom : modeById(rounds.selected); },
    select(id) { rounds.selected = id; rounds.mode = 'fight'; },
    changeCustom(name, value) { custom[name] = value; remember('rustfang.custom.v1', custom); },
    mode: saved.mode === 'practice' ? 'practice' : 'fight',
    level: Number.isInteger(saved.level) && LEVELS[saved.level] ? saved.level : 1,
    arena: arenas.current,
    fighter: match.player.def.id,
    /** Set while a match is waiting for the other machines to be put together. */
    waiting: false,
    get levelName() { return LEVELS[rounds.level]; },
    /** How many of the machines are ready, from 0 to 1. */
    get ready() { return match.cast.ready; },
    /** True when something chosen in the menu only takes effect in a new match. */
    get stale() {
      const { bout } = match.world;
      return Boolean(bout) && (bout.level !== rounds.level || rounds.arena !== arenas.current
        || (bout.mode?.rules.id !== 'tag' && rounds.fighter !== match.player.def.id));
    },
    /** Steps through the three difficulties and practice, for the title. */
    nextMode(direction) {
      const ids = [...MODES.map(m => m.id), 'custom', 'practice'];
      const at = ids.indexOf(rounds.mode === 'practice' ? 'practice' : rounds.selected);
      const next = ids[(at + direction + ids.length) % ids.length];
      if (next === 'practice') rounds.mode = 'practice';
      else rounds.select(next);
      rounds.career.active = null;
      keep();
    },
    nextLevel(direction) {
      rounds.level = (rounds.level + direction + LEVELS.length) % LEVELS.length;
      keep();
    },
    /** Builds machines while nothing else is going on. Returns true once every one of them is ready. */
    prepare(budget = 3) {
      if (match.cast.ready < 1) match.cast.prepare(rounds.waiting ? READY_BUDGET : budget);
      return match.cast.ready >= 1;
    },
    /** Starts a new match with everything as chosen. */
    async fight() {
      rounds.mode = 'fight';
      rounds.careerEvent = rounds.career.current === rounds.selected ? rounds.selected : null;
      keep();
      await match.choose(rounds.fighter);
      arenas.current = rounds.arena;
      const rules = rounds.selected === 'classic' ? null : rulesFor(rounds.selected,
        rounds.selected === 'custom' ? custom : {});
      await match.fight(arenas.plan(rounds.arena), rounds.level, rules);
    },
    complete(place) {
      const result = rounds.careerEvent && rounds.careerEvent === rounds.career.current
        ? rounds.career.record(place) : null;
      rounds.careerEvent = null;
      return result;
    },
    /** Leaves the match and goes back to the dummies. */
    async practise() {
      rounds.mode = 'practice';
      keep();
      await match.choose(rounds.fighter);
      arenas.go(rounds.arena);
    },
  };

  function keep() {
    remember(KEY, { mode: rounds.mode, level: rounds.level, selected: rounds.selected });
  }
  return rounds;
}
