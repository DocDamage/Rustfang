import {DX,DZ} from './ny-grid.js';
import {footprint} from '../nyc/atlas.js';

// Street centre in the NYC grid, facing, frontage shift, setback, half extents.
// The venue boundary, sidewalk start and parcel cuts share this frame.
export const nyClubs=[
 ['Yonkers • City Lights','CITY LIGHTS','lights',10188.3,-18313.8,-.850,0,11,12,14,0x00dcca,0xff43b1],
 ['Bronx • Diamond Club Cabaret','DIAMOND','diamond',8443.8,-6198.8,2.249,-2,9,13,14,0x994bff,0x65f6ff],
 ['Woodside • Starlets','STARLETS','star',6817.1,-729.4,-.553,13,9.5,14,15,0xf52880,0xffca58],
 ['Long Island City • Show Palace','SHOW PALACE','palace',3356.7,785.7,.907,0,11.5,15,16,0xff233d,0xffbb51],
 ['Manhattan • Sapphire Times Square','SAPPHIRE','blue',160,-530.8,-2.020,-13,16,11.5,14,0x2a71ff,0x56efff],
 ['Manhattan • Rick’s Cabaret','Rick’s','rick',-118.5,1065.6,2.636,-10,9.5,13,15.5,0xff3539,0xffc875]
].map(([name,title,style,X,Z,yaw,u,curb,W,D,red,gold])=>{
 const c=Math.cos(yaw),s=Math.sin(yaw),U=X+u*c-(curb+D)*s,V=Z-u*s-(curb+D)*c;
 return {name,title,style,U,V,x:U+DX,z:V+DZ,yaw,c,s,W,D,red,gold,ny:true};
});

// Segment against local bounds, plus even-odd containment for large hosts.
function intersects(o,path){
 const w=o.W+.3,d=o.D+.3;
 let inside=false,a,b;
 for(const [x,z] of path){
  const u=(x-o.U)*o.c-(z-o.V)*o.s,v=(x-o.U)*o.s+(z-o.V)*o.c;
  if(Math.abs(u)<w&&Math.abs(v)<d)return true;
  if(a!==undefined){
   if((b>0)!==(v>0)&&a-b*(u-a)/(v-b)>0)inside=!inside;
   for(const k of [-1,1]){
    if((a>k*w)!==(u>k*w)&&Math.abs(b+(k*w-a)*(v-b)/(u-a))<d)return true;
    if((b>k*d)!==(v>k*d)&&Math.abs(a+(k*d-b)*(u-a)/(v-b))<w)return true;
   }
  }
  a=u;b=v;
 }
 return inside;
}
export function venueParcels(data,land){
 const tiles=new Map(data.index.tiles),omit=new Set(),podium=new Map();
 for(const o of nyClubs){
  if(o.style==='lights')continue; // Westchester has its own parcel index.
  const seen=new Set();
  for(let i=Math.floor((o.U-32)/100);i<=Math.floor((o.U+32)/100);i++)
   for(let j=Math.floor((o.V-32)/100);j<=Math.floor((o.V+32)/100);j++)
    for(const id of tiles.get(i*1000+j)??[]){
     if(seen.has(id))continue;
     seen.add(id);
     const path=id<data.refs.length?footprint(data,id).ring:[data.furniture[id-data.refs.length]];
     if(!intersects(o,path))continue;
     if(o.style==='blue'&&id===621523)podium.set(id,land.heightAt(o.U+o.D*o.s,o.V+o.D*o.c)+16.5);
     else omit.add(id);
    }
 }
 for(const [k,ids] of tiles)if(ids.some(i=>omit.has(i)))tiles.set(k,ids.filter(i=>!omit.has(i)));
 return {...data,index:{...data.index,tiles},podium};
}
