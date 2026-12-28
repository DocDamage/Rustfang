import {places} from '../river/places.js';
import {site} from '../elm-city/region/kit.js';
import {removeShape} from '../../physics/colliders.js';
import {venues} from './venues.js';
import {clubLayout} from './club-layout.js';

import {nyClubs} from './ny-clubs.js';
import {nyLayout,H} from './ny-rooms.js';
const all=venues.concat(nyClubs);
const key=(x,z)=>Math.floor(x/80)*4096+Math.floor(z/80);
const cells=new Map();
for(const o of all){
 o.c=Math.cos(o.yaw);o.s=Math.sin(o.yaw);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)cells.set(key(o.x,o.z)+i*4096+j,o);
}
function local(o,x,z){
 const u=x-o.x,v=z-o.z;
 return [u*o.c-v*o.s,u*o.s+v*o.c];
}
function overlaps(o,path){
 let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
 for(const [x,z] of path){
  const [u,v]=local(o,x,z);
  l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);t=Math.max(t,v);
 }
 return l<o.W+1&&r>-o.W-1&&t>-o.D-1&&b<o.D+1;
}
// Exclude replaced parcels from both the render and collision indexes, per world.
export function parcels(index){
 const {entries}=index,omit=new Set(),tiles=new Map(index.tiles);
 for(const o of all.concat(places.filter(o=>o.x<0))){
  const range=Math.max(32,Math.hypot(o.W,o.D)+2);
  for(let i=Math.floor((o.x-range)/100);i<=Math.floor((o.x+range)/100);i++)
   for(let j=Math.floor((o.z-range)/100);j<=Math.floor((o.z+range)/100);j++)
    for(const id of tiles.get(i*1000+j)??[]){
     const {x,z,v,at,n}=entries[id],path=[[x,z]];
     for(let m=1,k=at+18;m<n;m++,k+=4)path.push([x+v.getInt16(k,true)/4,z+v.getInt16(k+2,true)/4]);
     if(overlaps(o,path))omit.add(id);
    }
 }
 for(const [k,ids] of tiles)if(ids.some(i=>omit.has(i)))tiles.set(k,ids.filter(i=>!omit.has(i)));
 return {tiles,centers:index.centers.filter(([i])=>!omit.has(i))};
}
export function nightlife(p,city){
 const set=p.colliders,land=set.land;
 const levels=new Map();
 p.clubs=[];
 const remove=a=>{if(a&&set.list[a.index]===a)removeShape(set,a);};
 for(let i=p.structures.length-1;i>=0;i--){
  const a=p.structures[i],path=a.polygons?.[0]?.[0];
  if(!path?.length||a.sound)continue;
  const o=cells.get(key(...path[0]));
  if(!o||!overlaps(o,path))continue;
  a.shapes.forEach(remove);
  const last=p.structures.pop();
  if(last!==a){p.structures[i]=last;if(last.slot!=null)last.slot=i;}
 }
 p.trees=p.trees.filter(a=>{
  const o=cells.get(key(a.x,a.z));
  if(!o||!overlaps(o,[[a.x,a.z]]))return true;
  remove(a.shape);return false;
 });
 for(const o of all){
  if(o.ny&&!city)continue;
  const {x,z,yaw,W,D,name,c,s}=o;
  const y=land.heightAt(x+D*s,z+D*c)+(o.style==='diamond' ? .21 : 0);
  levels.set(o,y);
  const b=site(p,x,z,yaw,y),a=b.a;
  a.club=o;
  a.layout=o.ny?nyLayout(o,b.box):clubLayout(o,b.box);
  p.clubs.push(a);
  const [X,Z]=b.at(0,D);
  a.room={x:X,z:Z,y,c,t:-s,signum:-1,door:0,L:-W,R:W,H:8,D:D*2,clear:5.6,
   local:(u,v)=>{const [i,j]=local(o,u,v);return [i,D-j];},occupies:()=>!a.ruin?.down};
  p.indoorRooms.push(a.room);
  a.layout.floors?.forEach((f,i)=>{
   if(i&&!f.patio)p.indoorRooms.push({...a.room,y:y+H*i});
  });
  p.districts.push({name,x:X,z:Z});
  const starts=o.ny?[[0,D+4],[0,D-3],[6,D+4],[-6,D+4],[5,-D+3],[-5,-D+3]]:
    [[0,D+4],[0,D-2.5],[5,D-4],[-5,D-4],[W-4,-D+4],[-W+4,-D+4]];
  p.transit.starts.set(name,starts.map(([u,v])=>[...b.at(u,v),yaw+(v>0?Math.PI:0)]));
 }
 for(const k of ['heightAt','visualHeightAt']){
  const base=land[k];
  land[k]=(x,z)=>{
   const o=cells.get(key(x,z)),h=base(x,z);
   if(!levels.has(o))return h;
   const [u,v]=local(o,x,z);
   const edge=Math.max(Math.abs(u)-o.W,Math.abs(v)-o.D);
   // A 5 m terrain triangle can span the uphill back corner in Hunts Point.
   // Extend the visual grade behind the lounge, leaving the curb unchanged.
   const pad=k==='visualHeightAt'&&o.style==='diamond'?1+6*Math.min(1,Math.max(0,-v/5)):1;
   return h+(levels.get(o)-h)*Math.min(1,Math.max(0,1-(edge-pad)/6));
  };
 }
}
