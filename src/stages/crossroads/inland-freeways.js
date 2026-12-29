import {addBlock} from '../../physics/colliders.js';
import {lay} from './interchanges.js';
import {index,section} from '../elm-city/interstate.js';
import {route,sample} from './routes.js';
import {reserved} from './clearance.js';
import {bridged} from './deck.js';

// Keep the existing CTDOT surveyed decks, exit signs and traffic where the two datasets overlap.
function existing(p,r){
 const [x,z]=r.path[Math.floor(r.path.length/2)];
 return p.isLegacy(x,z)||reserved(x,z,32);
}
function span(p,r,line){
 const height=p.colliders.land.heightAt,len=line.len;
 if(len<12)return [];
 const way={id:'inland-'+r.id,main:r.kind===0,lanes:r.lanes||Math.round(r.width/3.6),piers:[],p:[]};
 const a=height(...r.path[0]),b=height(...r.path.at(-1));
 // Estimate vertical clearance from terrain at the abutments and the OSM stacking order.
 // Taper short spans so they never introduce a step at either end.
 const n=Math.ceil(len/7),parts=[];
 const river=p.river&&[27178417,44051778,45121498,506901725,659449458].includes(r.id);
 for(let j=0;j<=n;j++){
  const t=j/n,{x,z}=sample(line,t*len);
  const lift=river?Math.min(len>1200?29:len>600?23:12,.06*len*Math.min(t,1-t)):
   Math.min(6.2*r.layer,.105*len*Math.min(t,1-t));
  const h=Math.max(height(x,z),a+(b-a)*t+lift);
  way.p.push([x,z,h]);
  if(!j)continue;
  const s=section(way,way.p[j-1],way.p[j],(j-1)*len/n,j);
  s.width=s.half=r.width/2;
  s.lowClearance=true;s.approach=lift<2;s.routeIndex=-1;
  lay(p,s);parts.push(s);
  if(river&&s.meters%65<s.len&&p.colliders.land.waterAt(s.x,s.z)>0&&s.h>5){
   const support={x:s.x,z:s.z,hx:1.4,hz:1.8,yaw:s.yaw,y0:-5,y1:s.h-1.2};
   s.supports.push(support);s.collision.push(addBlock(p.colliders,support));
  }
 }
 for(const [i,s] of parts.entries()){s.prev=parts[i-1];s.next=parts[i+1];}
 p.interstate.ways.push(way);
 return parts;
}
// The state line lies beyond the edge of the map. Traffic has to stay on this side of it.
function inside({minX,maxX,minZ,maxZ},path){
 const ok=([x,z])=>x>minX+60&&x<maxX-60&&z>minZ+60&&z<maxZ-60;
 const from=path.findIndex(ok);
 if(from<0)return [];
 const end=path.findIndex((q,i)=>i>from&&!ok(q));
 return path.slice(from,end<0?undefined:end);
}
function connect(p,ways){
 // OSM splits a carriageway at each change in lane count, name, bridge or ramp.
 const incoming=new Map(),outgoing=new Map();
 for(const w of ways){
  for(const [map,k] of [[incoming,w.path.at(-1).join()],[outgoing,w.path[0].join()]]){
   if(!map.has(k))map.set(k,[]);
   map.get(k).push(w);
  }
 }
 const seen=new Set(),drives=[];
 const head=w=>incoming.get(w.path[0].join())??[];
 for(const first of ways.slice().sort((a,b)=>head(a).length-head(b).length)){
  if(seen.has(first))continue;
  const path=[first.path[0]];
  let w=first;
  while(w&&!seen.has(w)){
   seen.add(w);path.push(...w.path.slice(1));
   const candidates=outgoing.get(path.at(-1).join())??[];
   w=candidates.find(o=>o.name===w.name)??(candidates.length===1?candidates[0]:null);
  }
  const road=route(inside(p.colliders.bounds,path),12);road.name=first.name;
  if(road.len<360)continue;
  drives.push(road);
  const n=Math.ceil(road.len/280);
  for(let i=0;i<n;i++){
   const d=(i+.55)*road.len/n,q=sample(road,d);
   p.transit.cars.push({...q,plan:p,road:12,path:road,d,len:road.len,dir:1,lane:0,
    speed:22+i%6,crash:0,chase:0,y:p.colliders.land.heightAt(q.x,q.z),tanker:i%11===3,police:false});
  }
 }
 return drives;
}
export function installFreeways(p){
 const parts=[],main=[],signs=[];
 for(const r of p.inland.streets){
  if(!r.layer&&r.kind>3)continue;
  if(existing(p,r))continue;
  if(r.kind<4&&r.lanes){
   r.divided=true;
   r.sections=[{first:0,width:r.width,lanes:Array(r.lanes).fill(3.45),flow:1}];
   if(r.kind===0||r.kind===2)main.push(r);
  }
  if(!r.layer&&!r.exit)continue;
  const line=route(r.path,12);
  if(r.layer&&!bridged(p,line))parts.push(...span(p,r,line));
  if(!r.exit||line.len<35)continue;
  const {x,z,yaw,dx:u,dz:v}=sample(line,18);
  const title=r.exit.split(';')[0].trim();
  if(!title||signs.some(s=>Math.hypot(s.x-x,s.z-z)<100))continue;
  signs.push({x,z,yaw,u,v,width:r.width/2+.6,y:p.colliders.land.heightAt(x,z),
   regional:true,number:'',title,sub:r.exit.split(';').slice(1,3).join(' • ')||r.name||'↗'});
 }
 const old=p.interstate.query,lookup=index(parts);
 p.interstate.query=(x,z)=>{
  const a=old(x,z),b=lookup(x,z);
  return a&&b?a.concat(b):a??b;
 };
 p.interstate.sections.push(...parts);p.interstate.signs.push(...signs);
 Object.assign(p.inland,{parts,signs,drives:connect(p,main)});
}
