import {route} from '../../src/stages/crossroads/routes.js';
import {roads} from '../../src/stages/crossroads/connections.js';
import {bronxApproach} from '../../src/stages/crossroads/bronx-approach.js';
export function south(p){
 const chain=roads.filter(([name,,a])=>name==='95-S'&&a.at(-1)[0]<2500&&
   a[0][0]>=-16375).sort((a,b)=>b[2][0][0]-a[2][0][0]);
 const path=[];
 const append=a=>{
  if(path.length){
   const [x,z]=path.at(-1),[u,v]=a[0];
   if(Math.hypot(x-u,z-v)>1)throw Error('Gap '+[x,z,u,v]);
   path.pop();
  }
  path.push(...a);
 };
 for(const [,,a] of chain)append(a.slice().reverse());
 const sound=p.transit.cars.find(c=>c.path.name==='95-S').path;
 const cut=sound.path.findIndex(([x])=>x===path.at(-1)[0]);
 append(sound.path.slice(0,cut+1).reverse());
 path.push(...bronxApproach(p.nycPlan,path.at(-1)));
 const line=route(path,9);
 console.log('road',line.len,line.path[0],line.path.at(-1));
 return line;
}
