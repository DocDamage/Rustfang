import {paths} from './alignments.js';
const labels=['I-95','I-91','CT 15','CT 34','US 1','CT 10'];
export function route(path,id){
 const segments=[];
 let len=0;
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[X,Z]=path[i],n=Math.hypot(X-x,Z-z);
  if(!n)continue;
  segments.push({x,z,dx:(X-x)/n,dz:(Z-z)/n,start:len,end:len+n});
  len+=n;
 }
 return {id,name:labels[id],segments,len,path,width:[36,34,30,22,24,22][id]};
}
export const routes=paths.map(route);
export function sample(r,d,lane=0){
 let i=0,j=r.segments.length-1;
 while(i<j){
  const k=(i+j)>>1;
  if(r.segments[k].end<d)i=k+1;else j=k;
 }
 const {x,z,dx,dz,start}=r.segments[i];
 return {x:x+(d-start)*dx-lane*dz,z:z+(d-start)*dz+lane*dx,dx,dz,yaw:Math.atan2(dx,dz)};
}
export function nearest(r,x,z){
 let d=0,min=Infinity;
 for(const s of r.segments){
  if(Math.abs(s.x-x)>min+s.end-s.start||Math.abs(s.z-z)>min+s.end-s.start)continue;
  const t=Math.max(0,Math.min(s.end-s.start,(x-s.x)*s.dx+(z-s.z)*s.dz));
  const gap=Math.hypot(x-s.x-t*s.dx,z-s.z-t*s.dz);
  if(gap<min){min=gap;d=s.start+t;}
 }
 return {d,min};
}
export const bridge=nearest(routes[0],832,1078).d,tunnel=nearest(routes[2],-4550,-4140).d;
