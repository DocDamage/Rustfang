import {fixture,fitStores} from './shops.js';
import {buildingStream} from '../vegas/stream.js';
import {addPrism} from '../../physics/colliders.js';

let atlas,loading;
export const nycReady=()=>!!atlas;
export function loadNYC(){return loading??=decode().catch(e=>{loading=null;throw e;});}
export function nycData(){if(!atlas)throw Error('New York geography is not loaded');return atlas;}
async function read(name,n=1,json=false){
  const pieces=new Array(n);
  let next=0;
  await Promise.all(Array.from({length:Math.min(n,5)},async()=>{
    while(next<n){
      const i=next++;
      const url=new URL('../../../assets/stages/nyc/'+name+i+'.bin',import.meta.url);
      const response=await fetch(url);
      if(!response.ok)throw Error('Missing NYC data '+name+i);
      pieces[i]=await response.arrayBuffer();
    }
  }));
  const stream=new Blob(pieces).stream().pipeThrough(new DecompressionStream('gzip'));
  const r=new Response(stream);
  return json?r.json():r.arrayBuffer();
}
function index(map,k,id){
  let a=map.get(k);
  if(!a)map.set(k,a=[]);
  a.push(id);
}
function buildings(buffer,count){
  const view=new DataView(buffer),tiles=new Map();
  const xs=new Int32Array(count),zs=new Int32Array(count),refs=new Uint32Array(count);
  let id=0;
  for(let k=0;k<buffer.byteLength;id++){
    refs[id]=k;
    const x=xs[id]=view.getInt32(k,true),z=zs[id]=view.getInt32(k+4,true),n=view.getUint8(k+8);
    let l=x,r=x,t=z,b=z;k+=11;
    for(let i=1;i<n;i++,k+=4){
      const u=x+view.getInt16(k,true),v=z+view.getInt16(k+2,true);
      l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
    }
    if(id===4||id===8||id===1067557||id===604728||id===621087)continue;
    for(let u=Math.floor(l/400);u<=Math.floor(r/400);u++)
      for(let v=Math.floor(t/400);v<=Math.floor(b/400);v++)index(tiles,u*1000+v,id);
  }
  if(id!==count)throw Error('NYC building count mismatch');
  return {view,xs,zs,refs,index:{tiles}};
}
function network(buffer,m){
  const v=new DataView(buffer),roads=[],streets=new Map();
  for(let k=0;k<v.byteLength;){
    let x=v.getInt32(k,true),z=v.getInt32(k+4,true);
    const n=v.getUint16(k+8,true),kind=m.types[v.getUint8(k+10)],width=v.getUint8(k+11)/10;
    const lanes=v.getUint8(k+12)||Math.max(1,Math.round(width/3.4)),flag=v.getUint8(k+13);
    const layer=v.getUint8(k+14),oneway=!!v.getUint8(k+15),name=m.names[v.getUint16(k+16,true)];
    k+=18;
    const path=[[x/4,z/4]],keys=new Set();
    for(let j=1;j<n;j++,k+=4){
      const a=x,b=z;x+=v.getInt16(k,true);z+=v.getInt16(k+2,true);
      if(a===x&&b===z)continue;
      path.push([x/4,z/4]);
      for(let u=Math.floor((Math.min(x,a)-90)/1000);u<=Math.floor((Math.max(x,a)+90)/1000);u++)
        for(let w=Math.floor((Math.min(z,b)-90)/1000);w<=Math.floor((Math.max(z,b)+90)/1000);w++)keys.add(u*1000+w);
    }
    if(path.length<2)continue;
    const road={path,name,width,lanes,kind,layer,flag,oneway,wayId:roads.length};
    if(!flag&&lanes>1&&kind!=='pedestrian'){
      road.divided=oneway;
      road.sections=[{first:0,width,lanes:Array(lanes).fill(Math.min(3.6,(width-.7)/lanes))}];
    }
    roads.push(road);
    if(flag!==2)for(const key of keys)index(streets,key,road);
  }
  return {roads,streets};
}
async function decode(){
  const m=await read('manifest',1,true);
  const blocks=buildings(await read('build',m.build),m.stats.buildings);
  const roads=network(await read('road',m.road),m);
  const [mask,terrain,transit,tracks]=await Promise.all(['mask','terrain','transit',
    'tracks'].map((k,i)=>read(k,m[k],i>1)));
  const [shops,signals,furniture]=await read('streetlife',3,true),fronts=new Map(),lights=new Map();
  for(const [id,i,d,kind,name] of shops)index(fronts,id,{i,u:d/10,kind,name});
  for(const [x,z] of signals)index(lights,Math.floor(x/10)*10000+Math.floor(z/10),[x,z]);
  furniture.forEach(([x,z],j)=>index(blocks.index.tiles,Math.floor(x/100)*1000+Math.floor(z/100),blocks.refs.length+j));
  const commuter=await read("commuter",1,true);
  const [platforms,mezzanines]=await Promise.all(['platforms','mezzanines'].map(k=>read(k,1,true)));
  atlas={...m,platforms,mezzanines,commuter,fronts,lights,furniture,...blocks,...roads,
    mask:new Uint8Array(mask),h:new Uint16Array(terrain),transit,tracks};
}
export function ground({mask,h}){
  function cover(x,z){
    const i=Math.round((x+26000)/5),j=Math.round((z+19000)/5);
    if(i<0||j<0||i>10400||j>10000)return 0;
    return (mask[j*5201+(i>>1)]>>(4*(i&1)))&15;
  }
  function heightAt(x,z){
    if(!cover(x,z))return -4;
    const u=(x+26000)/25,v=(z+19000)/25,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*2081+i;
    return Math.max(1.25,((h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+2081]*(1-a)+h[k+2082]*a)*b)*.25);
  }
  return {cover,inside:(x,z)=>!!cover(x,z),heightAt,waterAt:(x,z)=>cover(x,z)?-Infinity:0,
    tint:(x,z)=>cover(x,z)&8?0x679653:0xb5afa2};
}
export function footprint(data,id){
  const {view:v,xs,zs,refs}=data,x=xs[id]/4,z=zs[id]/4,k=refs[id],n=v.getUint8(k+8);
  const ring=[[x,z]];
  for(let j=1;j<n;j++)ring.push([x+v.getInt16(k+7+j*4,true)/4,z+v.getInt16(k+9+j*4,true)/4]);
  ring.push(ring[0]);
  return {ring,tag:v.getUint16(k+9,true)*.1};
}
function build(p,id){
  if(id>=p.nyc.refs.length)return fixture(p,id);
  const {ring,tag}=footprint(p.nyc,id),[x,z]=ring[0],land=p.colliders.land;
  let low=Infinity,high=-Infinity;
  for(const [u,v] of ring){
    const y=land.surfaceHeightAt(u,v);
    low=Math.min(low,y);high=Math.max(high,y);
  }
  const midtown=Math.hypot(x,z)<1350,base=p.nyc.podium?.get(id)??(low-.28),group=100000+id;
  const roof=high+({621765:111,128:223,294:175,189:227,57:247}[id]||tag||(midtown?20+id%28:7+id%6));
  const shapes=[addPrism(p.colliders,[ring],base,roof,group)];
  const s={id:20000000+id,base,roof,group,shapes,polygons:[[ring]],arch:{family:roof-high>35?'tower':'urban'}};
  if(!p.nyc.podium?.has(id)&&p.nyc.fronts.has(id))fitStores(p,s,ring,p.nyc.fronts.get(id));
  p.structures.push(s);
  return s;
}
export function streamNYC(p){p.blocks=buildingStream(p,build,p.nyc.index);}
