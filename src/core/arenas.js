// Which places can be played, and moving the fight between them.
import { createLayouts, fromText, toText } from '../arena/layouts.js';
import { arenaPlan, cityPlan } from './places.js';
import { findStage, stageNames, stagePlan } from '../stages/registry.js';
import { worldByName, worldNames } from '../stages/world/registry.js';

export function createArenas(match) {
  const city = match.world.place;
  const layouts = createLayouts();
  const arenas = {
    layouts,
    current: city.name,
    names: () => [...new Set([city.name, ...worldNames(),
      ...stageNames().filter(name=>!worldByName(name)), ...layouts.names()])],
    /** A fresh copy of a place, with nothing broken in it yet. */
    plan: (name) => {
      if (name === city.name) return cityPlan();
      const wide=worldByName(name);
      if(wide)return wide();
      const stage = findStage(name);
      return stage ? stagePlan(stage) : arenaPlan(layouts.get(name));
    },
    /** Goes to a place by name and puts the player at its start. */
    go(name) {
      arenas.current = name;
      match.go(arenas.plan(name));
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
