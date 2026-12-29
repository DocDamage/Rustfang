// Both directions matter on the divided freeways. Do not snap gaps in the graph.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {places} from '../../src/stages/river/places.js';
import {approaches} from '../../src/stages/river/approaches.js';
const roads=['inland','river'].flatMap(dir=>
  JSON.parse(gunzipSync(readFileSync('assets/stages/elm-city/'+dir+'/roads.gz')))).concat(approaches);
const graph=new Map();
function node(point){
 const key=point.join();
 if(!graph.has(key))graph.set(key,{point,out:[],back:[]});
 return graph.get(key);
}
for(const [name,,path,k,oneway,layer] of roads){
 let a=node(path[0]);
 for(let j=1;j<path.length;j++){
  const b=node(path[j]);
  a.out.push(b);b.back.push(a);
  if(!oneway){a.back.push(b);b.out.push(a);}
  if(k>=4&&!layer)a.street=b.street=name||'Local access';
  a=b;
 }
}
const hub=graph.get('14594.5,1295.7');
function reachable(dir){
 const seen=new Set([hub]);
 for(const a of seen)for(const next of a[dir])seen.add(next);
 return seen;
}
const out=reachable('out'),back=reachable('back');
for(const k of ['14590.3,1279.4','19195.1,-36007.9','19036.5,-35974.5']){
 assert(out.has(graph.get(k))&&back.has(graph.get(k)),'Disconnected seam '+k);
}
for(const {x,z,name,D,s,c} of places.filter(o=>o.x>0)){
 let best=Infinity,street;
 for(const a of out){
  if(!a.street||Math.abs(x-a.point[0])>180||!back.has(a))continue;
  const d=Math.hypot(x+(D+10)*s-a.point[0],z+(D+10)*c-a.point[1]);
  if(d<best){best=d;street=a.street;}
 }
 console.log(name,street,Math.round(best),'m from entrance approach');
 assert(best<45,name);
}
