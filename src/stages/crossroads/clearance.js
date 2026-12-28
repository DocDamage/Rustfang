import {routes} from './routes.js';
import {links} from './links.js';
import {ramps,roads} from './connections.js';
const cells=new Map();
const key=(x,z)=>x*4096+z;
for(const [name,,path] of [...ramps,...roads,...links,...routes.map(r=>[r.name,r.width,r.path])]){
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[X,Z]=path[i],dx=X-x,dz=Z-z,l=dx*dx+dz*dz;
  if(!l)continue;
  const segment={x,z,dx,dz,l,name};
  for(let a=Math.floor((Math.min(x,X)-75)/128);a<=Math.floor((Math.max(x,X)+75)/128);a++)
   for(let b=Math.floor((Math.min(z,Z)-75)/128);b<=Math.floor((Math.max(z,Z)+75)/128);b++){
    const k=key(a,b);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(segment);
   }
 }
}
export function reserved(x,z,r,ignore){
 const segments=cells.get(key(Math.floor(x/128),Math.floor(z/128)));
 if(!segments)return false;
 return segments.some(s=>{
  if(ignore===s.name)return false;
  const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)/s.l));
  return (u-t*s.dx)**2+(v-t*s.dz)**2<r*r;
 });
}
