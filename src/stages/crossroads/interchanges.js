import {installWashington,splitLeaves} from './washington.js';
import {acrossBoundary,meetDecks,continuation,bearings} from './continuations.js';
import {roadside} from './roadside.js';
import {stitch,junctionGrades,tieIns} from './junction-grades.js';
// CTDOT route events are indexed by the original segment, including repeated route IDs.
import {abutments,carriageways} from './abutments.js';
import {routes,sample,route} from './routes.js';
import {roads,ramps} from './connections.js';
import {section,index} from '../elm-city/interstate.js';
import {addBlock} from '../../physics/colliders.js';
import {reserved} from './clearance.js';
const foot=.3048;
const sum=a=>a.reduce((u,v)=>u+v,0);
function crossSection([first,feet,shoulder,left=shoulder/2,flow=1]){
 const lanes=feet.map(w=>w*foot);
 return {first,lanes,flow,left:left*foot,right:(shoulder-left)*foot,offset:(shoulder/2-left)*foot,
   width:sum(lanes)+shoulder*foot};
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
     slab.laneGap=gap;
     const room=slab.width-sum(lanes)/2;
     slab.offset=Math.sign(heading)*Math.max(-room,Math.min(room,profiles[cursor].offset));
     slab.flow=Math.sign(heading)*profiles[cursor].flow;
     slab.laneWidths=heading>0?lanes:lanes.slice().reverse();
    }
   }
  }
  r.profiles=item.sections=profiles;item.width=Math.max(...profiles.map(q=>q.width));
  item.divided=i<3||/^(91|95|15|691)-/.test(item.name)&&item.type!=='2WR';
 }
 for(const [name,width,path] of data.streets){
  const road={name,width,path,localApproach:true};
  p.roads.push(road);lines.push({...route(path,9),name});
 }
 return lines;
}
function connect(line,d,sign,land,endpoint,grade,profile){
 const [x,z,y]=endpoint,space=sign<0?d:line.len-d;
 const pos=[];
 let length=Math.min(space,12);
 for(;length<Math.min(180,space);length+=4){
  const q=sample(line,d+sign*length);
  const h=land.heightAt(q.x,q.z);
  if(Math.abs(y-h)<length*.085)break;
 }
 length=Math.min(space,length);
 if(length<.5)return pos;
 const end=sample(line,d+sign*length),h=land.heightAt(end.x,end.z);
 if(Math.abs(y-h)>.18*length){
  // The terrain raster can represent the road underneath. Follow the surface
  // samples on the carried route instead of diving into the lower roadway.
  if(!profile)return pos;
  let previous=0;
  for(const [station,height] of profile){
   const stop=Math.min(space,station),steps=Math.ceil((stop-previous)/5);
   const last=pos.at(-1)?.[2]??y;
   for(let i=1;i<=steps;i++){
    const q=sample(line,d+sign*(previous+(stop-previous)*i/steps));
    pos.push([q.x,q.z,last+(height-last)*i/steps]);
   }
   previous=stop;
  }
  return pos;
 }
 const n=Math.ceil(length/5);
 for(let i=1;i<=n;i++){
  const t=i/n,q=sample(line,d+sign*t*length);
  // Anchor both heights. Limit the measured tangent correction so short
  // approaches cannot overshoot steep or noisy raster cells.
  const change=grade==null?0:Math.max(-.045,Math.min(.045,grade-(h-y)/length));
  pos.push([q.x,q.z,y+(h-y)*t+change*Math.min(32,length)*t*(1-t)**2]);
 }
 return pos;
}
export function lay(p,s){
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
 if(s.routeIndex==null)return;
 for(const [m,side] of s.way.piers){
  const t=(m-s.meters)/s.len;
  if(t<0||t>=1)continue;
  const [x,y,z]=s.at(t,side*s.width*.56);
  const ground=p.colliders.land.heightAt(x,z);
  if(y-ground<3.6)continue;
  s.supports.push({x,z,hx:.6,hz:.85,yaw:s.yaw,y0:ground-.5,y1:y-1.12});
 }
}
// Distances from the abutment and CT surface elevations, in metres.
const leads={
 '00785':[[1.18,20.8]],'00947':[[4,7.7],[11.74,7.5]],
 '03408':[[10,15.8],[30,15.9],[60,16.2],[100,16.3],[140,16.2],[160,16.2]],
 '03409':[[4,15.6],[16,15.7],[30,15.9],[60,16.6],[100,16],[146,15.9]],
 '00788':[[10,19.5],[30,19.8],[60,20.4],[100,21.9],[140,25.2]],
 '00142':[[4,26.7],[10,26.5],[15.3,26.2]],
 '00786':[[4,39.8],[8,39.9]],
 '00787':[[10,22.5],[30,22.4],[60,22.3],[100,22.1],[140,21.8]]
};
export function installInterchanges(p,data,extra){
 const lines=networks(p,data),base=p.interstate,land=p.colliders.land,sections=[];
 const log=p.crossings={seams:[],extensions:[],added:[],existing:[],audit:data.audit,lines};
 const spans=structuredClone(data.spans);stitch(spans);tieIns(land,spans);
 log.transitions={sampled:0,terrain:0,missing:0,continuous:0,extended:0};
 for(const [indexOfSpan,[id,k,from,to,width,feet,points]] of spans.entries()){
  const grades=data.grades[indexOfSpan];
  const line=lines[k],mid=points[points.length>>1];
  const [x,z,y]=mid,q=sample(line,(from+to)/2);
  const prior=base.query(x,z)?.find(s=>Math.abs(q.dx*s.u+q.dz*s.v)>.82&&Math.abs(s.h-y)<4&&
   Math.hypot(s.x-x,s.z-z)<s.len*.5+s.width+3);
  const overlaps=points.some(([u,v])=>base.query(u,v)?.some(s=>Math.hypot(s.x-u,s.z-v)<s.width+s.len*.5+1&&
    Math.abs(q.dx*s.u+q.dz*s.v)>.75));
  if(prior||overlaps){
   log.existing.push([id,k,from,to]);continue;
  }
  const ext=extra.extensions[k]&&((from===0&&extra.extensions[k].first)||(!extra.extensions[k].first&&
    line.len-to<4))?extra.extensions[k]:null;
  const run=ext?continuation(points,ext,k):null;
  const before=ext?.first?run:connect(line,from,-1,land,points[0],grades[0],leads[id]).reverse();
  const after=ext&&!ext.first?run:connect(line,to,1,land,points.at(-1),grades[1],leads[id]);
  for(const [i,lead] of [before,after].entries()){
   const state=lead===run?'extended':lead.length?(grades[i]==null?'terrain':'sampled'):
    acrossBoundary(k,i===0)?'continuous':'missing';
   log.transitions[state]++;
   if(state==='missing')(log.unjoined??=[]).push([id,k,i]);
  }
  const extraDeck=ext?.run.filter(([d])=>d<=ext.slab).length??0;
  const start=before.length-(ext?.first?extraDeck:0),end=before.length+points.length-1+(ext&&!ext.first?extraDeck:0);
  const station=(from+to)/2;
  const seg=line.segments.findIndex(s=>s.end>=station);
  const profile=line.profiles?.findLast(r=>r.first<=seg);
  const path=[...before,...points,...after],parts=[];
  let inserted=0;
  if(id==='00327'){
   const count=path.length;splitLeaves(path,start);inserted=path.length-count;
  }
  const way={piers:[],structure:data.structures[id],id:'ct-'+id,lanes:feet?.length??Math.max(1,
    Math.floor(width/3.7)),main:k<3,p:path};
  let length=0;
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j];
   if(Math.hypot(b[0]-a[0],b[1]-a[1])<.02)continue;
   if(j===start+1){
    way.deckStart=length;
    way.piers=bearings(id,to-from+(ext?.slab??0),length,data.piers[indexOfSpan]);
   }
   const s=section(way,a,b,length,j);
   s.width=s.half=width/2;s.laneWidths=feet?.map(f=>f*foot);
   if(profile&&s.laneWidths){
    const room=Math.max(0,s.width-sum(s.laneWidths)/2);
    s.offset=Math.max(-room,Math.min(room,profile.offset));s.flow=profile.flow;
   }
   s.approach=j<=start||j>end+inserted;
   s.routeIndex=k;s.lowClearance=true;
   length+=s.len;parts.push(s);
  }
  for(const [i,s] of parts.entries()){
   s.prev=parts[i-1];s.next=parts[i+1];lay(p,s);
  }
  if(ext)log.extensions.push({id,k,parts,first:ext.first,join:before.length+(ext.first?
    0:points.length-1)+(id==='00327'?1:0)});
  sections.push(...parts);base.ways.push(way);log.added.push([id,k,from,to,parts]);
 }
 meetDecks(log);installWashington(p);
 // Mainline over the lower branch of interchange 36. The centre vertex
 // is shared with the end of the measured 3.796 m ramp connector.
 const main={id:'ct-00136-through',lanes:3,main:true,p:extra.main,piers:[]};
 const through=log.through=[];
 let at=0;
 for(let j=1;j<main.p.length;j++){
  const s=section(main,main.p[j-1],main.p[j],at,j);
  s.width=s.half=8.53;s.laneWidths=[3.6576,3.6576,3.6576];s.flow=-1;
  s.routeIndex=162;s.lowClearance=true;s.approach=Math.abs(s.meters-70)>17;
  lay(p,s);s.rails=[];through.push(s);at+=s.len;
 }
 for(const [i,s] of through.entries()){s.prev=through[i-1];s.next=through[i+1];}
 sections.push(...through);base.ways.push(main);
 const query=index(sections),old=base.query;
 abutments(land,sections,query,carriageways(p));junctionGrades(land);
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
 roadside(p,data,lines);
}
