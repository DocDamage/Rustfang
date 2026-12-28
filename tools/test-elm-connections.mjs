// Test connectivity on the imported centerlines independently of rendering or simulation.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {towns} from '../src/stages/crossroads/towns.js';
const roads=JSON.parse(gunzipSync(readFileSync('assets/stages/elm-city/inland/roads.gz')));
const graph=new Map(),highways=new Map();
function link(g,a,b){
 if(!g.has(a))g.set(a,[]);
 g.get(a).push(b);
}
for(const [name,width,path,kind,lanes] of roads){
 for(let i=1;i<path.length;i++){
  const a=path[i-1].join(),b=path[i].join();
  link(graph,a,b);
  if(!lanes)link(graph,b,a);
  if(kind<4){
   link(highways,a,b);
   if(!lanes)link(highways,b,a);
  }
 }
}
function nearest(g,x,z){
 let best,dist=Infinity;
 for(const key of g.keys()){
  const [u,v]=key.split(',').map(Number);
  const d=(u-x)**2+(v-z)**2;
  if(d<dist){best=key;dist=d;}
 }
 return best;
}
function reachable(g,origin){
 const seen=new Set([origin]);
 for(const a of seen)for(const b of g.get(a)??[])seen.add(b);
 return seen;
}
const point=nearest(graph,-12000,9500),seen=reachable(graph,point);
function reverse(g){
 const reversed=new Map();
 for(const [a,targets] of g)for(const b of targets)link(reversed,b,a);
 return reversed;
}
const back=reachable(reverse(graph),point);
for(const [name,x,z] of towns){
 const a=nearest(graph,x+1000,z+1000);
 assert(seen.has(a),name+' unreachable from Milford');
 assert(back.has(a),name+' cannot return to Milford');
}
const main=roads.filter(r=>r[3]===0);
console.log(towns.length,'town and neighborhood centers, outbound and return');
const hub=main.find(r=>r[0]==='I 691')[2][0].join();
const out=reachable(highways,hub),home=reachable(reverse(highways),hub);
for(const name of ['I 84','I 691','CT 8','I 91','CT 9','CT 40','I 95','CT 15','US 5;CT 15']){
 const segments=roads.filter(r=>r[0]===name&&r[3]<4);
 const connected=segments.filter(r=>out.has(r[2][0].join())&&home.has(r[2].at(-1).join()));
 assert(connected.length>0,name+' disconnected from I-691');
 console.log(name,connected.length,'of',segments.length,'ways on the two-way freeway network');
}
