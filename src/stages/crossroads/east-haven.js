import {makeRoof} from '../../physics/roof-profile.js';
import {decodeBytes,loadElmFile} from '../elm-city/load.js';
import {addFootprint} from '../world/plan.js';
import {route,sample} from './routes.js';
import {eastParks} from './east-parks.js';

export const eastStarts=[
 ['East Haven Center',3909,3706,2.8],
 ['Momauguin',3725,6850,.2],
 ['East Haven Town Beach',3811,6965,-1.4],
 ['Cosey Beach Avenue',3335,7070,1.85]
];
export async function loadEast(){
 const [town,roofs,...chunks]=await Promise.all(['streets','roofs','ground-0','ground-1',
   'ground-2'].map(n=>loadElmFile('east/'+n+'.gz')));
 const grids=new Map();
 for(const [i,j,s] of chunks.flat()){
  const b=decodeBytes(s);
  if(b.byteLength!==251*251*2)throw Error('East Haven elevation tile size');
  grids.set(i*100+j,new Int16Array(b.buffer,b.byteOffset,b.byteLength/2));
 }
 return {...town,grids,roofs};
}
export function eastPhoto(data,x,z,w,l){
 const i=Math.floor(x/1000),j=Math.floor(z/1000);
 if(!data.grids.has(i*100+j)||x<2000||x>=6000||z<3000||z>=8000)return null;
 return {file:'east/'+i+'_'+j+'.webp',uv:[x/1000-i,z/1000-j,w/1000,l/1000]};
}
export function eastTerrain(data,ground){
 return (x,z)=>{
  if(x<2000||x>=6000||z<3000||z>=8000)return ground(x,z);
  const i=Math.floor(x/1000),j=Math.floor(z/1000),tile=data.grids.get(i*100+j);
  if(!tile)return ground(x,z);
  const u=(x-i*1000)/4,v=(z-j*1000)/4,a=Math.floor(u),b=Math.floor(v),k=b*251+a;
  const row=m=>tile[m]*(1-u+a)+tile[m+1]*(u-a);
  const h=(row(k)*(1-v+b)+row(k+251)*(v-b))/50;
  const t=Math.min(1,(z-3000)/180,(6000-x)/220,(x-2000)/180,(8000-z)/160,i===2?(z-5000)/150:1,j<5?(x-3000)/170:1);
  if(t>=1)return h;
  const base=ground(x,z);
  return base+(h-base)*t*t*(3-2*t);
 };
}
export function installEast(p,data,ids){
 const land=p.colliders.land;
 const streets=data.roads.map(([name,width,path])=>({name,width,path,localApproach:true}));
 p.roads.push(...streets);
 let buildings=0,trees=0,pitched=0;
 for(const [id,h,ring] of data.buildings){
  const [x,z]=ring[0];
  if(ids.has(id)||p.isLegacy(x,z))continue;
  const ys=ring.map(([a,b])=>land.heightAt(a,b));
  if(Math.max(...ys)<0)continue;
  const fit=data.roofs[id],ground=Math.max(...ys);
  const top=ground+(fit?fit[1]+fit[2]:h);
  addFootprint(p,[id,Math.min(...ys)-.35,top,1,[[ring]]]);
  if(fit){
   const host=p.structures.at(-1),eave=ground+fit[1],floors=Math.max(1,Math.round(fit[1]/3.05));
   host.shapes[0].roofProfile=makeRoof([ring],eave,top,fit[0]);
   if(host.shapes[0].roofProfile){
    pitched++;
    host.poplar={seed:id,floors,ground,story:fit[1]/floors,front:ring[fit[3]]};
   }
  }
  ids.add(id);buildings++;
 }
 for(const [x,z,h] of data.trees){
  if(p.isLegacy(x,z)||x>3690&&x<3810&&z>6850&&z<7000)continue;
  const y=land.heightAt(x,z);
  if(y<.2)continue;
  p.trees.push({x,z,h,y,w:Math.min(4.3,h*.265),kind:'broadleaf'});trees++;
 }
 p.eastHaven={streets,buildings,trees,pitched};
 for(const {name,path} of streets){
  if(!['COSEY BEACH AV','COSEY BEACH RD','SILVER SANDS RD','SORRENTO AV','GEORGE ST',
    '142-E','337-E','100-N'].includes(name))continue;
  const r=route(path,9);
  for(let d=72,i=0;d<r.len-30;d+=165,i++){
   const dir=i%2?1:-1,lane=dir*1.75,q=sample(r,d,lane);
   p.transit.cars.push({...q,plan:p,road:11,path:r,d,len:r.len,dir,lane,speed:9+i%4,crash:0,chase:0,
    y:land.heightAt(q.x,q.z),yaw:q.yaw+(dir<0?Math.PI:0),tanker:false,police:false});
  }
 }
 eastParks(p);
}
