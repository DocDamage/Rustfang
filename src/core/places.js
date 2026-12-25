// Places to fight in. Every place is a plan: colliders, swing bars and ropes, pads and hoops, dummy homes, a spawn.
import { buildArena } from '../arena/build.js';
import { buildCity } from '../city/city.js';
import { CITY_LAYOUT } from '../city/layout.js';
import { lotPlan } from '../lot/lot.js';

export const cityPlan = () => buildCity(CITY_LAYOUT);
export const arenaPlan = (layout) => buildArena(layout);
export { lotPlan };
