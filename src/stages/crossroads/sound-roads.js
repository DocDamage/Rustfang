import {abutments} from './abutments.js';
import {section,index} from '../elm-city/interstate.js';
import {addBlock} from '../../physics/colliders.js';
import {site} from '../elm-city/region/kit.js';
import {route} from './routes.js';
import {bridged} from './deck.js';
import {touchDown} from './merges.js';
import {soundTraffic} from './traffic.js';

export const westStarts=[
 ['Norwalk • East Avenue',-41318,20432,-.224],
 ['Norwalk • Connecticut Avenue',-44036,22792,2.0643],
 ['South Norwalk • Washington Street',-42492,23073,-1.5844],
 ['Rowayton • Rowayton Avenue',-44640,25974,-.0959],
 ['Darien • Post Road',-47388,26434,2.6207],
 ['Darien • Tokeneke Road',-46052,25656,-2.0713],
 ['New Canaan • Elm Street',-48870,17772,1.9148],
 ['Stamford • Broad Street',-52791,27811,1.5002],
 ['Stamford • Atlantic Street',-52578,28389,3.1032],
 ['Stamford • Harbor Point',-52797,29660,.5323],
 ['Stamford • Glenbrook Road',-50847,25959,-.845],
 ['Old Greenwich • Sound Beach Avenue',-54901,30861,-3.1151],
 ['Greenwich • Greenwich Avenue',-59875,30898,-3.0394],
 ['Greenwich • West Putnam Avenue',-61973,32179,2.2345],
 ['Byram • South Water Street',-62657,33923,3.0919]
];
export const soundStarts=[
 ['Milford • South Broad Street',-11955,9581.1,2.289],
 ['Stratford • Main Street',-18126,12759.5,-2.459],
 ['Bridgeport • Downtown',-23047,14448.6,-1.184],
 ['Bridgeport • East Side',-20835.7,12896.4,1.51],
 ['Bridgeport • South End',-23563,16117.8,2.088],
 ['Black Rock • Nash Lane',-26040.3,16742.6,2.302],
 ['Fairfield • Reef Road',-28758.5,18604.7,.454],
 ['Westport • Post Road East',-37588.4,18429.5,1.845],
 ['Trumbull • Moorland Road',-24019.6,7194.8,.292],...westStarts
];
export function ribbonIndex(roads){
 const tiles=new Map();
 for(const r of roads){
  const keys=new Set();
  const margin=Math.max(28,(r.width??0)*.5+8);
  for(let j=1;j<r.path.length;j++){
   const [x,z]=r.path[j-1],[X,Z]=r.path[j];
   for(let i=Math.floor((Math.min(x,X)-margin)/250);i<=Math.floor((Math.max(x,X)+margin)/250);i++)
    for(let k=Math.floor((Math.min(z,Z)-margin)/250);k<=Math.floor((Math.max(z,Z)+margin)/250);k++)keys.add(i*4096+k);
  }
  for(const key of keys){if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(r);}
 }
 return (x,z)=>tiles.get(Math.floor(x/250)*4096+Math.floor(z/250))??[];
}
function lay(p,s){
 const a=s.a[2],b=s.b[2],y=Math.min(a,b);
 const block=addBlock(p.colliders,{x:s.x,z:s.z,hx:s.width,hz:s.len*.5+.1,
  y0:y-.72,y1:Math.max(a,b),yaw:s.yaw+(a>b?Math.PI:0)});
 block.deckY=y;block.merge=true;block.crossing=true;block.road=s.way.id;
 block.rise=Math.abs(b-a)/(s.len+.2);
 block.slopeX=block.rise*block.sin;block.slopeZ=block.rise*block.cos;
 s.collision=[block];
 const ground=p.colliders.land.heightAt(s.x,s.z);
 if(s.h-ground>3.5){
  s.rails=[-1,1];
  if(s.meters%35<s.len){
   const spec={x:s.x,z:s.z,hx:.7,hz:.85,yaw:s.yaw,y0:ground-.5,y1:s.h-1};
   // A centre pier cannot block the street below.
   const roads=p.soundStreetAt(s.x,s.z);
   const below=p.interstate.query(s.x,s.z)?.some(o=>o.h+2<s.h&&
    Math.abs((s.x-o.x)*o.v-(s.z-o.z)*o.u)<(o.width??o.half)+2&&
    Math.abs((s.x-o.x)*o.u+(s.z-o.z)*o.v)<o.len*.5+2);
   if(!below&&!roads.some(r=>r.path.some(([x,z],i)=>{
    if(!i)return false;
    const [a,b]=r.path[i-1],u=x-a,v=z-b;
    const t=Math.max(0,Math.min(1,((s.x-a)*u+(s.z-b)*v)/(u*u+v*v||1)));
    return Math.hypot(a+t*u-s.x,b+t*v-s.z)<Math.max(12,(r.width??0)*.5+2);
   }))){
    s.supports.push(spec);s.collision.push(addBlock(p.colliders,spec));
   }
  }
 }
}
function signs(p,signs,query){
 for(const [number,title,[[x,z],[X,Z]]]of signs){
  const candidates=query(x,z)??[];
  let best=30,near;
  for(const s of candidates){
   const gap=Math.hypot(s.x-x,s.z-z);
   if(s.way.main&&gap<best){best=gap;near=s;}
  }
  if(!near)continue;
  const sign=near.u*(X-x)+near.v*(Z-z)>0?1:-1;
  let s=near;
  for(let d=0;d<75&&(sign>0?s.prev:s.next);d+=s.len)s=sign>0?s.prev:s.next;
  const u=s.u*sign,v=s.v*sign;
  p.interstate.signs.push({x:s.x,y:s.h,z:s.z,u,v,yaw:Math.atan2(u,v),width:s.width,
   number,title,regional:true,sub:'EXIT  ↗',host:s});
 }
}
// Municipal cuts in the survey are not physical ends of the highway.
function connectTowns(p,sections){
 const starts=new Map(),key=(s,q)=>s.way.name+':'+q[0]+','+q[1];
 for(const s of sections)if(s.way.main&&!s.prev)starts.set(key(s,s.a),s);
 for(const s of sections){
  if(!s.way.main||s.next)continue;
  const next=starts.get(key(s,s.b));
  if(next&&next!==s&&next.way!==s.way){s.next=next;next.prev=s;}
 }
 for(const s of sections){
  if(!s.way.main||s.way.town!=='GREENWICH'||s.j!==1)continue;
  const flow=s.flow;
  let host=s;
  while(host.next&&host.meters<32)host=host.next;
  const u=host.u*flow,v=host.v*flow;
  p.interstate.signs.push({x:host.x,z:host.z,y:host.h,u,v,yaw:Math.atan2(u,v),
   width:host.width,regional:true,border:true,north:flow>0,host,title:flow<0?'NEW YORK':'CONNECTICUT',
   sub:flow>0?'GREENWICH':p.sound.westchester?(s.way.name.startsWith('95')?
     'PORT CHESTER':'RYE BROOK'):'STATE LINE  •  ROAD ENDS'});
  if(flow>0||p.sound.westchester)continue;
  // A breakable road closure makes the end of the playable bridge visible.
  const [x,z,y]=s.a,bar=site(p,x,z,s.yaw,y);
  for(let i=-1;i<=1;i++){
   const w=s.width*2/3;
   bar.box(i*w,.6,w-.12,1,-.3,1.4,0xed762b);
   bar.paint(i*w,.6,w-.1,1.02,.53,.25,0xfff2d1);
   bar.paint(i*w,.6,.25,.24,1.1,.32,0xffbd39);
  }
 }
}
export function installSoundRoads(p,data){
 const road=p.interstate,old=road.query,sections=[],lines=[];
 p.soundStreetAt=ribbonIndex(data.roads);
 // A few older interchange approaches have the full path but only a painted ribbon.
 // Upgrade those entries in place; a route ID alone can occur in multiple towns.
 const key=(name,path)=>[name,...path[0].slice(0,2).map(Math.round),...path.at(-1).slice(0,
   2).map(Math.round)].join(':');
 const keys=new Set(data.highways.map(([n,,,,,,path])=>key(n,path)));
 const replaced=new Set();
 p.roads=p.roads.filter(r=>{
  const id=key(r.name,r.path);
  if(!keys.has(id))return true;
  replaced.add(id);return false;
 });
 p.soundBase=p.roads.slice();
 p.baseStreetAt=ribbonIndex(p.soundBase);
 p.roads.push(...data.roads);
 const infill=[];
 const records=[...data.highways,...data.legacy],landed=touchDown(records,p.colliders.land,(x,z)=>old(x,z));
 for(const record of records){
  let [name,type,id,town,lanes,profiles,path]=record;
  path=landed.get(record)??path;
  const legacy=data.legacy.includes(record);
  // Blend the surveyed fill into the independently simulated bridge ends.
  // Keep the shared survey immutable across matches.
  const sharedBridge=town==='STRATFORD'&&/^95-[NS]$/.test(name);
  if((legacy||sharedBridge)&&type==='M'){
   path=path.map(q=>q.slice());
   const offsets=[];
   for(let k=0;k<path.length;k++){
    const [x,z,y]=path[k],[u,v]=path[k+1]??path[k-1];
    for(const a of old(x,z)??[]){
     if(Math.abs((x-a.x)*a.v-(z-a.z)*a.u)>3||
        Math.abs((u-x)*a.u+(v-z)*a.v)<.96*Math.hypot(u-x,v-z))continue;
     const t=(x-a.x)*a.u+(z-a.z)*a.v;
     if(Math.abs(t)>a.len*.5+1)continue;
     offsets.push([k,a.h+t*(a.b[2]-a.a[2])/a.len-y]);break;
    }
   }
   let h=0;
   for(let j=0;j<path.length&&offsets.length;j++){
    while(h+1<offsets.length&&Math.abs(offsets[h+1][0]-j)<Math.abs(offsets[h][0]-j))h++;
    const [k,d]=offsets[h];
    path[j][2]+=d*Math.max(0,1-Math.abs(k-j)/7);
   }
  }
  const main=type==='M',way={name,type,id:'sound-'+id,town,lanes,main,p:path,piers:[],sound:true};
  const line={...route(path,9),name,type,width:lanes*3.66+2,divided:main,sound:true,way};
  if(type==='B'&&bridged(p,line))continue;
  if(!legacy)p.roads.push(line);
  line.legacy=legacy;
  lines.push(line);road.ways.push(way);
  let prev,profile=0;
  for(const [j,q]of line.segments.entries()){
   const s=section(way,path[j],path[j+1],q.start,j+1);
   // Never stack a new slab over an existing independently simulated bridge.
   if((legacy||sharedBridge)&&old(s.x,s.z)?.some(a=>Math.abs(a.u*s.u+a.v*s.v)>.94&&
      Math.abs((s.x-a.x)*a.v-(s.z-a.z)*a.u)<3&&
      Math.abs((s.x-a.x)*a.u+(s.z-a.z)*a.v)<a.len*.5+.3)){
    prev=null;continue;
   }
   while(profile+1<profiles.length&&profiles[profile+1][0]<=j)profile++;
   const record=profiles[profile];
   const feet=record?.[1]??Array(lanes).fill(12);
   s.laneWidths=feet.map(n=>n*.3048);
   s.half=s.width=(feet.reduce((a,b)=>a+b,0)+Math.max(4,record?.[2]??7))*.1524;
   s.flow=name.endsWith('-S')?-1:1;s.lowClearance=true;
   s.prev=prev;if(prev)prev.next=s;prev=s;
   sections.push(s);if((legacy||sharedBridge)&&main)infill.push(s);
  }
 }

 connectTowns(p,sections);
 p.soundUpgrades=replaced.size;
 const query=index(sections);
 road.query=(x,z)=>{
  const a=old(x,z),b=query(x,z);
  return a&&b?a.concat(b):a??b;
 };
 abutments(p.colliders.land,infill,index(infill));
 for(const s of sections)lay(p,s);
 road.sections.push(...sections);
 p.soundSections=sections;p.soundLines=lines;
 signs(p,data.signs,query);
 soundTraffic(p,lines.filter(r=>!r.legacy));
}
