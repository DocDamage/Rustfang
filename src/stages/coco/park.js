import {site,steel,cream,gold,wood,glass} from '../elm-city/region/kit.js';
import {selectGate} from '../crossroads/join.js';
import {removeShape} from '../../physics/colliders.js';
import {at} from '../sports/grounds.js';
import {openGround} from '../world/plan.js';
export const waterName='Waterbury · CoCo Key Water Resort';
export const rides=['Shark Slam','Gator Gush','Barracuda Blast','Coconut Grove','Parrot’s Perch',
 'Coral Reef Cavern','Palm Grotto','Dip-In Theater','Splash Arcade'];
export const docks=[[-30,-20],[-30,-10],[-30,0],[0,22.5],[0,15],[27,-10],[39,-19],[37,11],[-32.6,24]];
export const colors=[0xee5143,0x89c935,0x199edd];
export const tau=2*Math.PI;
export function slide(i,t){
 const a=t*tau*(1+i*.5);
 return [-34+55*t,-20+i*10+Math.sin(a)*2.81,1+(12+i)*(.5+.5*Math.cos(Math.PI*t))];
}
export function current(a){return [29*Math.sin(a),15+7.7*Math.cos(a),.77];}
export function installCoco(p,entry){
 const place={x:-4638.6,z:-25805.6,yaw:Math.PI},land=p.colliders.land;
 const {x,z,yaw}=place,y=land.heightAt(x,z);
 for(const key of ['heightAt','visualHeightAt']){
  const old=land[key]??land.heightAt;
  land[key]=(X,Z)=>{
   if(Math.abs(X-x)>152||Math.abs(Z-z)>164)return old(X,Z);
   const t=Math.min(1,Math.max(0,(Math.max(Math.abs(X-x)-63,Math.abs(Z-z+8)-70))/84));
   return y+(old(X,Z)-y)*t*t*(3-2*t);
  };
 }
 const clear=q=>Math.abs(q.x-x)<62&&Math.abs(q.z-z)<76;
 p.trees=p.trees.filter(t=>{
  if(!clear(t))return true;
  if(t.shape&&p.colliders.list[t.shape.index]===t.shape)removeShape(p.colliders,t.shape);
  return false;
 });
 const b=site(p,x,z,yaw,y);
 p.coco={...place,y,host:b.a};
 b.a.waterPark=true;
 b.frame(98,66,21,0xe6ab69,12,12);
 p.indoorRooms.push(b.a.room);
 for(const d of [-1,1]){
  b.box(55,d*8,14,.55,-1,2.1,cream);
  for(const u of [50,54,58,62])b.box(u,d*8,.23,.23,1.1,1.2,steel);
  b.paint(55,d*8,14,.12,2.3,.18,steel);
 }
 b.box(62,0,.45,16,-1,2.4,cream);
 b.box(0,34.8,21,2.3,6.8,14.3,glass);
 b.box(0,37,30,9,6,.56,0xdb4339);
 for(const s of [-1,1]){
  for(const u of [17,38])b.box(s*u,39,4.7,4.7,0,.71,cream);
  b.box(s*12,40,1.1,1.1,0,6,glass);
  b.box(s*26,34,14,1.43,0,5,wood);
  b.paint(s*26,35,13,.51,1.1,3,glass);
  b.box(s*26,35,16,4,5,.4,gold);
  b.paint(s*24,54,36,19,.01,.03,steel);
  for(let j=-4;j<=4;j++)b.paint(s*24+j*3.5,55,.12,14,.052,.025,cream);
 }
 b.box(-36,-10,7,28,12.26,.33,wood);
 for(const u of [-39,-33])for(const v of [-23,-16,-5,3])b.box(u,v,.39,.39,0,12.3,steel);
 for(const s of [-1,1])for(const v of [13,17])b.box(s*3,v,.35,.35,0,6.1,0xe84d30);
 b.box(0,15,8,6,5.73,.34,gold);
 // Continuous ramp collision beneath the two stepped approaches.
 for(const s of [-1,1]){
  b.box(s*6.45,15,5.18,5.77,5.71,.36,wood);
  b.box(s*12.9,15,2.49,7.8,0,6.07,wood,-s*Math.PI/2,true,true);
  for(const v of [12.4,17.6])for(const u of [4.32,8.58])b.box(s*u,v,.28,.28,0,9.18,steel);
 }
 b.box(43,11,.45,13,1,8,steel);
 b.box(-32.6,27.1,7,1.65,0,3.35,steel);
 b.box(-20,28,9,1.25,0,1.16,wood);
 b.box(-20,30,11,4,4.05,.25,0xec7847);
 p.schoolRoads.push({name:'CoCo Key Drive',width:9,path:[[-4681.2,-26045.1],[-4645,-25992],b.at(0,87),b.at(0,34)]});
 const starts=[0,-12,12,-24,24,36].map(u=>[...b.at(u,52),0]);
 if(!starts.every(([X,Z])=>openGround(p,X,Z,2.5)))throw Error('Obstructed water park entrance');
 p.transit.starts.set(waterName,starts);
 p.districts.push({name:waterName,x,z});
 if(entry===waterName)selectGate(p,entry);
}
