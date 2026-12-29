import {loadRiver} from '../river/atlas.js';
import {loadSound,soundPhoto} from './sound.js';
import {loadInland,townPhoto} from './inland.js';
import {loadEast,eastTerrain,eastPhoto} from './east-haven.js';
import {insetTerrain} from './continuations.js';
import {loadElmFile,decodeBytes} from '../elm-city/load.js';
import {elevation,photoTile} from './meriden.js';
import {sample,routes,tunnel} from './routes.js';
const limit=t=>Math.min(1,Math.max(0,t));
const mix=(a,b,t)=>a+(b-a)*t;
export async function loadRegion(){
 const inland=loadInland(),river=loadRiver();
 const pieces=await Promise.all(Array.from({length:9},(_,i)=>loadElmFile('region/relief-'+i+'.json.gz')));
 const heights=new Map();
 for(const chunk of pieces)for(const [key,value] of Object.entries(chunk)){
  const bytes=decodeBytes(value);
  heights.set(key,new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2));
 }
 const photos=new Set(await loadElmFile('region/tiles.json'));
 const extra=await loadElmFile('region/continuations.json.gz');
 return {river:await river,inland:await inland,sound:await loadSound(),east:await loadEast(),
   heights,photos,extra,canopy:await loadElmFile('region/canopy.json.gz'),
   inventory:await loadElmFile('region/interchanges.json.gz'),buildings:await loadElmFile('region/districts.json.gz')};
}
function terrain(heights,x,z,fallback){
 const a=Math.floor(x/1000),b=Math.floor(z/1000),h=heights.get(a+','+b);
 if(!h){
  if(!fallback)return 0;
  // Match every 10 m lidar edge sample, including the odd samples between 20 m DEM posts.
  const u=x-a*1000,v=z-b*1000;
  let y=fallback(x,z);
  function edge(tile,first,stride,d,t,X,Z){
   if(!tile)return;
   const i=Math.min(99,Math.floor(t*.1)),k=first+i*stride;
   y+=(mix(tile[k],tile[k+stride],t*.1-i)/20-fallback(X,Z))*(1-d/30);
  }
  if(u<30)edge(heights.get((a-1)+','+b),100,101,u,v,a*1000,z);
  if(u>970)edge(heights.get((a+1)+','+b),0,101,1000-u,v,(a+1)*1000,z);
  if(v<30)edge(heights.get(a+','+(b-1)),10100,1,v,u,x,b*1000);
  if(v>970)edge(heights.get(a+','+(b+1)),0,1,1000-v,u,x,(b+1)*1000);
  return y;
 }
 const u=(x-1000*a)*.1,v=(z-1000*b)*.1,i=Math.floor(u),j=Math.floor(v),k=i+j*101;
 return mix(mix(h[k],h[k+1],u-i),mix(h[k+101],h[k+102],u-i),v-j)/20;
}
export function installRelief(p,data){
 const land=p.colliders.land,areas=new Set(),key=(i,j)=>i*2048+j;
 const add=(x,z,w,l)=>{
  for(let i=x/100;i<(x+w)/100;i++)for(let j=z/100;j<(z+l)/100;j++)areas.add(key(i,j));
 };
 for(const {meta:m} of p.geo.cover)add(-3400+m.x*800-(m.x>=9?400:0),-2700+m.z*800-(m.z>=7?200:0),m.width,m.height);
 for(const a of p.northAreas)add(a.x,a.z,a.w,a.l);
 const has=(x,z)=>areas.has(key(Math.floor(x/100),Math.floor(z/100)));
 const axis=sample(routes[2],tunnel);
 const raw=eastTerrain(data.east,insetTerrain(data.extra,(x,z)=>terrain(data.heights,x,z,data.inland?.height)));
 const base=raw(axis.x-axis.dx*265,axis.z-axis.dz*265);
 const exit=raw(axis.x+axis.dx*265,axis.z+axis.dz*265);
 const outside=(x,z)=>{
  let h=raw(x,z);
  const margin=Math.min(x-7000,9750-x,z+27750,-26250-z);
  if(margin>0)h=mix(h,elevation(x,z)+48,limit(margin/210));
  if(Math.abs(x-axis.x)<380&&Math.abs(z-axis.z)<380){
   const u=(x-axis.x)*axis.dx+(z-axis.z)*axis.dz,v=(x-axis.x)*axis.dz-(z-axis.z)*axis.dx;
   h=mix(h,mix(base,exit,limit((u+265)/530)),limit((270-Math.abs(u))/70)*limit((50-Math.abs(v))/27));
  }
  return h;
 };
 // Only sample legacy terrain on the inside of its footprint, including reentrant corners.
 const border=new Map();
 for(const k of areas)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const id=k+i*2048+j;
  if(areas.has(id))continue;
  if(!border.has(id))border.set(id,[]);
  const a=Math.round(k/2048),b=k-a*2048;
  border.get(id).push([100*a,100*b]);
 }
 for(const type of ['heightAt','visualHeightAt','sourceHeight']){
  const original=land[type];
  land[type]=(x,z)=>{
   if(has(x,z))return original(x,z);
   const h=outside(x,z),edges=border.get(key(Math.floor(x/100),Math.floor(z/100)));
   if(!edges)return h;
   let sum=0,weight=0,closest=180;
   for(const [a,b] of edges){
    const u=Math.max(a+.001,Math.min(x,a+99.999)),v=Math.max(b+.001,Math.min(z,b+99.999));
    const d=Math.hypot(u-x,v-z);
    if(d>=180)continue;
    closest=Math.min(closest,d);
    const w=(1/d-1/180)**2;sum+=w*original(u,v);weight+=w;
   }
   return weight?mix(sum/weight,h,closest/180):h;
  };
 }
 // These two crossings also fall into the older Hamden heightfield.
 // Blend the ground returns over the legacy terrain, keeping decks separate.
 for(const key of ['heightAt','visualHeightAt','sourceHeight']){
  const old=land[key];
  land[key]=(x,z)=>{
   const y=old(x,z);
   if(z> -9500||z< -10500||x<1150||x>3900)return y;
   const d=Math.min(Math.max(Math.abs(x-1443),Math.abs(z+10234)),
    Math.max(Math.abs(x-3637),Math.abs(z+9730)));
   if(d>=235)return y;
   const a=limit((235-d)/102);
   return mix(y,raw(x,z),a*a*(3-2*a));
  };
 }
 const water=land.waterAt;
 land.waterAt=(x,z)=>has(x,z)?water(x,z):x>=2200&&x<5800&&z>=3400&&z<8000&&
   raw(x,z)<.05?.05:x< -15900&&x> -17000&&z>10900&&z<12200&&raw(x,z)<-.35?0:-Infinity;
 p.isLegacy=has;
 p.extensionTiles=(map,i,j)=>{
  const x=i*250,z=j*250;
  const addTile=(a,b,w,l)=>{
   if(has(a+1,b+1))return;
   const key='ext'+a+','+b,u=Math.floor(a/2000),v=Math.floor(b/2000);
   const photo=land.newYork?.(a+w/2,b+l/2)?null:soundPhoto(data.sound,a,b,w,
     l)??eastPhoto(data.east,a,b,w,l)??photoTile(i,j)??townPhoto(a,b,w,l,data.photos.has(u+','+v)?
     {file:'region/'+u+'_'+v+'.webp',
    uv:[(a-u*2000)/2000,(b-v*2000)/2000,w/2000,l/2000]}:null);
   map.set(key,{key,x:a,z:b,w,l,north:true,photo});
  };
  if(x>5100||x< -10100||z< -15000||z>8500)return addTile(x,z,250,250);
  for(let a=x;a<x+250;){
   const A=Math.min(x+250,(Math.floor(a/100)+1)*100);
   for(let b=z;b<z+250;){
    const B=Math.min(z+250,(Math.floor(b/100)+1)*100);
    addTile(a,b,A-a,B-b);b=B;
   }
   a=A;
  }
 };
}
