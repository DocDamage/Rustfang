// Which places can be played, and moving the fight between them.
import { venue, VENUES, GRAND_PRIX } from '../arena/venues.js';
import { ROME, RACE } from '../config/spectacle.js';
import { createLayouts, fromText, toText } from '../arena/layouts.js';
import { arenaPlan, cityPlan } from './places.js';
import { findStage, stageNames, stagePlan } from '../stages/registry.js';
import { coldWorld, prepareWorld, worldByName, worldNames } from '../stages/world/registry.js';

export function createArenas(match) {
  const city = match.world.place.kind === 'city' ? match.world.place : cityPlan();
  const layouts = createLayouts();
  let request=0;
  const arenas = {
    layouts, coldWorld, prepareWorld,
    current: match.world.place.name, city: city.name,
    rules: 'Brawl',
    isWorld: (name) => name === city.name || Boolean(worldByName(name)),
    modes: (name) => VENUES.includes(name) ? (name === GRAND_PRIX ? RACE : ROME) : [],
    change(name, dir) {
      const choices = arenas.modes(name);
      if (!choices.length) return;
      arenas.rules = choices[(choices.indexOf(arenas.rules) + dir + choices.length) % choices.length];
    },
    names: () => [...new Set([city.name, ...VENUES, ...worldNames(), ...stageNames(), ...layouts.names()])],
    /** A fresh copy of a place, with nothing broken in it yet. */
    plan(name) {
      if (name === city.name) return cityPlan();
      if (VENUES.includes(name)) return venue(name, arenas.rules);
      const world = worldByName(name);
      if (world) return world();
      const stage = findStage(name);
      return stage ? stagePlan(stage) : arenaPlan(layouts.get(name));
    },
    /** Goes to a place by name and puts the player at its start. */
    cancelPending() { request++; },
    go(name) {
      arenas.current = name;
      const target=arenas.plan(name),token=++request;
      if(target.prepare)return target.prepare().then(()=>{
        if(token===request&&arenas.current===name)match.go(target);
      }).catch(error=>{
        if(token!==request)return;
        arenas.current=match.world.place.name;
        throw error;
      });
      match.go(target);
    },
    /** The name `direction` steps along the list from `from`. */
    beside(from, direction) {
      const names = arenas.names();
      return names[(names.indexOf(from) + direction + names.length) % names.length];
    },
    toText, fromText,
  };
  return arenas;
}
