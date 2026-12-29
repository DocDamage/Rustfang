import {decks} from '../vegas/decks.js';
import {arcadeFloor} from './orlando-arcades.js';
import {loadElmBytes,loadElmFile} from '../elm-city/load.js';
import {addFootprint} from './plan.js';
import {addBlock,covers,queryArea} from '../../physics/colliders.js';

let data,loading;
export const orlandoReady=()=>!!data;
export const orlandoBounds={minX:-4000,maxX:11000,minZ:-11000,maxZ:5000};
const meters=([x,z])=>[x*.1,z*.1];
async function decode(){
  const chunks=(name,n,read=loadElmFile)=>Promise.all(Array.from({length:n},(_,i)=>read('../orlando/'+name+i+'.gz')));
  const [roads,blocks,dem,water,trees,[surveys,bridges]]=await Promise.all([chunks('roads',4),chunks('blocks',10),
    chunks('dem',8,loadElmBytes),loadElmBytes('../orlando/water.gz'),chunks('trees',2),
      loadElmFile('../orlando/surveys.gz')]);
  const heights=new Int16Array(1501*1601);
  let offset=0;
  for(const a of dem){new Uint8Array(heights.buffer).set(a,offset);offset+=a.byteLength;}
  if(offset!==heights.byteLength)throw Error('Incomplete Orlando terrain');
  const streets=roads.flat().map(([name,width,l])=>({name,width,path:l.map(meters)}));
  data={surveys,bridges,streets,blocks:blocks.flat(),heights,water,trees:trees.flat()};
}
export function loadOrlando(){return loading??=decode().catch(e=>{loading=null;throw e;});}
export function cityRelief(){
  if(!data)return null;
  const {heights:h,water}=data,datum=h[1100*1501+400];
  const clamp=(v,hi)=>Math.min(Math.max(v,0),hi);
  function level(x,z){
    const u=clamp(400+x*.1,1499.999),v=clamp(1100+z*.1,1599.999),i=Math.floor(u),j=Math.floor(v);
    const a=u-i,b=v-j,k=i+j*1501;
    const m=clamp((Math.max(Math.abs(x),Math.abs(z))-1600)/330,1);
    return ((h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+1501]*(1-a)+h[k+1502]*a)*b-datum)*.1*m*m*(3-2*m);
  }
  // The fictional east entrance crosses a pond. Keep the water on both sides
  // of the causeway and cut a road-width strip out of the collision mask.
  const dry=new Set();
  function causeway(x,z){
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)
      dry.add(Math.round(1000+x*.25)+i+3751*(Math.round(2750+z*.25)+j));
  }
  function wet(x,z){
    const k=Math.round(1000+x*.25)+3751*Math.round(2750+z*.25);
    return !dry.has(k)&&!!(water[k>>3]&(128>>(k&7)));
  }
  return {level,wet,causeway};
}
export function orlando(p){
  if(!data)return;
  const {streets,blocks,trees}=data,land=p.colliders.land;
  p.orlando=true;p.roads.push(...streets);
  decks(p,data.bridges.map(([name,width,path,layer,oneway])=>({name,width,path,lanes:Math.max(1,
    Math.round((width-2.7)/3.65)),layer,oneway})));
  const links=p.roads.filter(s=>s.entrance);
  const reserved=new Set();
  for(const {path,width} of links){
    const [[x,z],[u,v]]=path,l=Math.hypot(u-x,v-z);
    const a=x===1640&&z===-155?-44:0;
    for(let j=a;j<=Math.ceil(l);j++){
      const X=x+(u-x)*Math.max(j,0)/l+Math.min(j,0),Z=z+(v-z)*Math.max(j,0)/l;
      land.causeway(X,Z);
      reserved.add(Math.round(X/12)+10000*Math.round(Z/12));
    }
  }
  function near(x,z){
    if(Math.max(Math.abs(x),Math.abs(z))>2110)return false;
    const k=Math.round(x/12)+10000*Math.round(z/12);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(reserved.has(k+i+j*10000))return true;
    return false;
  }
  for(const [i,[height,points]] of blocks.entries()){
    const ring=points.map(meters);
    if(ring.length<3||ring.some(([x,z])=>near(x,z)))continue;
    ring.push(ring[0]);
    const [x,z]=ring[0],base=land.heightAt(x,z);
    let area=0,low=base;
    for(let j=1;j<ring.length;j++){
      const [u,v]=ring[j],[a,b]=ring[j-1];
      area+=a*v-b*u;low=Math.min(low,land.heightAt(u,v));
    }
    area=Math.abs(area)*.5;
    const core=Math.hypot(x-8880,z+7510)<820;
    const tall=core&&area>650;
    const h=data.surveys[i]?.[0]??(height>20?height/10:tall?20+i%17*5:area<290?4.3+i%3:area>1800?11+i%4:7+i%5);
    const gallery=area>420&&h>8&&ring.length<=15&&base-low<1.1;
    addFootprint(p,[9000000+i,gallery?base+5.3:low-.45,base+h,1,[[ring]]]);
    const s=p.structures.at(-1);
    s.arch={family:tall||h>32?'tower':area<290?'house':area>1800?'industrial':'urban'};
    if(gallery)arcadeFloor(p,s,ring,low-.45,base+5.3);
  }
  const nearby=[];
  for(const [u,v,h] of trees){
    if((u+v)%3)continue;
    const x=u*.1,z=v*.1,y=land.heightAt(x,z);
    if(near(x,z)||land.waterAt(x,z)>y)continue;
    // Keep both trunks and crowns clear of the newly elevated carriageways.
    const pad=h*.28+1,n=queryArea(p.colliders,x-pad,z-pad,x+pad,z+pad,nearby);
    let obstructs=false;
    for(let i=0;i<n;i++)if(nearby[i].crossing&&covers(nearby[i],x,z,pad)){obstructs=true;break;}
    if(obstructs)continue;
    const shape=addBlock(p.colliders,{x,z,y0:y-.35,y1:y+h*.76,hx:.32,hz:.32});
    p.trees.push({x,z,y,h,w:h*.28,kind:h%3?'broadleaf':'palm',shape});
  }
}
export function approach(x,z,axis){
  let best=[x,z],d=Infinity;
  for(const road of data?.streets??[]){
    if(!road.name||road.width>12)continue;
    for(const pt of road.path){
      const delta=(pt[axis]-(axis?z:x))*Math.sign(axis?z:x);
      if(delta<6||delta>280)continue;
      const dist=Math.hypot(x-pt[0],z-pt[1]);
      if(dist<d){best=pt;d=dist;}
    }
  }
  return best;
}
