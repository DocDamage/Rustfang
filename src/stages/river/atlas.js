import {makeRoof} from '../../physics/roof-profile.js';
import {approaches} from './approaches.js';
import {loadElmBytes,loadElmFile} from '../elm-city/load.js';
import {addPrism} from '../../physics/colliders.js';
import {places,occupied,edge} from './places.js';
import {indexBuildings} from '../vegas/stream.js';
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
export async function loadRiver(){
 const [roads,trees,blocks,shore,cove,streets,homes,land,water,[links,drives]]=await Promise.all([
  ...['roads','trees','blocks'].map(n=>loadElmFile('river/'+n+'.gz')),
  loadElmBytes('river/shore.gz'),loadElmBytes('river/cove.gz'),
  ...['roads','homes','land'].map(n=>loadElmFile('valley/'+n+'.gz')),
  loadElmBytes('valley/water.gz'),loadElmFile('valley/drives.gz')
 ]);
 if(water.length!==1201*2601||shore.length!==7501*6501||
   cove.length!==1501*2001)throw Error('Invalid Connecticut shore atlas');
 // Hartford's attached Civic Center frontage is rebuilt around the vehicle entrance.
 const entries=blocks.filter(([id,,ring])=>id!==1582426688&&!ring.some(([x,z])=>occupied(x,z,5)));
 const firstHome=entries.length;
 for(const row of homes)if(!occupied(...row[2][0],8))entries.push(row);
 const index=indexBuildings(entries.map(([id,,ring])=>[id,0,0,0,0,0,[ring]]));
 return {roads:roads.concat(approaches,streets,links),trees:trees.concat(land[3]),entries,
   index,shore,cove,water,land,drives,firstHome};
}
// Negative stream ids leave the existing Sound and Westchester indexes intact.
export function riverIndex(base,data){
 if(!data)return base;
 for(const [id,x,z] of data.index.centers)base.centers.push([-1-id,x,z]);
 for(const [key,ids] of data.index.tiles)base.tiles.set(key,(base.tiles.get(key)??[]).concat(ids.map(i=>-1-i)));
 return base;
}
export function riverBlock(p,id){
 const [osm,h,ring]=p.river.entries[-1-id],group=6000000-id;
 const heights=ring.map(([x,z])=>p.colliders.land.heightAt(x,z));
 const base=Math.min(...heights)-.6,roof=Math.max(...heights)+h;
 const closed=ring.concat([ring[0]]);
 const shapes=[addPrism(p.colliders,[closed],base,roof,group)];
 const s={group,id:osm,base,roof,polygons:[[closed]],shapes,sound:true};
 if(-1-id>=p.river.firstHome&&h<=10&&ring.length<=14){
  let best=0,angle=0;
  for(let i=0;i<ring.length;i++){
   const [x,z]=closed[i],[u,v]=closed[i+1],length=Math.hypot(u-x,v-z);
   if(length>best){angle=Math.atan2(v-z,u-x);best=length;}
  }
  if(best<36){
   shapes[0].roofProfile=makeRoof([closed],roof-2.2,roof,angle);
   if(shapes[0].roofProfile){
    const floors=Math.max(1,Math.round((h-2.2)/3));
    s.poplar={seed:osm,floors,ground:roof-h,story:(h-2.2)/floors,front:ring[0]};
   }
  }
 }
 p.structures.push(s);
 return s;
}
function distance(data,x,z){
 const north=z< -55000&&x>=19000&&x<31000;
 const fine=x>=68000&&x<71000&&z>=-12000&&z< -8000;
 const a=north?data.water:fine?data.cove:data.shore,w=north?1201:fine?1501:7501,step=fine?2:10;
 const u=(x-(north?19000:fine?68000:10000))/step,v=(z+(north?80000:fine?12000:56000))/step;
 if(u<0||v<0||u>=w-1||v>=(fine?2000:6500))return 320;
 const i=Math.floor(u),j=Math.floor(v),k=i+j*w;
 const at=n=>a[n]===255?-1:a[n];
 const row=n=>at(n)*(1-u+i)+at(n+1)*(u-i);
 return (row(k)*(1-v+j)+row(k+w)*(v-j))*step;
}
// Outside the survey, fit rolling terrain to the mapped waterline. The old DEM ends
// at x=21000 and z=-41000. Blend on the inside so a road never jumps off that edge.
export function installRiverLand(p,data){
 const land=p.colliders.land;
 p.river=data;
 const pads=places.filter(o=>o.x<0).map(o=>({...o,y:land.heightAt(o.x,o.z)}));
 const water=land.waterAt;
 function height(x,z,d){
  if(d<0)return Math.max(-4,d*1.9);
  const harbor=Math.max(Math.abs(x-69100)-650,Math.abs(z+9640)-870);
  const capital=Math.hypot(x-19800,z+50800);
  const sun=Math.hypot(x-68800,z+20500),fox=Math.hypot(x-79700,z+18650);
  const h=5+smooth(d/310)*(13+6*Math.sin(x/481)+5*Math.cos(z/339)+3*Math.sin((x+z)/222));
  const pad=harbor<250?2.25:capital<3500?14:sun<700?13:fox<1250?56:h;
  const f=smooth(Math.min(harbor/250,(capital-2650)/850,(sun-370)/330,(fox-540)/710));
  return Math.min(pad+(h-pad)*f,1.8+d*.12+smooth(d/255)*42);
 }
 for(const key of ['heightAt','visualHeightAt','sourceHeight']){
  const old=land[key];
  land[key]=(x,z)=>{
   if(x< -22000&&x> -26500&&z>14600&&z<17000){
    for(const o of pads){
     const d=edge(o,x,z);
     if(d<24)return o.y+(old(x,z)-o.y)*smooth((d-4)/20);
    }
   }
   const margin=Math.max(x-20100,-z-40100);
   if(x<10800&&z< -40100){
    const f=smooth((-z-40100)/850)*smooth((10800-x)/800);
    return old(x,z)*(1-f)+height(x,z,320)*f;
   }
   if(margin<=0||x<10000)return old(x,z);
   const h=height(x,z,distance(data,x,z));
   const f=smooth(margin/850)*smooth((x-10000)/800);
   return f===1?h:old(x,z)*(1-f)+h*f;
  };
 }
 land.waterAt=(x,z)=>x>=10800&&(x>=20950||z<=-40950)&&distance(data,x,z)<0?.05:water(x,z);
}
