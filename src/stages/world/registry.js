import {gates} from '../crossroads/network.js';
import {destinations} from '../elm-city/region/index.js';
import { districts } from '../elm-city/neighborhoods.js';
import { FAIR_ENTRY } from '../elm-city/fair-haven.js';
import { elmReady, elmWorld } from '../elm-city/world-data.js';
import { timberWorld } from './timber-world.js';
import { gildedWorld } from './gilded-world.js';

import {destinations as tokyoStarts} from '../tokyo/destinations.js';
import {tokyoWorld} from '../tokyo/world.js';
import { vegasStarts, vegasWorld } from './vegas.js';

const entries=[['Elm City Armageddon',elmWorld,true],['Timberfall',timberWorld],['Gilded Apocalypse',gildedWorld],
  ['Tokyo',tokyoWorld],...tokyoStarts.map(([name])=>[name,()=>tokyoWorld(name)]),
  ['Las Vegas',vegasWorld],...vegasStarts.map(([name])=>[name,()=>vegasWorld(name)]),
  [FAIR_ENTRY,()=>elmWorld(FAIR_ENTRY),true],
  ...[...districts,...destinations].map(([name])=>[name,()=>elmWorld(name),true]),...gates.map(([name])=>[name,()=>elmWorld(name),true])];
export const worldNames=()=>entries.filter(([,,elm])=>!elm||elmReady()).map(([name])=>name);
export const worldByName=name=>entries.find(([label])=>label===name)?.[1];
