import {entrance} from "./entrance.js";
import {parkNeighborhoods} from './neighborhoods.js';
import {removeShape} from '../../physics/colliders.js';
import {site,steel,cream,gold,wood} from '../elm-city/region/kit.js';
import {at,local,connecticut,newYork,originals} from './grounds.js';
import {buildGround} from './architecture.js';
import {nearestOpen} from '../world/plan.js';

// Avoid changing shared building/facility indices across repeat visits.
export function ballparkParcels(data){
 const omit=new Set([1031003,1081990,1066164,1081988,1082421,1081987,1081989]);
 const tiles=new Map(data.index.tiles);
 for(const [id,list] of tiles)if(list.some(i=>omit.has(i)))tiles.set(id,list.filter(i=>!omit.has(i)));
 return {...data,index:{...data.index,tiles}};
}
function edge(a,x,z){
 const [u,v]=local(a,x,z);
 return a.outer?Math.hypot(u,v)-a.outer:Math.max(Math.abs(u)-a.w,Math.abs(v)-a.d);
}
function reserve(a,x,z){
 if(edge(a,x,z)<5)return true;
 const [u,v]=local(a,x,z),t=a.side?u*a.side:v;
 return t>=0&&t<a.length&&Math.abs(a.side?v:u)<5;
}
function index(list){
 const map=new Map(),cell=x=>Math.floor(x/250);
 for(const a of list)for(let i=cell(a.x-190);i<=cell(a.x+190);i++)
  for(let j=cell(a.z-190);j<=cell(a.z+190);j++){
   const key=i*4096+j;
   if(!map.has(key))map.set(key,[]);
   map.get(key).push(a);
  }
 return (x,z)=>map.get(cell(x)*4096+cell(z));
}
function access(p,a){
 const theta=a.yaw+a.side*Math.PI/2;
 const start=a.outer?a.outer-2:(a.side?a.w:a.d)+.4;
 const b=site(p,a.x,a.z,theta,a.y);
 const street=a.street.toUpperCase(),end=a.length-4;
 const path=[b.at(0,start),b.at(0,a.length)];
 const drive={name:a.title+' • '+a.street,path,width:7,kind:'service',localApproach:true};
 p.parkRoads.push(drive);
 const land=p.colliders.land;
 b.a.drive={start,end,land};
 const point=(u,v)=>{
  const [x,z]=b.at(u,v);
  return site(p,x,z,theta,land.heightAt(x,z));
 };
 entrance(point,a,Math.min(start+3,end),end-start-3);
 const streetSign=point(-5.4,end);
 streetSign.box(0,0,.15,.15,-.5,4.9,steel);
 streetSign.box(0,0,6.6,.25,3.8,1.34,0x134838);
 streetSign.sign(street,0,.17,4.44);
 streetSign.a.bill={accent:gold,w:6.4,number:true};
 // Furnish the approach without putting stalls or light posts into the driving lane.
 for(let v=start+10;v<end-6;v+=16)for(const s of [-1,1]){
  const post=point(4.8*s,v);
  post.box(0,0,.14,.14,-.4,5.8,steel);
  post.paint(-.45*s,0,1.2,.4,5.25,.22,cream);
  const seat=point(5.2*s,v-4);
  seat.box(0,0,.66,3.2,.38,.18,wood);
  seat.paint(s*.3,0,.11,3.2,.56,.56,wood);
  for(const k of [-1,1])seat.paint(0,k,.34,.15,-.3,.73,steel);
 }
}
export function installParks(p,ny){
 const land=p.colliders.land;
 const list=(ny?newYork:connecticut).map(a=>({...a,y:land.heightAt(a.x,a.z),length:Math.hypot(a.x-a.X,a.z-a.Z),
  plate:a.major?48:a.sport==='softball'?22:30}));
 const nearby=index(list);
 for(const key of ['heightAt','visualHeightAt']){
  const original=land[key]??land.heightAt;
  land[key]=(x,z)=>{
   const items=nearby(x,z);
   if(items)for(const a of items){
    const t=(edge(a,x,z)-5)/12;
    if(t<=0)return a.y;
    if(t<1)return a.y+(original(x,z)-a.y)*t*t*(3-2*t);
   }
   return original(x,z);
  };
 }
 const legacy=ny?[]:originals(p);
 const diamonds=legacy.filter(a=>a.plate===0);
 const clear=({x,z})=>nearby(x,z)?.some(a=>reserve(a,x,z))||diamonds.some(a=>{
  if(Math.abs(x-a.x)>100||Math.abs(z-a.z)>100)return false;
  const [u,v]=local(a,x,z);
  return Math.abs(u)<-v+3&&Math.hypot(u,v)<(a.sport==='softball'?54:90);
 });
 p.trees=p.trees.filter(t=>{
  if(!clear(t))return true;
  if(t.shape&&p.colliders.list[t.shape.index]===t.shape)removeShape(p.colliders,t.shape);
  return false;
 });
 p.props=p.props.filter(t=>!clear(t));
 p.parkRoads=[];
 if(!ny&&p.inland)parkNeighborhoods(p);
 p.sports=list.concat(legacy);
 for(const a of list){
  buildGround(p,a);access(p,a);
  if(!ny)p.districts.push({name:a.name,x:a.x,z:a.z});
 }
}
export function sportStarts(p,name){
 const a=p.sports.find(s=>s.name===name&&name);
 if(!a)return;
 const starts=[];
 const yaw=a.yaw+a.side*Math.PI/2;
 for(const v of [a.outer?a.outer-7:(a.side?a.w:a.d)-3,0,13,-13,26,-26,39,-39,54,-54]){
  for(const u of [0,13,-13,26,-26,39,-39]){
   const q=nearestOpen(p,...at({...a,yaw},u,v),2.8,16);
   if(!q||starts.some(([x,z])=>Math.hypot(x-q[0],z-q[1])<10))continue;
   starts.push([...q,Math.atan2(a.x-q[0],a.z-q[1])]);
   if(starts.length===6)break;
  }
  if(starts.length===6)break;
 }
 if(starts.length<6)throw Error('Blocked sports starts at '+name);
 const pose=([x,z,yaw])=>({x,z,yaw,y:p.colliders.land.heightAt(x,z),spar:''});
 p.plan={starts,startDistricts:[starts]};p.name=name;p.spawn=pose(starts[0]);p.homes=starts.slice(1,4).map(pose);
}
