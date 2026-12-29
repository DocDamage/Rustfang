import {waterName} from '../coco/park.js';
import {valleyNames} from '../valley/install.js';
import {campusNames} from '../schools/install.js';
import {connecticut} from '../sports/grounds.js';
import {places} from '../river/places.js';
import {clubStarts} from '../crossroads/venues.js';
import {nyStarts} from '../crossroads/ny-starts.js';
import {connectedWorld} from '../crossroads/connected.js';
import {loadWestchester,westReady} from '../crossroads/westchester.js';
import {nycStarts,nycWorld} from '../nyc/world.js';
import {loadNYC,nycReady} from '../nyc/atlas.js';
import {loadRio,rioReady} from '../rio/atlas.js';
import {rioStarts,rioWorld} from '../rio/world.js';
import {loadOrlando,orlandoReady} from './grift-orlando.js';
import {parkStarts,griftworld} from './griftworld.js';
import { vegasReady } from '../vegas/map.js';
import { neonCircuit } from './neon-circuit.js';
import {townStarts} from '../crossroads/towns.js';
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
  ['Neon Circuit',neonCircuit],['Las Vegas',vegasWorld,false,true],
  ...vegasStarts.map(([name])=>[name,()=>vegasWorld(name),false,true]),
  [FAIR_ENTRY,()=>elmWorld(FAIR_ENTRY),true],
  ...[...districts,...destinations].map(([name])=>[name,()=>elmWorld(name),true]),
  ...nyStarts.concat(clubStarts).map(([name])=>[name,()=>connectedWorld(name),true,false,false,false,true]),
  ...gates.map(([name])=>[name,()=>elmWorld(name),true]),
  ...nycStarts.map(([name])=>[name,()=>nycWorld(name),false,false,false,false,true]),
  ...places.map(({name})=>[name,()=>elmWorld(name),true]),
  ...campusNames.concat(valleyNames,waterName).map(name=>[name,()=>elmWorld(name),true]),
  ...connecticut.map(({name})=>[name,()=>elmWorld(name),true]),
  ...townStarts.map(name=>[name,()=>elmWorld(name),true]),
  ...rioStarts.map(([name])=>[name,()=>rioWorld(name),false,false,false,true]),
  ...parkStarts.map(([name])=>[name,()=>griftworld(name),false,false,true])];
// A district shares its parent city's data. Keep the arena list available before either city is decoded.
let loaders;
const pending=new Map();
export function registerWorldLoaders(elm,vegas,show){loaders={elm,vegas,show};}
async function loadCorridor(){
  await Promise.all([elmReady()?null:loaders.elm(),loadNYC(),loadWestchester()]);
}
const connected=()=>westReady()&&nycReady()&&elmReady();
export function coldWorld(name){
  const entry=entries.find(([label])=>label===name);
  if(!loaders||!entry)return;
  if((entry[2]||entry[6])&&!connected())return loadCorridor;
  if(entry[5]&&!rioReady())return loadRio;
  if(entry[4]&&!orlandoReady())return loadOrlando;
  if(entry[3]&&!vegasReady())return loaders.vegas;
}
export function prepareWorld(name){
  const load=coldWorld(name);
  if(!load)return true;
  if(!pending.has(load)){
    const result=loaders.show(name,load).finally(()=>pending.delete(load));
    pending.set(load,result);
  }
  return pending.get(load);
}
export const worldNames=()=>entries
  .filter(([,,elm,vegas,,rio,nyc])=>loaders||(!(elm&&nyc&&!westReady())&&(!elm||elmReady())&&
    (!vegas||vegasReady())&&(!rio||rioReady())&&(!nyc||nycReady()))).map(([name])=>name);
export function worldByName(name){
  const entry=entries.find(([label])=>label===name);
  return (entry?.[2]||entry?.[6])&&connected()?()=>connectedWorld(name):entry?.[1];
}
