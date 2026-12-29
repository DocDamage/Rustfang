import {furnish} from './rooms.js';
import {courtIndex} from './courts.js';
import {rooftop} from './communities.js';
import {restorePeaks} from './relief.js';
import {replaced} from './landmarks.js';
import {loadElmBytes,loadElmFile} from '../elm-city/load.js';
import {buildingStream} from '../vegas/stream.js';
import {addPrism} from '../../physics/colliders.js';

let atlas,loading;
export const rioReady=()=>!!atlas;
export function loadRio(){return loading??=decode().catch(e=>{loading=null;throw e;});}
export function rioData(){if(!atlas)throw Error('Rio geography is not loaded');return atlas;}
const path='../rio/';
async function decode(){
  const spec=await loadElmFile(path+'manifest.gz');
  const [rail,cables,attrs]=await loadElmFile(path+'mobility.gz');
  const names=await loadElmFile(path+'names.gz');
  const [survey,omit]=await loadElmFile(path+"details.gz"),missing=new Set(omit);
  const [paths,steps]=await loadElmFile(path+'community-paths.gz');
  const courts=courtIndex(await loadElmFile(path+'community-courts.gz'));
  const green=await loadElmFile(path+'community-green.gz');
  const queue=['water','limits','community-mask','community-houses','community-ids'];
  for(const key of ['terrain','road','build'])for(let i=0;i<spec[key];i++)queue.push(key+i);
  const parts={};
  await Promise.all(Array.from({length:6},async()=>{
    while(queue.length){
      const k=queue.shift();
      parts[k]=await loadElmBytes(path+k+'.gz');
    }
  }));
  const heights=new Uint16Array(2961*1681),tiles=new Map(),buildings=[],roads=[],streets=new Map();
  let offset=0;
  for(let i=0;i<spec.terrain;i++){
    const bytes=parts['terrain'+i];
    new Uint8Array(heights.buffer).set(bytes,offset);offset+=bytes.length;
  }
  if(offset!==heights.byteLength)throw Error('Rio height field is incomplete');
  restorePeaks(heights);
  const view=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
  for(let i=0;i<spec.road;i++){
    const v=view(parts['road'+i]);
    for(let k=0;k<v.byteLength;){
      const width=v.getUint8(k),flag=v.getUint8(k+1),name=names[v.getUint16(k+2,true)],n=v.getUint16(k+4,true);
      let x=v.getInt32(k+6,true),z=v.getInt32(k+10,true);
      k+=14;
      const path=[[x/4,z/4]],keys=new Set();
      for(let j=1;j<n;j++){
        const a=x,b=z;x+=v.getInt16(k,true);z+=v.getInt16(k+2,true);k+=4;
        path.push([x/4,z/4]);
        for(let u=Math.floor((Math.min(x,a)-96)/1000);u<=Math.floor((Math.max(x,a)+96)/1000);u++)
          for(let w=Math.floor((Math.min(z,b)-96)/1000);w<=Math.floor((Math.max(z,b)+96)/1000);w++)
            keys.add(u*1000+w);
      }
      const road={width,flag,name,path};
      const attr=attrs[roads.length];
      if(attr){
        const [kind,layer,count,oneway,ref,wayId]=attr;
        const lanes=Math.min(8,count||Math.max(1,Math.round(width/3.5)));
        Object.assign(road,{kind,layer,lanes,oneway,name:name||ref,wayId});
        if(!flag&&lanes>0){
          const margin=Math.min(width*.12,Math.max(.35,(width-3.5*lanes)/2));
          road.sections=[{first:0,width,lanes:Array(lanes).fill((width-2*margin)/lanes)}];
          road.divided=oneway;
        }
      }
      roads.push(road);
      if(flag!==2)for(const key of keys){if(!streets.has(key))streets.set(key,[]);streets.get(key).push(road);}
    }
  }
  // Each record stores a quarter-metre origin inside a 500 m cell and signed vertex offsets.
  const ids=parts['community-ids'],community=new Uint16Array(ids.buffer,ids.byteOffset,ids.byteLength/2);
  const xs=new Int32Array(community.length),zs=new Int32Array(community.length),refs=new Uint32Array(community.length);
  parts['build'+spec.build]=parts['community-houses'];
  let count=0;
  for(let i=0;i<=spec.build;i++){
    const v=view(parts['build'+i]);buildings.push(v);
    for(let k=0;k<v.byteLength;){
      const X=v.getInt16(k,true)*2000,Z=v.getInt16(k+2,true)*2000,end=k+8+v.getUint32(k+4,true);k+=8;
      while(k<end){
        const id=count++,x=xs[id]=X+v.getUint16(k,true),z=zs[id]=Z+v.getUint16(k+2,true);
        refs[id]=i*16777216+k;
        const n=v.getUint8(k+4);k+=6;
        let l=x,r=x,t=z,b=z,onCourt=courts.covers(x/4,z/4);
        for(let j=1;j<n;j++){
          const u=x+v.getInt16(k,true),w=z+v.getInt16(k+2,true);k+=4;
          l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,w);b=Math.max(b,w);
          if(!onCourt&&courts.covers(u/4,w/4))onCourt=true;
        }
        if(onCourt||missing.has(id)||courts.covers((l+r)/8,(t+b)/8)||replaced((l+r)/8,(t+b)/8)){refs[id]=0xffffffff;
        continue;}
        for(let a=Math.floor(l/400);a<=Math.floor(r/400);a++)for(let c=Math.floor(t/400);c<=Math.floor(b/400);c++){
          const key=a*1000+c;if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(id);
        }
      }
    }
  }
  if(count!==community.length||count<=spec.count)throw Error('Rio footprint count mismatch');
  const centers={*[Symbol.iterator](){for(let i=0;i<count;i++)if(refs[i]!==0xffffffff)yield [i,xs[i]/4,zs[i]/4];}};
  atlas={rail,cables,count,courts,green,mask:parts['community-mask'],community,paths,
    steps,survey,heights,water:parts.water,limits:parts.limits,streets,roads,buildings,
    xs,zs,refs,index:{tiles,centers}};
}
function build(p,id){
  const {xs,zs,refs,buildings}=p.rio,ref=refs[id],v=buildings[ref>>>24];
  const x=xs[id]/4,z=zs[id]/4,ring=[[x,z]];
  let k=ref&0xffffff;
  const n=v.getUint8(k+4),measured=p.rio.survey[id]??v.getUint8(k+5)*.5;
  k+=6;
  let area=0,low=p.colliders.land.surfaceHeightAt(x,z),high=low;
  for(let j=1;j<n;j++){
    const u=x+v.getInt16(k,true)*.25,w=z+v.getInt16(k+2,true)*.25;k+=4;
    const h=p.colliders.land.surfaceHeightAt(u,w);
    low=Math.min(low,h);high=Math.max(high,h);
    area+=(ring[j-1][0]-x)*(w-z)-(ring[j-1][1]-z)*(u-x);
    ring.push([u,w]);
  }
  ring.push(ring[0]);area=Math.abs(area)*.5;
  const community=p.rio.community[id];
  const inferred=community&&area<500?3.12*(1+((id*31>>>1)%3)+(area>130?1:0)):null;
  const base=low-.35,roof=high+(measured>2?measured:inferred??(area<180?4+id%3:area<650?7+id%6:12+id%10));
  const group=100000+id,shapes=[addPrism(p.colliders,[ring],base,roof,group)];
  const s={community,id:20000000+id,base,roof,group,shapes,polygons:[[ring]],arch:{family:roof-high>24?
    'tower':area<200?'house':'urban'}};
  if(community){s.terrain=p.colliders.land.surfaceHeightAt;rooftop(p,s,area);furnish(p,s,ring,low,high,area);}
  p.structures.push(s);return s;
}
export function streamRio(p){p.blocks=buildingStream(p,build,p.rio.index);}
