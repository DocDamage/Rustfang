// Lazy metre-grid navigation for continuous world stages. No city-size allocation or clamped coordinates.
import { covers, queryArea } from '../physics/colliders.js';
import { floorOf, waterAt } from '../physics/land.js';

const CELL=4, PAD=1.35, BUDGET=8500;
const key=(x,z)=>x+','+z;
const center=i=>(i+.5)*CELL;
const cell=v=>Math.floor(v/CELL);
const near=[];
const moves=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];

export const wideStreets=set=>({wide:true,set,cache:new Map()});
export function wideOpen(streets,x,z) {
  const {set}=streets,b=set.bounds;
  if(x<b.minX+3||x>b.maxX-3||z<b.minZ+3||z>b.maxZ-3)return false;
  const y=floorOf(set.land,x,z),water=waterAt(set.land,x,z);
  const n=queryArea(set,x-PAD,z-PAD,x+PAD,z+PAD,near);
  // A real elevated crossing can be drivable above a river; other water is robot territory.
  let floor=y;
  for(let i=0;i<n;i++){
    const s=near[i];
    if(s.crossing&&covers(s,x,z,.1))floor=Math.max(floor,s.maxY);
  }
  if(floor<water-.4)return false;
  for(let i=0;i<n;i++){
    const s=near[i];
    if(!s.easy&&!s.crossing&&s.maxY>floor+1&&s.minY<floor+2.8&&covers(s,x,z,PAD))return false;
  }
  if(floor===y)for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){
    if(Math.abs(floorOf(set.land,x+dx,z+dz)-y)>2.5)return false;
  }
  return true;
}
function open(streets,x,z) {
  if(streets.revision!==streets.set.revision){streets.cache.clear();streets.revision=streets.set.revision;}
  const k=key(x,z);
  if(!streets.cache.has(k)){
    if(streets.cache.size>250000)streets.cache.clear();
    streets.cache.set(k,wideOpen(streets,center(x),center(z)));
  }
  return streets.cache.get(k);
}
export function wideStraight(streets,x,z,u,v) {
  const distance=Math.hypot(u-x,v-z),n=Math.max(1,Math.ceil(distance/2.5));
  for(let i=1;i<=n;i++)if(!wideOpen(streets,x+(u-x)*i/n,z+(v-z)*i/n))return false;
  return true;
}
function nearest(streets,x,z){
  const a=cell(x),b=cell(z);
  for(let r=0;r<=9;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
    if(Math.max(Math.abs(dx),Math.abs(dz))===r&&open(streets,a+dx,b+dz))return [a+dx,b+dz];
  }
  return null;
}
function push(heap,item){
  let i=heap.length;heap.push(item);
  while(i){const p=(i-1)>>1;if(heap[p].f<=item.f)break;heap[i]=heap[p];i=p;}heap[i]=item;
}
function pop(heap){
  const first=heap[0],last=heap.pop();
  if(heap.length){let i=0;while(i*2+1<heap.length){
    let j=i*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;
    if(heap[j].f>=last.f)break;heap[i]=heap[j];i=j;
  }heap[i]=last;}return first;
}
export function widePath(streets,x,z,u,v){
  const a=nearest(streets,x,z),b=nearest(streets,u,v);
  if(!a||!b)return [];
  const h=(i,j)=>Math.hypot(i-b[0],j-b[1]);
  const nodes=new Map(),heap=[],root={x:a[0],z:a[1],g:0,f:h(...a),parent:null};
  nodes.set(key(...a),root);push(heap,root);
  let best=root,used=0;
  while(heap.length&&used++<BUDGET){
    const q=pop(heap);
    if(nodes.get(key(q.x,q.z))!==q)continue;
    if(h(q.x,q.z)<h(best.x,best.z))best=q;
    if(q.x===b[0]&&q.z===b[1]){best=q;break;}
    for(const [dx,dz] of moves){
      const nx=q.x+dx,nz=q.z+dz,k=key(nx,nz),g=q.g+(dx&&dz?1.414:1);
      if(nodes.get(k)?.g<=g||!open(streets,nx,nz))continue;
      if(dx&&dz&&(!open(streets,q.x+dx,q.z)||!open(streets,q.x,q.z+dz)))continue;
      const next={x:nx,z:nz,g,f:g+h(nx,nz)*1.15,parent:q};nodes.set(k,next);push(heap,next);
    }
  }
  const path=[];
  for(let n=best;n;n=n.parent)path.push([center(n.x),center(n.z)]);
  return path.reverse();
}
export function followWide(route,streets,b,x,z,now){
  const distance=Math.hypot(x-b.x,z-b.z);
  route.direct=distance<320&&wideStraight(streets,b.x,b.z,x,z);
  if(route.direct){Object.assign(route,{x,z,found:true});return route;}
  if(!route.path||now-route.at>2.2||Math.hypot(x-route.tx,z-route.tz)>32){
    // A bounded search can make progress toward distant targets, then replan as the car advances.
    route.path=widePath(streets,b.x,b.z,x,z);
    Object.assign(route,{at:now,tx:x,tz:z});
  }
  let i=0,best=Infinity;
  for(let j=0;j<route.path.length;j++){
    const d=Math.hypot(route.path[j][0]-b.x,route.path[j][1]-b.z);
    if(d<best){best=d;i=j;}
  }
  route.found=route.path.length>1;
  let target=route.path[Math.min(i+1,route.path.length-1)]??[x,z];
  for(let j=i+2;j<Math.min(i+14,route.path.length);j++){
    const p=route.path[j];
    if(!wideStraight(streets,b.x,b.z,...p))break;
    target=p;
  }
  [route.x,route.z]=target;
  return route;
}
