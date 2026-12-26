import { elmReady, elmWorld } from '../elm-city/world-data.js';
import { timberWorld } from './timber-world.js';
import { gildedWorld } from './gilded-world.js';

const entries=[['Elm City Armageddon',elmWorld],['Timberfall',timberWorld],['Gilded Apocalypse',gildedWorld]];
export const worldNames=()=>entries.filter(([name])=>name!=='Elm City Armageddon'||elmReady()).map(([name])=>name);
export const worldByName=name=>entries.find(([label])=>label===name)?.[1];
