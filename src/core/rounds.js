// What is being played: a match or practice, how hard, and where. Starts both, and knows when a choice needs a restart.
import { FIGHTER_IDS } from '../config/fighters.js';
import { LEVEL } from '../config/bots.js';
import { LEVELS } from '../config/bout.js';
import { recall, remember } from './storage.js';

const KEY = 'rustfang.round.v1';
const READY_BUDGET = 28; // milliseconds a frame spent finishing the other machines while the player waits

export function createRounds(match, arenas) {
  const saved = recall(KEY) ?? {};
  const rounds = {
    mode: saved.mode === 'practice' ? 'practice' : 'fight',
    level: Number.isInteger(saved.level) && LEVELS[saved.level] ? saved.level : 1,
    city: arenas.current, endless: false,
    arena: arenas.names().includes(saved.arena) ? saved.arena : arenas.current,
    fighter: FIGHTER_IDS.includes(saved.fighter) ? saved.fighter : match.player.def.id,
    bots: [1, 2, 3, 4, 5].includes(saved.bots) ? saved.bots : 5,
    sinking: saved.sinking !== false,
    keep,
    restore() {
      const last = recall(KEY);
      if (!last?.arena || !arenas.names().includes(last.arena)) return;
      rounds.arena = last.arena;
      arenas.rules = arenas.modes(last.arena).includes(last.rules) ? last.rules : 'Brawl';
      if (FIGHTER_IDS.includes(last.fighter)) rounds.fighter = last.fighter;
      if (Number.isInteger(last.bots) && last.bots >= 1 && last.bots <= 5) rounds.bots = last.bots;
      rounds.sinking = last.sinking !== false;
      arenas.go(rounds.arena);
      match.choose(rounds.fighter);
    },
    /** Set while a match is waiting for the other machines to be put together. */
    waiting: false,
    get levelName() { return LEVELS[rounds.level]; },
    /** How many of the machines are ready, from 0 to 1. */
    get ready() { return match.cast.ready; },
    /** True when something chosen in the menu only takes effect in a new match. */
    get stale() {
      const { bout } = match.world;
      return Boolean(bout) && (bout.level !== rounds.level || rounds.arena !== arenas.current
        || (match.world.show && match.world.show.mode !== arenas.rules)
        || rounds.fighter !== match.player.def.id);
    },
    /** Steps through the three difficulties and practice, for the title. */
    nextMode(direction) {
      const at = rounds.mode === 'practice' ? LEVELS.length : rounds.level;
      const next = (at + direction + LEVELS.length + 1) % (LEVELS.length + 1);
      rounds.mode = next === LEVELS.length ? 'practice' : 'fight';
      if (next < LEVELS.length) rounds.level = next;
      keep();
    },
    nextLevel(direction) {
      rounds.setLevel((rounds.level + direction + LEVELS.length) % LEVELS.length);
    },
    setLevel(index) {
      rounds.level = index;
      if (match.world.bout) match.world.bout.level = index;
      for (const brain of match.crew?.brains ?? []) {
        brain.level = LEVEL[index];
        brain.f.aimError = brain.level.aim;
      }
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
      keep();
      await match.choose(rounds.fighter);
      arenas.current = rounds.arena;
      const place = arenas.plan(rounds.arena);
      place.endless = rounds.endless && rounds.arena === rounds.city;
      place.sinkOff = !rounds.sinking && !place.endless;
      await match.fight(place, rounds.level, rounds.bots);
    },
    /** Leaves the match and goes back to the dummies. */
    async practise(intro = false) {
      rounds.mode = 'practice';
      keep();
      await match.choose(rounds.fighter);
      if (intro) {
        const place = arenas.plan(rounds.city);
        place.homes = place.homes.slice(0, 1);
        arenas.current = rounds.city;
        match.go(place);
      } else arenas.go(rounds.arena);
    },
  };

  function keep() {
    const { mode, level, arena, fighter, bots, sinking, endless } = rounds;
    if (mode === 'fight' && !endless) {
      remember(KEY, { mode, level, arena, fighter, bots, sinking, rules: arenas.rules });
    } else remember(KEY, { ...recall(KEY), mode, level });
  }
  if (arenas.modes(rounds.arena).includes(saved.rules)) arenas.rules = saved.rules;
  if (rounds.arena !== arenas.current || arenas.modes(rounds.arena).length) arenas.go(rounds.arena);
  if (rounds.fighter !== match.player.def.id) match.choose(rounds.fighter);
  return rounds;
}
