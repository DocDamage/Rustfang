import {site,steel,cream,gold} from '../elm-city/region/kit.js';
import {removeShape} from '../../physics/colliders.js';
import {buildGround} from '../sports/architecture.js';
import {at,local} from '../sports/grounds.js';
import {nearestOpen} from '../world/plan.js';
import {selectGate} from '../crossroads/join.js';
import {academic,hall} from './academic.js';
import {approaches} from './streets.js';

export const campusNames=['New Haven · James Hillhouse High School','East Haven · East Haven High School'];
const dimensions={football:[29,58],soccer:[31,48],basketball:[8.7,16],tennis:[7.35,16.7],
  softball:[34,33],baseball:[46,46]};
function field(p,c,title,sport,x,z,yaw,indoor=false){
 const [w,d]=dimensions[sport],y=p.colliders.land.heightAt(x,z);
 const a={title,sport,x,z,yaw,y,w,d,color:c.color,campus:c.name,street:c.east?"East Haven":"New Haven",indoor};
 if(sport==='basketball')a.rim=13.56;
 if(sport==='football'||sport==='soccer')a.goal=sport==='football'?55:46;
 if(sport==='baseball'||sport==='softball')a.plate=0;
 buildGround(p,a);p.sports.push(a);
 if(sport==='football'){
  const b=site(p,x,z,yaw,y);
  b.a.school={...c,kind:'track'};
  for(const k of [-1,1])for(let i=0;i<7;i++)for(const v of [-18,18]){
   b.box(k*(42+i),v,1,29,0,.5+i*.48,steel);
   b.paint(k*(42+i),v,.82,29,.5+i*.48,.14,i%2?c.color:cream);
  }
 }
}
function gym(p,c,x,z,yaw,track=false){
 const b=site(p,x,z,yaw,c.y),w=track?132:43,d=track?64:52;
 hall(p,b,w,d,16,c.east?0xc9b189:0xc8c4b8,10,10);
 const title=track?'Floyd Little Athletic Center':c.east?'East Haven • Yellowjackets':'Hillhouse • Academics';
 b.a.school={...c,kind:track?'indoorTrack':'gym',title,w,d};
 b.sign(title,0,d/2+.8,10);
 if(track)return;
 for(const k of [-1,1])for(let j=0;j<7;j++)for(const v of [-10,10])
  b.box(k*(12+j),v,1,10,0,.5+j*.6,j%2?c.color:c.east?gold:cream);
 field(p,c,title,'basketball',x,z,yaw,true);
}
function grounds(p,c){
 const {east,yaw}=c;
 if(east){
  gym(p,c,7016,-2222,yaw);
  field(p,c,'East Haven • Stadium','football',7130,-2390,-.193);
  field(p,c,'East Haven • Soccer','soccer',6780,-2410,-.225);
  field(p,c,'East Haven • Varsity Diamond','baseball',7008,-2425,.08);
  field(p,c,'East Haven • Softball','softball',6906,-2438,.29);
  field(p,c,'East Haven • Outdoor Court','basketball',6822,-2253,-.225);
  for(const [i,[x,z]] of [[6780,-2261],[6798,-2257],[6771,-2226],[6789,-2222]].entries())
   field(p,c,'East Haven • Tennis '+(i+1),'tennis',x,z,-.225);
 }else{
  gym(p,c,...at(c,0,-110),yaw,true);
  gym(p,c,...at(c,44,47),yaw);
  field(p,c,'Hillhouse • Bowen Field','football',-2100,-1922,-.12);
  field(p,c,'Hillhouse • Soccer','soccer',-2009,-1922,-.12);
  field(p,c,'Hillhouse • Varsity Diamond','baseball',-2048,-1826,Math.PI-.2);
  field(p,c,'Hillhouse • Softball','softball',-1963,-1661,-.69);
 }
}
function grade(p,campuses){
 const land=p.colliders.land;
 // Union of local benches. Blend only outside the buildings and playing surfaces.
 const pads=campuses.map(c=>({...c,pads:c.east?[[6928,-2370,263,190,0],[6920,-2205,210,68,0]]:
   [[...at(c,0,-49),70,98,c.yaw],[...at(c,22,45),48,32,c.yaw],[-2057,-1908,101,112,-.12],
    [-2036,-1789,65,57,-.2],[-1946,-1686,48,36,-.69]]}));
 function nearest(x,z){
  const c=pads[x>0?1:0];
  if(Math.abs(x-c.x)>530||Math.abs(z-c.z)>700)return;
  let edge=Infinity;
  for(const [X,Z,w,d,yaw] of c.pads){
   const [u,v]=local({x:X,z:Z,yaw},x,z);
   edge=Math.min(edge,Math.max(Math.abs(u)-w,Math.abs(v)-d));
  }
  if(edge<55)return {c,edge};
 }
 for(const key of ['visualHeightAt','heightAt']){
  const original=land[key]??land.heightAt;
  land[key]=(x,z)=>{
   const q=nearest(x,z);
   if(!q)return original(x,z);
   const t=Math.max(0,(q.edge-2)/53);
   return q.c.y+(original(x,z)-q.c.y)*t*t*(3-2*t);
  };
 }
 p.trees=p.trees.filter(t=>{
  if(!(nearest(t.x,t.z)?.edge<2))return true;
  if(t.shape&&p.colliders.list[t.shape.index]===t.shape)removeShape(p.colliders,t.shape);
  return false;
 });
 p.props=p.props.filter(t=>!(nearest(t.x,t.z)?.edge<2));
}
export function installSchools(p,entry){
 p.campuses=campusNames.map((name,i)=>{
  const [x,z,yaw]=i?[6919,-2229,-.2]:[-2092,-1479,-.5];
  return {name,title:name.split(' · ')[1],east:!!i,x,z,yaw,y:p.colliders.land.heightAt(x,z),color:i?0x103568:0x164795};
 });
 grade(p,p.campuses);
 p.schoolRoads=approaches.slice();
 for(const c of p.campuses){
  const b=academic(p,c);
  grounds(p,c);
  p.districts.push({name:c.name,x:c.x,z:c.z});
  const path=c.east?[[6891.7,-2110.2],b.at(0,65),b.at(0,32),b.at(-53,32),[6854.3,-2158.8]]:
    [b.at(0,32),b.at(0,91),[-2157,-1318]];
  p.schoolRoads.push({name:c.title,width:8,path});
  const starts=[];
  for(const [i,u] of [0,-12,12,-24,-36,-48,0,-15,-33].entries()){
   const q=nearestOpen(p,...b.at(u,i<6?32:50),2.8,20);
   if(!q||starts.some(([x,z])=>Math.hypot(x-q[0],z-q[1])<9))continue;
   starts.push([...q,c.yaw+Math.PI]);
   if(starts.length===6)break;
  }
  if(starts.length!==6)throw Error('Blocked campus '+c.title);
  p.transit.starts.set(c.name,starts);
 }
 if(campusNames.includes(entry))selectGate(p,entry);
}
