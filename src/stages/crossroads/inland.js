import {occupied} from '../river/places.js';
import {makeRoof} from '../../physics/roof-profile.js';
import {loadElmBytes,loadElmFile} from '../elm-city/load.js';
import {addFootprint,openGround} from '../world/plan.js';
import {roadDistance} from '../world/landscape.js';
import {removeShape} from '../../physics/colliders.js';
import {towns,townStarts} from './towns.js';
import {installFreeways} from './inland-freeways.js';

export async function loadInland(){
 const [bytes,[blocks,trees],roads,roofs]=await Promise.all([
  loadElmBytes('inland/ground.gz'),loadElmFile('inland/blocks.gz'),loadElmFile('inland/roads.gz'),
    loadElmFile('inland/roofs.gz')
 ]);
 if(bytes.length!==2301*2701*2)throw Error('Bad inland DEM');
 const grid=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2);
 for(let k=0;k<grid.length;k+=2301)for(let i=k+1;i<k+2301;i++)grid[i]+=grid[i-1];
 return {blocks,trees,roads,roofs,height(x,z){
  const u=(x+25000)/20,v=(z+41000)/20;
  if(u<0||v<0||u>=2300||v>=2700)return 0;
  const i=Math.floor(u),j=Math.floor(v),k=j*2301+i;
  const row=n=>grid[n]+(grid[n+1]-grid[n])*(u-i);
  return (row(k)*(1-v+j)+row(k+2301)*(v-j))*.05;
 }};
}
export function townPhoto(x,z,w,l,original){
 const crop=(name,a,b,size)=>({file:'inland/'+name+'.webp',uv:[(x-a)/size,(z-b)/size,w/size,l/size]});
 for(const [k,[,a,b]] of towns.entries()){
  if(x>=a&&z>=b&&x+w<=a+2000&&z+l<=b+2000)return crop('t'+k,a,b,2000);
 }
 if(original)return original;
 const i=Math.floor(x/4000),j=Math.floor(z/4000);
 if(i>=-6&&i<5&&j>=-10&&j<3&&(i<0||j<0))return crop('region_'+i+'_'+j,i*4000,j*4000,4000);
}
// A tile should never scan the entire state's centerline database.
const key=(x,z)=>Math.floor(x/250)*4096+Math.floor(z/250);
function indexRoad(grid,r){
 const seen=new Set(),pad=r.width/2+9;
 for(let i=1;i<r.path.length;i++){
  const [x,z]=r.path[i-1],[a,b]=r.path[i];
  for(let u=Math.floor((Math.min(x,a)-pad)/250);u<=Math.floor((Math.max(x,a)+pad)/250);u++)
   for(let v=Math.floor((Math.min(z,b)-pad)/250);v<=Math.floor((Math.max(z,b)+pad)/250);v++){
    const k=u*4096+v;
    if(seen.has(k))continue;
    seen.add(k);
    if(!grid.has(k))grid.set(k,[]);
    grid.get(k).push(r);
   }
 }
}
function starts(p,label,cx,cz){
 const choices=[];
 for(const r of p.inland.streets){
   if(r.kind<4||r.layer||!r.name)continue;
   for(let k=1;k<r.path.length;k++){
    const [a,b]=r.path[k-1],[u,v]=r.path[k],dx=u-a,dz=v-b,len=Math.hypot(dx,dz);
    if(len<68)continue;
    if(Math.abs(a-cx)>700+len||Math.abs(b-cz)>700+len)continue;
    const t=Math.max(34/len,Math.min(1-34/len,((cx-a)*dx+(cz-b)*dz)/(len*len)));
    const x=a+dx*t,z=b+dz*t;
    choices.push({x,z,yaw:Math.atan2(dx,dz),score:Math.hypot(cx-x,cz-z)+r.kind*13,street:r.name});
   }
 }
 for(const {x,z,yaw,street} of choices.sort((a,b)=>a.score-b.score)){
  const at=d=>[x+d*Math.sin(yaw),z+d*Math.cos(yaw),yaw+(d>0?Math.PI:0)];
  const poses=[-30,-18,-6,6,18,30].map(at);
  if(!poses.every(([u,v])=>openGround(p,u,v,2.6)))continue;
  p.transit.starts.set(label,poses);
  p.districts.push({name:label,x,z,street});
  for(const d of [-46,46]){
   const [u,v]=at(d);
   if(openGround(p,u,v,1))p.pickups.push([u,v]);
  }
  return;
 }
 throw Error('No driveable start for '+label);
}
export function installInland(p,{blocks,trees,roads,roofs},ids){
 const cells=new Map(),streets=[],land=p.colliders.land;
 p.inland={cells,streets,blocks:0,trees:0,pitched:0};
 const hamden=(x,z)=>x>=-1000&&x<3400&&z< -5100&&z>=-14700;
 const covered=(x,z)=>(p.isLegacy(x,z)&&!hamden(x,z))||(x>7000&&x<9750&&z> -27750&&z< -26250)||
  (x>2400&&x<5500&&z>3300&&z<7500);
 for(const [name,width,path,kind,lanes,layer,exit,id] of (p.river?roads.concat(p.river.roads):roads)){
  const r={name,width,path,kind,lanes,layer,exit,id};
  streets.push(r);
  if(!path.every(([x,z])=>covered(x,z)))indexRoad(cells,r);
 }
 // Replace seeded woodland at the two new Hamden insets and clear real street corridors.
 const inset=(x,z)=>x>=0&&x<2000&&((z>=-9250&&z< -7250)||(z>=-13250&&z< -11250));
 for(const area of p.northAreas){
  const {x,z,w,l}=area;
  if(hamden(x,z)&&Math.floor(x/4000)===Math.floor((x+w-1)/4000)&&Math.floor(z/4000)===Math.floor((z+l-1)/4000))
   area.photo=townPhoto(x,z,w,l);
 }
 p.trees=p.trees.filter(t=>{
  if(!hamden(t.x,t.z))return true;
  if(!inset(t.x,t.z)&&roadDistance(t.x,t.z,cells.get(key(t.x,t.z))??[])>6)return true;
  if(t.shape&&p.colliders.list[t.shape.index]===t.shape)removeShape(p.colliders,t.shape);
  return false;
 });
 for(const [id,h,ring] of blocks){
  const [x,z]=ring[0];
  if(ids.has(id)||covered(x,z))continue;
  if(hamden(x,z)&&ring.some(([a,b])=>roadDistance(a,b,p.localRoads)<12||Math.hypot(a-1030,b+8200)<300))continue;
  const base=ring.map(([u,v])=>land.heightAt(u,v));
  const fit=roofs[id],ground=Math.max(...base),top=ground+(fit?fit[1]+fit[2]:h);
  addFootprint(p,[id,Math.min(...base)-.45,top,1,[[ring]]]);
  if(fit){
   const host=p.structures.at(-1),floors=Math.max(1,Math.round(fit[1]/3.05));
   host.shapes[0].roofProfile=makeRoof([ring],ground+fit[1],top,fit[0]);
   if(host.shapes[0].roofProfile){
    host.poplar={seed:id,floors,ground,story:fit[1]/floors,front:ring[fit[3]]};
    p.inland.pitched++;
   }
  }
  ids.add(id);p.inland.blocks++;
 }
 for(const [x,z,h] of trees){
  if(covered(x,z)||!openGround(p,x,z,1.5))continue;
  p.trees.push({x,z,h,y:land.heightAt(x,z),w:Math.min(5,h*.23),kind:'broadleaf'});
  p.inland.trees++;
 }
 if(p.river)for(const [x,z,h] of p.river.trees){
  if(occupied(x,z,9)||land.waterAt(x,z)>0)continue;
  p.trees.push({x,z,y:land.heightAt(x,z),h,w:h*.27,kind:'broadleaf'});
 }
 installFreeways(p);
 townStarts.forEach((label,k)=>starts(p,label,towns[k][1]+1000,towns[k][2]+1000));
}
