import { BOSS_VARIANTS } from '../modes/variants.js';
import { CUSTOM, modeById, rulesFor } from '../modes/catalog.js';
import { createCareer } from '../modes/career.js';
import { circuitNames } from '../modes/circuits.js';
// What is being played: a match or practice, how hard, and where. Starts both, and knows when a choice needs a restart.
import { chooseRule } from './form-rules.js';
import { openVenue, venueOf, venuesOf } from '../sports/venues.js';
import { FIGHTER_IDS } from '../config/fighters.js';
import { LEVEL } from '../config/bots.js';
import { LEVELS } from '../config/bout.js';
import { recall, remember } from './storage.js';

const KEY = 'rustfang.round.v1';
const READY_BUDGET = 28; // milliseconds a frame spent finishing the other machines while the player waits

export function createRounds(match, arenas, eligible = () => FIGHTER_IDS, locker) {
  const saved = recall(KEY) ?? {};
  const custom = { ...CUSTOM, ...(recall('rustfang.custom.v1') ?? {}), id: 'custom', name: 'Custom Match' };
  const rounds = {
    selected: 'classic', custom, career: createCareer(locker),
    circuit: 'Auto circuit', bossTarget:'', venues: { ...(recall('rustfang.venues.v1') ?? {}) },
    venue: (sport) => venueOf(sport, rounds.venues[sport]),
    nextVenue(sport, n) {
      const all = venuesOf(sport), at = all.indexOf(rounds.venue(sport));
      rounds.venues[sport] = all[(at + n + all.length) % all.length].id;
      remember('rustfang.venues.v1', rounds.venues);
    },
    /** The place the next match is in: a ball game has a court of its own to go to. */
    get destination() {
      const { sport } = rounds.preset ?? {};
      return sport ? rounds.venue(sport).world : rounds.arena;
    },
    nextBossTarget(n) { const ids=['',...BOSS_VARIANTS.map(v=>v.id).filter(id=>id!==rounds.fighter)];
      rounds.bossTarget=ids[(Math.max(0,ids.indexOf(rounds.bossTarget))+n+ids.length)%ids.length]; },
    get preset() { return rounds.selected === 'custom' ? custom : modeById(rounds.selected); },
    select(id) { rounds.selected = id; rounds.mode = 'fight'; rounds.endless = false; },
    nextCircuit(n) { const a = circuitNames(); rounds.circuit = a[(a.indexOf(rounds.circuit)+n+a.length)%a.length]; },
    changeCustom(name,value) { custom[name]=value; remember('rustfang.custom.v1',custom); },
    complete(place, opponents) {
      const result = rounds.careerEvent && rounds.careerEvent === rounds.career.current
        ? rounds.career.record(place, opponents) : null;
      rounds.careerEvent = null; return result;
    },
    mode: saved.mode === 'practice' ? 'practice' : 'fight',
    level: Number.isInteger(saved.level) && LEVELS[saved.level] ? saved.level : 1,
    rule: saved.rule ?? 'hybrid',
    city: arenas.city ?? arenas.current, endless: false,
    arena: arenas.names().includes(saved.arena) ? saved.arena : arenas.current,
    fighter: eligible().includes(saved.fighter) ? saved.fighter : match.player.def.id,
    bots: [1, 2, 3, 4, 5].includes(saved.bots) ? saved.bots : 5,
    sinking: saved.sinking !== false,
    keep,
    restore() {
      const last = recall(KEY);
      if (!last?.arena || !arenas.names().includes(last.arena)) return;
      rounds.arena = last.arena;
      rounds.rule = last.rule ?? 'hybrid';
      arenas.rules = arenas.modes(last.arena).includes(last.rules) ? last.rules : 'Brawl';
      if (eligible().includes(last.fighter)) rounds.fighter = last.fighter;
      if (Number.isInteger(last.bots) && last.bots >= 1 && last.bots <= 5) rounds.bots = last.bots;
      rounds.sinking = last.sinking !== false;
      preview();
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
        || (!bout.mode && (bout.rule ?? 'hybrid') !== chooseRule(arenas.rules, rounds.rule))
        || (bout.mode?.rules.sport && match.world.place.venue?.id !== rounds.venue(bout.mode.rules.sport).id)
        || (match.world.show && match.world.show.mode !== arenas.rules)
        || (bout.mode?.rules.id !== 'tag' && rounds.fighter !== match.player.def.id));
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
      rounds.careerEvent = rounds.career.current === rounds.selected ? rounds.selected : null;
      keep();
      await match.choose(rounds.fighter);
      const mode = rounds.selected === 'classic' ? null : rulesFor(rounds.selected, rounds.selected === 'custom'
        ? custom : {bossTarget:rounds.bossTarget});
      if (mode?.objective === 'race' && !['Auto circuit','Selected arena'].includes(rounds.circuit))
        rounds.arena = rounds.circuit;
      else if (mode?.id === 'death-race' && rounds.circuit === 'Auto circuit') rounds.arena='Foundry Loop';
      else if (mode?.id === 'rally' && rounds.circuit === 'Auto circuit') rounds.arena='Quarry Run';
      else if (mode?.id === 'vertical') rounds.arena='Vertical Foundry';
      else if (mode?.group === 'world' && !arenas.isWorld(rounds.arena)) rounds.arena=rounds.city;
      arenas.cancelPending?.();
      arenas.current = rounds.arena;
      const court = mode?.sport ? rounds.venue(mode.sport) : null;
      const place = court ? openVenue(arenas.plan(court.world), court) : arenas.plan(rounds.arena);
      if (place.prepare) await place.prepare();
      place.endless = rounds.endless && rounds.arena === rounds.city;
      place.sinkOff = !rounds.sinking && !place.endless;
      const rule = place.endless ? 'hybrid' : chooseRule(arenas.rules, rounds.rule);
      await match.fight(place, rounds.level, rounds.bots, null, rule, mode);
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
      } else await arenas.go(rounds.arena);
    },
  };

  function preview() {
    if (arenas.coldWorld?.(rounds.arena)) return;
    if (rounds.arena !== arenas.current || arenas.modes(rounds.arena).length)
      arenas.go(rounds.arena)?.catch(console.error);
  }
  function keep() {
    const { mode, level, arena, fighter, bots, sinking, endless } = rounds;
    if (mode === 'fight' && !endless) {
      remember(KEY, { mode, level, arena, fighter, bots, sinking, rule: rounds.rule, rules: arenas.rules });
    } else remember(KEY, { ...recall(KEY), mode, level });
  }
  if (arenas.modes(rounds.arena).includes(saved.rules)) arenas.rules = saved.rules;
  preview();
  if (rounds.fighter !== match.player.def.id) match.choose(rounds.fighter);
  return rounds;
}
