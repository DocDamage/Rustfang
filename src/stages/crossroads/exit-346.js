// The surveyed line of northbound exit 346 swings a few metres wide of the mapped deck before both meet above
// Fulton Terrace. Carry that stretch on a span of its own, so that the street stays open underneath.
import {index,section} from '../elm-city/interstate.js';
import {ramps} from './connections.js';
import {lay} from './interchanges.js';
import {route,sample} from './routes.js';
const FROM=80,TO=125,HIGH=10.5,LOW=10.16,STEPS=9;
export function spanFulton(p){
 const path=ramps.find(([name])=>name==='95-N-346')?.[2];
 if(!path)return;
 const line=route(path,7),way={id:'ct-346-fulton',lanes:1,main:false,piers:[],p:[]},parts=[];
 for(let i=0;i<=STEPS;i++){
  const t=i/STEPS,{x,z}=sample(line,FROM+(TO-FROM)*t);
  way.p.push([x,z,HIGH+(LOW-HIGH)*t]);
  if(!i)continue;
  const s=section(way,way.p[i-1],way.p[i],(TO-FROM)*(i-1)/STEPS,i);
  s.width=s.half=3.78;s.lowClearance=true;
  s.prev=parts.at(-1);if(s.prev)s.prev.next=s;
  lay(p,s);parts.push(s);
 }
 const base=p.interstate,old=base.query,own=index(parts);
 base.ways.push(way);base.sections.push(...parts);
 base.query=(x,z)=>{
  const a=old(x,z),b=own(x,z);
  return a&&b?a.concat(b):a??b;
 };
}
