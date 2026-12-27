import {reserved} from '../crossroads/clearance.js';
import { exitSigns } from './exit-signs.js';
import { mapPearlHarbor } from './q-bridge.js';
// Sloping carriageways are separate physical decks. Traffic below a flyover stays at its own elevation.
import { addBlock } from '../../physics/colliders.js';

const key=(x,z)=>Math.floor(x/32)*2048+Math.floor(z/32);
const cap=t=>Math.max(0,Math.min(1,t));
const qWays=new Set([257531194,1161689261,1093558673,514921959,256103890]);
const terminalKey=([x,z])=>x+','+z;
export function section(way,a,b,metres,j){
  const [x,z,h]=a,[X,Z,H]=b,len=Math.hypot(X-x,Z-z);
  const u=(X-x)/len,v=(Z-z)/len;
  const cx=(x+X)*.5,cz=(z+Z)*.5;
  const at=(t,d=0,k=0)=>[x+(X-x)*t+v*d,h+(H-h)*t+k,z+(Z-z)*t-u*d];
  const {lanes,id,main}=way;
  const bridge=qWays.has(id)&&cx>690&&cx<991;
  const half=bridge?14.28:main?lanes*1.78+2.02:lanes*1.72+(lanes>1?1.31:2.06);
  const yaw=Math.atan2(u,v);
  return {way,x:cx,z:cz,h:(h+H)*.5,u,v,yaw,len,half,meters:metres,j,a,b,at,bridge,rails:[],supports:[]};
}
export function index(sections){
  const grid=new Map();
  for(const s of sections){
    const r=s.half+15;
    for(let a=Math.floor((s.x-r)/32);a<=Math.floor((s.x+r)/32);a++){
      for(let b=Math.floor((s.z-r)/32);b<=Math.floor((s.z+r)/32);b++){
        const k=a*2048+b;
        if(!grid.has(k))grid.set(k,[]);
        grid.get(k).push(s);
      }
    }
  }
  return (x,z)=>grid.get(key(x,z));
}
function local(s,x,z){
  const dx=x-s.x,dz=z-s.z,t=dx*s.u+dz*s.v;
  return [Math.hypot(dx*s.v-dz*s.u,Math.max(0,Math.abs(t)-s.len*.5)),
    s.a[2]+(s.b[2]-s.a[2])*cap(t/s.len+.5)];
}
function edge(s,side,query){
  const [x,y,z]=s.at(.5,(s.half-.14)*side);
  for(const o of query(x,z)??[]){
    if(o.way===s.way||Math.abs(o.h-y)>3.85)continue;
    if(o.u*s.u+o.v*s.v<-.68&&local(o,x,z)[0]>3.41)continue;
    if(local(o,x,z)[0]<o.half+1.55)return false;
  }
  return true;
}
function fit(s,query){
  if(s.bridge)return s.half;
  // Narrow overlapping surfaces near closely stacked divergences. Always retain the through lane.
  let half=s.half;
  for(const o of query(s.x,s.z)){
    if(o.way===s.way||Math.abs(o.h-s.h)>4.36)continue;
    // A sloped continuation behind the merge can be lower simply because it is further downhill.
    const run=(s.x-o.x)*o.u+(s.z-o.z)*o.v;
    if(s.u*o.u+s.v*o.v>.94&&Math.abs(run)>o.len*.5+1.4)continue;
    const [d,h]=local(o,s.x,s.z);
    const clear=o.way.main&&!s.way.main?5.56:2.7;
    if(s.h-h>(s.way.main?.21:.16)&&s.h-h<4.13&&d<half+clear)half=Math.min(half,Math.max(1.85,d-clear));
  }
  return half;
}
function supports(s,query,plan){
  const {colliders:set}=plan;
  if(s.bridge||s.meters%33>=s.len||s.h-set.land.sourceHeight(s.x,s.z)<5.1)return;
  for(const offset of s.half>7?[-s.half*.52,s.half*.52]:[0]){
    const [x,y,z]=s.at(.5,offset),bottom=set.land.sourceHeight(x,z);
    if(y-bottom<5.1)continue;
    if(query(x,z).some(o=>o!==s&&o.h<y-2&&local(o,x,z)[0]<o.half+2.6))continue;
    if(plan.corridors.onStreet(x,z))continue;
    const post={x,z,hx:1.12,hz:1.04,y0:Math.min(bottom-.4,y-4.5),y1:y-1.03,yaw:s.yaw};
    s.supports.push(post);
    addBlock(set,post);
  }
}
function slab(s,set,query,street){
  const [x,z,y]=s.a,[X,Z,Y]=s.b;
  const low=Math.min(y,Y),high=Math.max(y,Y);
  const depth=s.len*.5+.061;
  const angle=s.yaw+(Y<y?Math.PI:0);
  const base={x:s.x,z:s.z,hx:fit(s,query),hz:depth,yaw:angle};
  s.width=base.hx;
  const deck=addBlock(set,{...base,y0:low-.98,y1:high});
  deck.road=s.way.id;
  if(set.regionalRoads&&reserved(s.x,s.z,s.width+3))deck.merge=true;
  deck.rise=(high-low)/(depth*2);
  deck.deckY=low;
  deck.slopeX=deck.rise*deck.sin;deck.slopeZ=deck.rise*deck.cos;
  if(street||s.width<s.half-.2)return;
  for(const side of [-1,1]){
    if(!edge(s,side,query))continue;
    const [a,,b]=s.at(.5,side*(s.half-.24));
    // Do not close a mapped merge with an outer guard inherited from the OSM surface.
    if(set.regionalRoads&&reserved(a,b,3.7))continue;
    const rail=addBlock(set,{x:a,z:b,hx:.215,hz:depth,yaw:s.yaw,y0:low-.19,y1:high+.89});
    rail.guard=s.way.id;
    s.rails.push(side);
  }
}
// Only remove the old lidar deck where an explicit surface replaces it. Keep bridge underpasses,
// the bare shore and crossing street surfaces available to the same vehicle solver.
function trimTerrain(land,query){
  const {heightAt,visualHeightAt,sourceHeight}=land;
  const sample=(x,z,draw)=>{
    const original=draw?visualHeightAt:heightAt;
    const near=query(x,z);
    if(!near)return original(x,z);
    let deck=Infinity,shadow=false;
    for(const s of near){
      const dx=x-s.x,dz=z-s.z,t=dx*s.u+dz*s.v;
      const cross=Math.abs(dx*s.v-dz*s.u);
      if(Math.abs(t)<s.len/2+11&&cross<s.half+12)shadow=true;
      if(Math.abs(t)>s.len/2+(draw?4.5:.6)||Math.abs(dx*s.v-dz*s.u)>s.half+(draw?4.5:.25))continue;
      deck=Math.min(deck,s.a[2]+(s.b[2]-s.a[2])*cap(t/s.len+.5));
    }
    if(!Number.isFinite(deck))return shadow?sourceHeight(x,z):original(x,z);
    const y=sourceHeight(x,z);
    return Math.min(y,deck-(draw?.32:.075));
  };
  land.heightAt=(x,z)=>sample(x,z,false);
  land.visualHeightAt=(x,z)=>sample(x,z,true);
}
export function mapInterstate(plan){
  const data=plan.geo.interstate;
  plan.colliders.regionalRoads=!!plan.geo.regionalData;
  if(!data)return;
  const ways=[],sections=[],{colliders:set}=plan;
  const terminal=new Set(data.joins.map(terminalKey));
  for(const [id,t,p] of data.ways){
    const main=t.ref==='I 95',lanes=Number(t.lanes)||(main?4:t.highway==='motorway'?3:1);
    const way={id,t,main,lanes,p},parts=[];
    const a=terminal.has(terminalKey(p[0])),b=terminal.has(terminalKey(p.at(-1)));
    let d=0;
    for(let j=1;j<p.length;j++){
      const s=section(way,p[j-1],p[j],d,j);
      d+=s.len;
      parts.push(s);
    }
    way.length=d;
    for(let i=0;i<parts.length;i++){parts[i].prev=parts[i-1];parts[i].next=parts[i+1];}
    for(const s of parts)s.open=a&&s.meters<14||b&&d-s.meters<17;
    sections.push(...parts);
    ways.push(way);
  }
  const query=index(sections);
  for(const s of sections){
    const before=set.list.length;
    slab(s,set,query,s.open);
    s.lowClearance=s.z>2050&&(Math.abs(s.x-1705)<23||Math.abs(s.x-1865)<24||s.x>1988)||
      query(s.x,s.z).some(o=>o.h>s.h+3&&o.h<s.h+12&&local(o,s.x,s.z)[0]<s.half+o.half+4);
    supports(s,query,plan);s.collision=set.list.slice(before);
  }
  trimTerrain(set.land,query);
  const clear=(x,z,r)=>query(x,z)?.some(s=>local(s,x,z)[0]<s.half+r);
  plan.interstate={ways,sections,query,clear,signs:exitSigns(data,sections)};
  mapPearlHarbor(plan);
}
