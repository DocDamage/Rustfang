// NYC geometry stays in its native metre grid. These offsets preserve 250 m tile boundaries.
import {loadElmFile,loadElmBytes} from '../elm-city/load.js';
import {indexBuildings} from './sound.js';
export const DX=-90250,DZ=60500;
const file=k=>'westchester/'+k+'.gz';
let survey,pending;
export const westReady=()=>!!survey;
export function loadWestchester(){
 return pending??=decode().catch(e=>{pending=null;throw e;});
}
async function decode(){
 const m=await loadElmFile(file('manifest'));
 const heights=new Int16Array(m.w*m.h),mask=new Uint8Array(heights.length);
 const parts=[],streets=[],tasks=[];
 const canopy=await loadElmBytes(file('canopy'));
 for(let i=0;i<m.blocks;i++)tasks.push(async()=>{parts[i]=await loadElmBytes(file('blocks'+i));});
 for(let i=0;i<m.streets;i++)tasks.push(async()=>{streets[i]=await loadElmFile(file('streets'+i));});
 for(let j=0;j<m.h;j+=200)tasks.push(async()=>{
  const buf=await loadElmBytes(file('land'+j/200)),n=m.w*Math.min(200,m.h-j);
  if(buf.length!==3*n)throw Error('Incomplete Westchester terrain');
  heights.set(new Int16Array(buf.buffer,buf.byteOffset,n),j*m.w);
  mask.set(buf.subarray(n*2),j*m.w);
 });
 const [highways,signs]=await loadElmFile(file('decks'));
 await Promise.all(Array.from({length:5},async()=>{while(tasks.length)await tasks.shift()();}));
 const roads=streets.flat().map(([name,width,path])=>({name,width,path,localApproach:true}));
 // Four 10 m rings of easing inside the county mask on the CT side.
 const blend=new Uint8Array(mask.length);
 for(let j=1;j<m.h-1;j++)for(let i=1;i<m.w-1;i++){
  const k=j*m.w+i;
  if(mask[k])blend[k]=Math.min(5,1+blend[k-1],1+blend[k-m.w]);
 }
 for(let j=m.h-2;j>0;j--)for(let i=m.w-2;i>0;i--){
  const k=j*m.w+i;
  blend[k]=Math.min(blend[k],1+blend[k+1],1+blend[k+m.w]);
 }
 survey={...m,canopy,parts,highways,signs,roads,heights,mask,blend};
}
const cache=new WeakMap();
export function linkSound(base){
 if(cache.has(base))return cache.get(base);
 const {entries,centers,tiles}=base.index;
 const index=indexBuildings(survey.parts,new Map([...tiles].map(([key,ids])=>[key,ids.slice()])),entries.slice(),centers.slice());
 if(index.entries.length!==entries.length+survey.count)throw Error('Incomplete Westchester index');
 const sound={...base,index,westchester:survey,spec:{...base.spec,total:index.entries.length}};
 for(const key of ['highways','signs','roads'])sound[key]=base[key].concat(survey[key]);
 cache.set(base,sound);
 return sound;
}
export function linkTerrain(p,city){
 const land=p.colliders.land,ny=city.colliders.land;
 const {x:X,z:Z,w,h,step,mask,heights}=survey;
 const cell=(x,z)=>{
  const i=Math.round((x-X)/step),j=Math.round((z-Z)/step);
  return i<0||i>=w||j<0||j>=h?0:mask[j*w+i];
 };
 const cityAt=(x,z)=>x< -64250&&z>=41500;
 function sample(x,z,values=heights){
  const u=(x-X)/step,v=(z-Z)/step,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*w+i;
  return .1*((values[k]*(1-a)+values[k+1]*a)*(1-b)+(values[k+w]*(1-a)+values[k+w+1]*a)*b);
 }
 land.newYork=(x,z)=>cell(x,z)||cityAt(x,z);
 land.nyTint=(x,z)=>(cell(x,z)&3)===2?0x689355:cell(x,z)?0xa6ac89:ny.tint(x-DX,z-DZ);
 for(const type of ['heightAt','visualHeightAt','sourceHeight','waterAt']){
  const prev=land[type],water=type==='waterAt';
  const read=water?ny.waterAt:type==='heightAt'?ny.heightAt:type==='visualHeightAt'?ny.visualHeightAt:ny.surfaceHeightAt;
  land[type]=(x,z)=>{
   if(x> -58000||z<23500)return prev(x,z);
   const k=cell(x,z);
   if(!k)return cityAt(x,z)?read(x-DX,z-DZ):prev(x,z);
   if(water)return (k&3)===3?Math.max(.05,sample(x,z)+.12):-Infinity;
   const y=sample(x,z);
   // Ease the 45 m NY survey margin into the existing Connecticut DEM.
   if(x> -68000&&x< -61000&&z>24500&&z<35500){
    const t=Math.max(0,(sample(x,z,survey.blend)*10-1)/4);
    if(t<1)return y*t+prev(x,z)*(1-t);
   }
   if(cityAt(x,z)&&ny.inside(x-DX,z-DZ)){
    const t=Math.min(1,Math.max(0,(k>>2)/60));
    return y+(read(x-DX,z-DZ)-y)*t;
   }
   return y;
  };
 }
 Object.assign(p.colliders.bounds,{minX:DX-25980,maxZ:DZ+30980});
 p.stage.reach=p.colliders.limit=25980-DX;
}

// Raised decks can meet surface streets between DEM samples. Shape the
// ground at exposed ends, preserving clearance over unrelated lower decks.
export function gradeEnds(p){
 const land=p.colliders.land,ends=new Map(),grid=new Map();
 const key=(i,j)=>i*4096+j;
 for(const [,kind,,,,,path] of survey.highways){
  for(const i of [0,path.length-1]){
   const [x,z,y]=path[i],id=Math.round(x*10)+','+Math.round(z*10);
   ends.set(id,ends.has(id)||kind==='M'?null:{x,z,y});
  }
 }
 for(const pt of ends.values()){
  if(!pt)continue;
  const {x,z,y}=pt;
  const lift=y-land.heightAt(x,z);
  if(lift<.38||land.waterAt(x,z)>y)continue;
  const r=Math.min(100,6+lift/.085);
  for(let i=Math.floor((x-r)/64);i<=Math.floor((x+r)/64);i++)
   for(let j=Math.floor((z-r)/64);j<=Math.floor((z+r)/64);j++){
    const k=key(i,j);
    if(!grid.has(k))grid.set(k,[]);
    grid.get(k).push(pt);
   }
 }
 for(const type of ['heightAt','visualHeightAt']){
  const read=land[type];
  land[type]=(x,z)=>{
   const base=read(x,z);
   if(x> -58500||z<23500||z>48600||x< -85000)return base;
   const list=grid.get(key(Math.floor(x/64),Math.floor(z/64)));
   if(!list)return base;
   let target=base;
   for(const pt of list){
    const d=Math.hypot(x-pt.x,z-pt.z);
    target=Math.max(target,pt.y-.13-.095*Math.max(0,d-4));
   }
   if(target===base)return base;
   for(const s of p.interstate.query(x,z)??[]){
    const t=(x-s.x)*s.u+(z-s.z)*s.v;
    const d=Math.hypot(Math.max(0,Math.abs(t)-s.len/2),Math.max(0,Math.abs((x-s.x)*s.v-(z-s.z)*s.u)-s.half));
    if(d>=12)continue;
    const y=s.h+Math.min(.5,Math.max(-.5,t/s.len))*(s.b[2]-s.a[2]);
    target=Math.min(target,y-.08+.14*d);
   }
   return Math.max(base,target);
  };
 }
}
