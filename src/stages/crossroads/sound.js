import {riverBlock,riverIndex} from '../river/atlas.js';
import {parcels} from './nightlife.js';
// Long Island Sound, CT State Plane metres. The shared atlas contains no match state.
import {makeRoof} from '../../physics/roof-profile.js';
import {soundDamage} from './sound-damage.js';
import {slipRoads} from './merges.js';
import {loadElmFile,loadElmBytes} from '../elm-city/load.js';
import {buildingStream} from '../vegas/stream.js';
import {addPrism,addBlock} from '../../physics/colliders.js';
import {installSoundRoads} from './sound-roads.js';
const read=k=>loadElmFile('sound/'+k+'.gz'),bytes=k=>loadElmBytes('sound/'+k+'.gz');
const cell=(x,z)=>Math.floor(x/5000)*100+Math.floor(z/5000);
const OVERPASS=336376;
export function indexBuildings(parts,tiles,entries=[],centers=[]){
 for(const buf of parts){
  const v=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);
  for(let k=0;k<v.byteLength;){
   const at=k,x=v.getInt32(k+4,true)/4,z=v.getInt32(k+8,true)/4,n=v.getUint16(k+12,true);
   let l=x,r=x,t=z,b=z;k+=18;
   for(let j=1;j<n;j++,k+=4){
    const X=x+v.getInt16(k,true)/4,Z=z+v.getInt16(k+2,true)/4;
    l=Math.min(l,X);r=Math.max(r,X);t=Math.min(t,Z);b=Math.max(b,Z);
   }
   const id=entries.length;
   entries.push({v,at,n,x,z});
   // The surface survey recorded this Westport overpass as a solid building across the parkway.
   if(v.getUint32(at,true)===OVERPASS)continue;
   centers.push([id,(l+r)/2,(t+b)/2]);
   for(let i=Math.floor(l/100);i<=Math.floor(r/100);i++)
    for(let j=Math.floor(t/100);j<=Math.floor(b/100);j++){
     const key=i*1000+j;
     if(!tiles.has(key))tiles.set(key,[]);
     tiles.get(key).push(id);
    }
  }
 }
 return {entries,centers,tiles};
}
// Survey profiles are filtered independently. Tie coincident CTDOT endpoints
// once when loading the atlas, easing the correction along each approach.
function levelJoints(records){
 const ends=new Map();
 for(const [,kind,,,,,path]of records){
  if(kind==='B')continue;
  for(const step of [1,-1]){
   const start=step===1?0:path.length-1;
   const [x,z,y]=path[start],key=x+','+z;
   if(!ends.has(key))ends.set(key,[]);
   ends.get(key).push({path,start,step,y});
  }
 }
 for(const group of ends.values()){
  if(group.length<2)continue;
  const target=group.reduce((sum,q)=>sum+q.y,0)/group.length;
  for(const {path,start,step,y}of group){
   let d=0;
   path[start][2]=target;
   for(let i=start+step;i>0&&i<path.length-1;i+=step){
    const [x,z]=path[i-step],q=path[i];
    d+=Math.hypot(q[0]-x,q[1]-z);
    if(d>=90)break;
    const t=1-d/90;
    q[2]+=(target-y)*t*t*(3-2*t);
   }
  }
 }
}
async function atlas(prefix,land){
 const [cells,spec,streets,highways,audit,legacy,canopy]=await Promise.all([
  ...['cells','buildings','roads','highways','audit','legacy'].map(k=>read(prefix+k)),bytes(prefix+'canopy')
 ]);
 const tasks=[],parts=[],roads=[];
 for(const [i,j] of cells)tasks.push(async()=>{
  const name=i+'_'+j;
  const [data,wet]=await Promise.all([bytes(prefix+'land'+name),bytes(prefix+'water'+name)]);
  const h=new Int16Array(data.buffer,data.byteOffset,data.length/2);
  if(h.length!==626*626||wet.length!==Math.ceil(1250*1250/8))throw Error('Invalid Connecticut tile '+name);
  for(let k=0;k<h.length;k++)if(k%626)h[k]+=h[k-1];
  if(land.has(i*100+j))throw Error('Overlapping Connecticut tile '+name);
  land.set(i*100+j,{i,j,h,wet,prefix});
 });
 for(let i=0;i<spec.files;i++)tasks.push(async()=>{parts[i]=await bytes(prefix+'build'+i);});
 for(let i=0;i<streets.files;i++)tasks.push(async()=>{roads[i]=await read(prefix+'streets'+i);});
 await Promise.all(Array.from({length:4},async()=>{while(tasks.length)await tasks.shift()();}));
 return {spec,parts,highways,audit,legacy,canopy,signs:streets.signs,roads:roads.flat()};
}
export async function loadSound(){
 const land=new Map();
 const [east,west,roofs]=await Promise.all([atlas('',land),atlas('west/',land),read('west/roofs')]);
 const both=k=>east[k].concat(west[k]);
 const index=indexBuildings(both('parts'),new Map());
 const spec={};
 for(const key of ['files','total','estimated'])spec[key]=east.spec[key]+west.spec[key];
 if(index.entries.length!==spec.total)throw Error('Incomplete Sound footprint index');
 const highways=both('highways'),legacy=both('legacy');
 levelJoints([...highways,...legacy]);
 slipRoads([...highways,...legacy]);
 return {land,index,spec,highways,legacy,roofs,westStart:east.spec.total,audit:both('audit'),
  canopy:east.canopy,westCanopy:west.canopy,signs:both('signs'),
  roads:both('roads').map(([name,width,path])=>({name,width,path,localApproach:true}))};
}
function structure(p,id){
 if(id<0)return riverBlock(p,id);
 const {v,at,n,x,z}=p.sound.index.entries[id],ring=[[x,z]];
 for(let j=1,k=at+18;j<n;j++,k+=4)ring.push([x+v.getInt16(k,true)/4,z+v.getInt16(k+2,true)/4]);
 ring.push(ring[0]);
 const group=3000000+id,level=v.getInt16(at+14,true)/10;
 const fit=id>=p.sound.westStart?p.sound.roofs[id-p.sound.westStart]:null;
 const base=Math.min(level,p.colliders.land.heightAt(x,z))-.7;
 const roof=level+(fit?fit[1]+fit[2]:v.getUint16(at+16,true)/10);
 const shape=addPrism(p.colliders,[ring],base,roof,group);
 const s={group,id:v.getUint32(at,true),base,roof,polygons:[[ring]],shapes:[shape],sound:true};
 if(fit){
  shape.roofProfile=makeRoof([ring],level+fit[1],roof,fit[0]);
  const floors=Math.max(1,Math.round(fit[1]/3.05));
  if(shape.roofProfile)s.poplar={seed:s.id,floors,ground:level,story:fit[1]/floors,front:fit[3]};
 }
 p.structures.push(s);return s;
}
export function soundPhoto(data,x,z,w,l){
 const tile=data.land.get(cell(x,z));
 if(!tile||x>=-7500||z<3500&&x> -18000)return null;
 const {i,j}=tile;
 return {file:'sound/'+tile.prefix+i+'_'+j+'.webp',uv:[x/5000-i,z/5000-j,w/5000,l/5000]};
}
export function soundTerrain(p,data){
 const land=p.colliders.land,oldWater=land.waterAt;
 p.sound=data;
 const lookup=(x,z)=>x< -7500&&(z>=3500||x<=-18000)?data.land.get(cell(x,z)):null;
 for(const type of ['heightAt','visualHeightAt','sourceHeight']){
  const prev=land[type];
  land[type]=(x,z)=>{
   const tile=lookup(x,z);
   if(!tile)return prev(x,z);
   const {i,j,h}=tile,u=(x-5000*i)/8,v=(z-5000*j)/8;
   const a=Math.floor(u),b=Math.floor(v),f=u-a,g=v-b,k=b*626+a;
   const row=m=>h[m]*(1-f)+h[m+1]*f;
   const y=(row(k)*(1-g)+row(k+626)*g)*.1;
   const d=Math.min(-7500-x,Math.max(z-3500,-18000-x));
   return d>=150?y:prev(x,z)*(1-d/150)+y*d/150;
  };
 }
 land.waterAt=(x,z)=>{
  const tile=lookup(x,z);
  if(!tile)return oldWater(x,z);
  const {i,j,wet}=tile,k=Math.floor((z-j*5000)/4)*1250+Math.floor((x-i*5000)/4);
  if(!(wet[k>>3]&(128>>(k&7))))return oldWater(x,z);
  return Math.max(.05,land.sourceHeight(x,z)+.12);
 };
}
export function installSound(p){
 const d=p.sound;
 p.blocks=buildingStream(p,structure,riverIndex(parcels(d.index),p.river));
 installSoundRoads(p,d);
 soundDamage(p);
 plant(p,d.canopy,false);
 plant(p,d.westCanopy,true);
 if(d.westchester)plant(p,d.westchester.canopy,true);
}
function plant(p,bytes,west){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 for(let i=0;i<v.byteLength;i+=5){
  // West uses a local origin and unsigned southings beyond 32,767 metres.
  const x=-v.getUint16(i,true)-(west?35000:0);
  const z=west?v.getUint16(i+2,true):v.getInt16(i+2,true),h=v.getUint8(i+4)/5;
  // Imagery finds canopy hanging over the carriageway. The trunk cannot stand in a lane.
  const verge=west&&p.sound.westchester&&x< -62000?6:.6;
  if(p.interstate.query(x,z)?.some(s=>s.way.sound&&Math.abs((x-s.x)*s.v-(z-s.z)*s.u)<s.width+verge&&
     Math.abs((x-s.x)*s.u+(z-s.z)*s.v)<s.len*.5+verge))continue;
  const y=p.colliders.land.heightAt(x,z);
  if(p.colliders.land.waterAt(x,z)>y)continue;
  const shape=addBlock(p.colliders,{x,z,hx:.25,hz:.25,y0:y-.3,y1:y+h*.72});
  p.trees.push({x,z,y,h,w:Math.min(6,h*.31),kind:'broadleaf',shape});
 }
}
