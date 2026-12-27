import {stitch,junctionGrades,tieIns} from './junction-grades.js';
// CTDOT route events are indexed by the original segment, including repeated route IDs.
import {abutments} from './abutments.js';
import {routes,sample,route} from './routes.js';
import {roads,ramps} from './connections.js';
import {section,index} from '../elm-city/interstate.js';
import {addBlock} from '../../physics/colliders.js';
import {reserved} from './clearance.js';
const foot=.3048;
const sum=a=>a.reduce((u,v)=>u+v,0);
function crossSection([first,feet,shoulder]){
 const lanes=feet.map(w=>w*foot);
 return {first,lanes,width:sum(lanes)+shoulder*foot};
}
function networks(p,data){
 const byPath=new Map(p.roads.map(r=>[r.path,r]));
 const lines=[...routes,...[...roads,...ramps].map(([name,,path])=>({...route(path,9),name}))];
 for(const [i,records] of data.widths.entries()){
  const r=lines[i],item=byPath.get(r.path);
  if(!item||!records.length)continue;
  const profiles=records.map(crossSection);
  // Paint the same measured lane widths on pre-existing elevated New Haven alignments
  // where the centreline, direction, lane count and available slab agree.
  let cursor=0;
  for(const [i,seg] of r.segments.entries()){
   while(cursor+1<profiles.length&&profiles[cursor+1].first<=i)cursor++;
   const {lanes}=profiles[cursor],length=seg.end-seg.start;
   const steps=Math.ceil(length/8);
   for(let j=0;j<steps;j++){
    const d=(j+.5)*length/steps;
    for(const slab of p.interstate.query(seg.x+d*seg.dx,seg.z+d*seg.dz)??[]){
     if(slab.way.lanes!==lanes.length||slab.width*2<sum(lanes)+.38)continue;
     const x=slab.x-seg.x,z=slab.z-seg.z;
     const along=x*seg.dx+z*seg.dz,gap=Math.abs(x*seg.dz-z*seg.dx);
     if(gap>3||along<-.5||along>length+.5||gap>=(slab.laneGap??Infinity))continue;
     const heading=slab.u*seg.dx+slab.v*seg.dz;
     if(Math.abs(heading)<.975)continue;
     slab.laneGap=gap;slab.laneWidths=heading>0?lanes:lanes.slice().reverse();
    }
   }
  }
  item.sections=profiles;item.width=Math.max(...profiles.map(q=>q.width));
  item.divided=i<3||/^(91|95|15|691)-/.test(item.name)&&item.type!=='2WR';
 }
 for(const [name,width,path] of data.streets){
  const road={name,width,path,localApproach:true};
  p.roads.push(road);lines.push({...route(path,9),name});
 }
 return lines;
}
function connect(line,d,sign,land,endpoint){
 const [x,z,y]=endpoint,space=sign<0?d:line.len-d;
 const pos=[];
 let length=Math.min(space,12);
 for(;length<Math.min(100,space);length+=4){
  const q=sample(line,d+sign*length);
  const h=land.heightAt(q.x,q.z);
  if(Math.abs(y-h)<length*.085)break;
 }
 length=Math.min(space,length);
 if(length<.5)return pos;
 const end=sample(line,d+sign*length),h=land.heightAt(end.x,end.z);
 if(Math.abs(y-h)>.18*length)return pos;
 const n=Math.ceil(length/5);
 for(let i=1;i<=n;i++){
  const t=i/n,q=sample(line,d+sign*t*length);
  pos.push([q.x,q.z,y+(h-y)*t]);
 }
 return pos;
}
function lay(p,s){
 const [,,a]=s.a,[,,b]=s.b,low=Math.min(a,b),high=Math.max(a,b);
 const deck=addBlock(p.colliders,{x:s.x,z:s.z,hx:s.width,hz:s.len/2+.08,
  yaw:s.yaw+(a>b?Math.PI:0),y0:low-.72,y1:high});
 deck.road=s.way.id;deck.crossing=true;deck.merge=true;
 deck.deckY=low;deck.rise=(high-low)/(s.len+.16);
 deck.slopeX=deck.rise*deck.sin;deck.slopeZ=deck.rise*deck.cos;
 s.collision=[deck];
 if(s.approach)return;
 for(const side of [-1,1]){
  const [x,,z]=s.at(.5,side*(s.width-.32));
  if(!reserved(x,z,2.2))s.rails.push(side);
 }
 if(s.j%5===2&&s.h-p.colliders.land.heightAt(s.x,s.z)>4.5){
  for(const side of [-1,1]){
   const [x,y,z]=s.at(.5,side*s.width*.62);
   if(reserved(x,z,4))continue;
   s.supports.push({x,z,hx:.6,hz:.85,yaw:s.yaw,y0:p.colliders.land.heightAt(x,z)-.5,y1:y-.85});
  }
 }
}
export function installInterchanges(p,data){
 const lines=networks(p,data),base=p.interstate,land=p.colliders.land,sections=[];
 const log=p.crossings={added:[],existing:[],audit:data.audit,lines};
 const spans=structuredClone(data.spans);stitch(spans);tieIns(land,spans);
 for(const [id,k,from,to,width,feet,points] of spans){
  const line=lines[k],mid=points[points.length>>1];
  const [x,z,y]=mid,q=sample(line,(from+to)/2);
  const prior=base.query(x,z)?.find(s=>Math.abs(q.dx*s.u+q.dz*s.v)>.82&&Math.abs(s.h-y)<4&&
   Math.hypot(s.x-x,s.z-z)<s.len*.5+s.width+3);
  const overlaps=points.some(([u,v])=>base.query(u,v)?.some(s=>Math.hypot(s.x-u,s.z-v)<s.width+s.len*.5+1&&Math.abs(q.dx*s.u+q.dz*s.v)>.75));
  if(prior||overlaps){
   log.existing.push([id,k,from,to]);continue;
  }
  const before=connect(line,from,-1,land,points[0]).reverse();
  const after=connect(line,to,1,land,points.at(-1));
  const path=[...before,...points,...after],parts=[];
  const way={id:'ct-'+id,lanes:feet?.length??Math.max(1,Math.floor(width/3.7)),main:k<3,p:path};
  let length=0;
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j];
   if(Math.hypot(b[0]-a[0],b[1]-a[1])<.02)continue;
   const s=section(way,a,b,length,j);
   s.width=s.half=width/2;s.laneWidths=feet?.map(f=>f*foot);
   s.approach=j<=before.length||j>=before.length+points.length;
   s.routeIndex=k;s.lowClearance=true;
   length+=s.len;parts.push(s);
  }
  for(const [i,s] of parts.entries()){
   s.prev=parts[i-1];s.next=parts[i+1];lay(p,s);
  }
  sections.push(...parts);base.ways.push(way);log.added.push([id,k,from,to,parts]);
 }
 const query=index(sections),old=base.query;
 abutments(land,sections,query);junctionGrades(land);
 // These upper paths stay outside the highway routing and deck selector.
 log.other=[];
 for(const [id,kind,width,path] of data.other){
  const way={id:'ct-'+id,lanes:1,kind,p:path},pieces=[];
  let metres=0;
  for(let i=1;i<path.length;i++){
   const s=section(way,path[i-1],path[i],metres,i);
   s.width=s.half=width/2;s.lowClearance=true;
   lay(p,s);s.rails=[-1,1];s.supports=[];
   pieces.push(s);metres+=s.len;
  }
  for(const [i,s] of pieces.entries()){s.prev=pieces[i-1];s.next=pieces[i+1];}
  log.other.push({id,kind,pieces});sections.push(...pieces);
 }
 base.sections.push(...sections);
 base.query=(x,z)=>{
  const a=old(x,z),b=query(x,z);
  return a&&b?a.concat(b):a??b;
 };
}
