import {installRiverLand} from '../river/atlas.js';
import {installVenues} from '../river/install.js';
import {signI95} from './i95-signs.js';
import {nightlife} from './nightlife.js';
import {linkTerrain,linkSound,gradeEnds} from './westchester.js';
import {nyStarts} from './ny-starts.js';
import {installSound,soundTerrain} from './sound.js';
import {installInland} from './inland.js';
import {installEast} from './east-haven.js';
import {installInterchanges} from './interchanges.js';
import {gradeLegacy} from './grade.js';
import {spanFulton} from './exit-346.js';
import {installRelief} from './relief.js';
import {gates,motorway,mountain} from './network.js';
import {routes} from './routes.js';
import {traffic} from './traffic.js';
import {meriden} from './meriden.js';
import {addFootprint,nearestOpen} from '../world/plan.js';
import {site,steel,gold} from '../elm-city/region/kit.js';
import {rooms,underworld} from './underworld.js';
import {reserved} from './clearance.js';
import {removeShape} from '../../physics/colliders.js';
import {groundAt} from '../../physics/queries.js';

const offset=-58000;
function lowerCity(p){
 const land=p.colliders.land,water=land.waterAt;
 const t=p.transit;
 t.offset=offset;
 const entrance=nearestOpen(p,-1011,1220,5,90);
 if(!entrance)throw Error('Union Station entrance blocked');
 t.gates=[entrance,[offset,300]];
 for(const [x,z] of t.gates){
  const s=site(p,x,z);
  for(const k of [-1,1])s.box(k*6,0,.5,.5,0,10,gold);
  s.box(0,0,13,.6,8,2,steel);s.sign(x===offset?'UNION STATION':'LOWER CITY',0,.4,9);
  s.paint(0,0,10,7,.01,.08,gold);
 }
 underworld(p);
 land.waterAt=(x,z)=>Math.abs(x-offset)<950&&z<2000?t.floods.find(f=>Math.abs(x-f.x)<65&&
   Math.abs(z-f.z)<65)?.level??-Infinity:water(x,z);
}
function maintenance(p){
 const {x,z,yaw}=p.pearlHarbor,c=Math.cos(yaw),s=Math.sin(yaw);
 for(let j=-7;j<=7;j++){
  const b=site(p,x+j*18*s,z+j*18*c,yaw,0);
  b.box(0,0,18,18,7,1,steel);
  for(const k of [-1,1]){
   b.box(8.8*k,0,.4,18,8,.85,gold);
   b.paint(6*k,0,.18,18,8,.05,0xffffff);
  }
  if(j%2===0)b.paint(0,0,.2,10,8,.05,gold);
 }
 for(const k of [-1,1]){
  const b=site(p,x+k*167*s,z+k*167*c,yaw,0);
  b.box(0,0,17,64,-.8,8.8,steel,k===1?Math.PI:0,true,true);
  b.sign('SERVICE DECK',0,0,10);
 }
}
export function selectGate(p,name){
 const starts=p.transit.starts.get(name);
 if(!starts)return;
 p.name=name;p.plan={starts,startDistricts:[starts]};
 const poses=starts.map(([x,z,yaw])=>({x,z,yaw,y:groundAt(p.colliders,x,z,
   p.colliders.land.heightAt(x,z)+1,0,.5,{}).y,spar:''}));
 p.spawn=poses[0];p.homes=poses.slice(1,4);
}
export function joinHighways(p,data,entry,city){
 if(city)data={...data,sound:linkSound(data.sound)};
 const set=p.colliders;
 Object.assign(set.bounds,{minX:-69000,maxX:84000,minZ:-79800,maxZ:40000});
 p.stage.reach=set.limit=84000;
 installRelief(p,data);
 soundTerrain(p,data.sound);
 if(data.river)installRiverLand(p,data.river);
 if(city)linkTerrain(p,city);
 gradeLegacy(p);
 p.transit={starts:new Map(),cars:traffic(routes,p),clock:0,relics:[],decks:[],floods:[]};
 p.streamTerrain=true;
 p.trees=p.trees.filter(t=>{
  if(!reserved(t.x,t.z,6))return true;
  if(set.list[t.shape.index]===t.shape)removeShape(set,t.shape);
  return false;
 });
 p.localRoads=p.roads.slice();
 for(const r of routes)motorway(p,r);
 mountain(p);meriden(p);maintenance(p);lowerCity(p);
 installInterchanges(p,data.inventory,data.extra);
 spanFulton(p);
 for(const [name,width,path] of data.extra.roads)p.roads.push({name,width,path,localApproach:true});
 for(const [x,z,h] of data.canopy){
  if(set.land.waterAt(x,z)>set.land.heightAt(x,z))continue;
  if(p.isLegacy(x,z)||(x>=7000&&x<=9750&&z>=-27750&&z<=-26250))continue;
  const y=set.land.heightAt(x,z);
  p.trees.push({x,z,y,h,w:Math.min(h*.28,5),kind:'broadleaf'});
 }
 const ids=new Set(p.structures.map(b=>b.id));
 for(const {v,at} of data.sound.index.entries)ids.add(v.getUint32(at,true));
 for(const [id,h,ring] of data.buildings.concat(data.extra.buildings)){
  const [x,z]=ring[0];
  if(ids.has(id)||p.isLegacy(x,z)||reserved(x,z,7))continue;
  const heights=ring.map(([u,v])=>set.land.heightAt(u,v));
  addFootprint(p,[id,Math.min(...heights)-.4,Math.max(...heights)+h,1,[[ring]]]);
 }
 installEast(p,data.east,ids);
 installSound(p);
 if(city)gradeEnds(p);
 signI95(p,city);
 if(data.inland)installInland(p,data.inland,ids);
 nightlife(p,city);
 if(p.river)installVenues(p);
 for(const [name,X,z,r] of city?gates.concat(nyStarts):gates){
  const x=X+(rooms.some(([n])=>n===name)?offset:0);
  const starts=[];
  for(const v of [-35,-21,-7,7,21,35]){
   const u=name==='Heroes Tunnel'?5:v<0?4:-4;
   const a=x+Math.sin(r)*v+Math.cos(r)*u,b=z+Math.cos(r)*v-Math.sin(r)*u;
   let point=nearestOpen(p,a,b,2.5,80);
   if(!point||starts.some(([i,j])=>Math.hypot(i-point[0],j-point[1])<7)){
    for(let k=0;k<100;k++){
     point=nearestOpen(p,a+Math.cos(k)*k,b+Math.sin(k)*k,2.5,8);
     if(point&&starts.every(([i,j])=>Math.hypot(i-point[0],j-point[1])>9))break;
    }
   }
   if(!point)throw Error('Blocked '+name);
   starts.push([...point,r+(v>0?Math.PI:0)]);
  }
  p.transit.starts.set(name,starts);p.districts.push({name,x,z});
  for(const s of [-1,1]){
   const pt=nearestOpen(p,x+s*48*Math.sin(r),z+s*48*Math.cos(r),2,20);
   if(pt)p.pickups.push(pt);
  }
 }
 selectGate(p,entry);
}
