// Repair lidar height jumps along the legacy highways. Keep original XY and separate physical decks.
import {routes,route,sample} from './routes.js';
import {roads,ramps} from './connections.js';
export function gradeLegacy(p){
 const land=p.colliders.land,original=land.heightAt,grid=new Map();
 const key=(x,z)=>Math.floor(x/20)*65536+Math.floor(z/20);
 const lines=[...routes,...[...roads,...ramps].filter(([n])=>/^(91-|95-|15-)/.test(n)).map(([name,
   ,a])=>({...route(a,8),name}))];
 for(const r of lines){
  const points=[];
  for(let d=0;d<=r.len;d+=2){
   const q=sample(r,d);
   points.push(p.isLegacy(q.x,q.z)&&(r.id!==4||q.x<0)?{...q,h:original(q.x,q.z)}:null);
  }
  for(let i=1;i<points.length;i++){
   const q=points[i],prev=points[i-1];
   if(!q||!prev)continue;
   const slope=Math.abs(q.h-prev.h);
   if(slope<.55&&!(r.name==='91-S'&&Math.hypot(q.x-2641,q.z+1697)<20))continue;
   for(let j=i-22;j<=i+22;j++){
    const a=points[j];
    if(!a||a.used)continue;
    if(r.name!=='95-S-327'&&p.interstate?.query(a.x,a.z)?.some(s=>Math.hypot(s.x-a.x,
      s.z-a.z)<s.len*.5+s.width+12))continue;
    a.used=true;
    let sum=0,w=0;
    for(let k=-15;k<=15;k++){
     const b=points[j+k];
     if(b){sum+=b.h*(16-Math.abs(k));w+=16-Math.abs(k);}
    }
    a.grade=sum/w;
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
     const id=key(a.x,a.z)+65536*u+v;
     if(!grid.has(id))grid.set(id,[]);
     grid.get(id).push(a);
    }
   }
  }
 }
 for(const type of ['heightAt','visualHeightAt']){
  const base=land[type];
  land[type]=(x,z)=>{
   // Northbound 346 climbs from the approach to the ten-metre deck over the cross street.
   const list=grid.get(key(x,z));
   let h=base(x,z);
   const t=(x-1288+z-1919)*Math.SQRT1_2,cross=Math.abs(x-1288-z+1919)*Math.SQRT1_2;
   if(t>-58&&t<10&&cross<9){
    const blend=Math.min(1,(9-cross)/4,(10-t)/8,(58+t)/12);
    h+=Math.max(0,Math.min(10.05,10.05+(t+13)*.20)-h)*blend;
   }
   if(!list)return h;
   let sum=0,w=0,min=225;
   for(const q of list){
    const d=(q.x-x)**2+(q.z-z)**2;
    if(d>=225)continue;
    const weight=(225-d)**2/(36+d);
    sum+=weight*q.grade;w+=weight;min=Math.min(min,d);
   }
   if(!w)return h;
   // A separate deck must still leave room for vehicles below.
   let y=sum/w;
   for(const s of p.interstate?.query(x,z)??[]){
    const u=x-s.x,v=z-s.z;
    if(Math.abs(u*s.v-v*s.u)>s.width+1||Math.abs(u*s.u+v*s.v)>s.len*.5+1)continue;
    if(s.h>h+3)y=Math.min(y,s.h-3);
   }
   return h+(y-h)*Math.min(1,(15-Math.sqrt(min))/9);
  };
 }
}
