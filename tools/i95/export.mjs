import {writeFile,readFile} from 'node:fs/promises';
import {registerWorldLoaders,coldWorld,worldByName} from '../../src/stages/world/registry.js';
import {loadElmWorld} from '../../src/stages/elm-city/world-data.js';
global.fetch=async url=>new Response(await readFile(url));
registerWorldLoaders(loadElmWorld);
const name='Downtown New Haven';
await coldWorld(name)();
const p=worldByName(name)(),dir=process.argv[2];
await writeFile(dir+'/roads.json',JSON.stringify(p.roads.map(a=>[a.name,a.path])));
await writeFile(dir+'/nyroads.json',JSON.stringify(p.nycPlan.roads.filter(a=>
  a.kind.includes('motorway')).map(a=>[a.kind,a.path])));
