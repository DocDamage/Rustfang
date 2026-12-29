import {network} from '../src/stages/crossroads/network.js';
import {openGround} from '../src/stages/world/plan.js';
import {queryArea,covers} from '../src/physics/colliders.js';
import {roads,ramps} from '../src/stages/crossroads/connections.js';
import assert from 'node:assert/strict';
const p=network('Undercliff Road'),h=p.colliders.land.heightAt;
const under=roads.find(([name])=>name==='UNDERCLIFF RD');
let blocked=0;
for(const [name,type,path] of [under,...ramps]){
 let length=0,fail=[],max=0;
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[X,Z]=path[i],l=Math.hypot(X-x,Z-z);
  length+=l;
  for(let j=0;j<=Math.ceil(l);j++){
   const u=x+(X-x)*j/Math.ceil(l),v=z+(Z-z)*j/Math.ceil(l),y=h(u,v);
   max=Math.max(max,Math.abs(h(u+1,v)-y),Math.abs(h(u,v+1)-y));
   if(!openGround(p,u,v,1.45)){
    const shapes=[];const n=queryArea(p.colliders,u-2,v-2,u+2,v+2,shapes);
    const s=shapes.slice(0,n).find(s=>s.minY<y+4&&s.maxY>y+.5&&covers(s,u,v,1.45));
    fail.push([Math.round(u),Math.round(v),s?.hx,s?.hz]);
   }
  }
 }
 if(name===under[0])assert(Math.abs(length-950.539)<.001);
 if(fail.length||name===under[0]||name.startsWith('691'))console.log(name,length.toFixed(1),
   max.toFixed(2),fail.length,fail[0]);
 if(fail.length)blocked++;
}
console.log('Blocked',blocked);
assert.equal(blocked,0);
// Compare both ends against independent polylines, including connecting ramp branches.
const links=p.roads.filter(r=>r.type);
assert.equal(links.length,346);
for(const road of links)for(const [x,z] of [road.path[0],road.path.at(-1)]){
 let distance=Infinity;
 for(const other of p.roads){
  if(other===road)continue;
  for(let i=1;i<other.path.length;i++){
   const [a,b]=other.path[i-1],[c,d]=other.path[i],dx=c-a,dz=d-b;
   if(Math.max(a,c)<x-7||Math.min(a,c)>x+7||Math.max(b,d)<z-7||Math.min(b,d)>z+7)continue;
   const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
   distance=Math.min(distance,Math.hypot(x-a-t*dx,z-b-t*dz));
  }
  if(distance<6)break;
 }
 assert(distance<=6,road.name+' disconnected at '+[x,z]);
}
console.log('All',links.length*2,'ramp ends meet another road within 6 m');
