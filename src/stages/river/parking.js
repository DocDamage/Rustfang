import {site} from '../elm-city/region/kit.js';
import {openGround} from '../world/plan.js';
const palette=[0x3177a1,0x9e3830,0x3a4b52,0x486855,0xddae55,0xdfdcd4,0x522d58,0x7e98ab];
function roadClear(roads,x,z){
 for(const [,width,points] of roads){
  const pad=width*.5+3.2;
  for(let i=1;i<points.length;i++){
   const [u,v]=points[i-1],[U,V]=points[i];
   if(x<Math.min(u,U)-pad||x>Math.max(u,U)+pad||z<Math.min(v,V)-pad||z>Math.max(v,V)+pad)continue;
   const dx=U-u,dz=V-v;
   const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
   if(Math.hypot(x-u-t*dx,z-v-t*dz)<pad)return false;
  }
 }
 return true;
}
export function parkingRow(p,b,u,v,span){
 const land=p.colliders.land;
 // Only test nearby segments per stall. Retain long streets crossing a lot
 // even if the imported road endpoints lie outside it.
 const [cx,cz]=b.at(u,v);
 const roads=(p.river?.roads??[]).filter(([,w,line])=>{
  const r=span*.5+12+w*.5;
  for(let i=1;i<line.length;i++){
   const x=line[i][0],z=line[i][1],l=line[i-1];
   if(Math.min(x,l[0])<cx+r&&Math.max(x,l[0])>cx-r&&Math.min(z,l[1])<cz+r&&Math.max(z,l[1])>cz-r)return true;
  }
  return false;
 });
 for(let j=0;j+3.2<span;j+=3.2){
  const seed=Math.abs(Math.round(b.a.x+u+j*3.9));
  if(seed%5<2)continue;
  const d=seed%2?1:-1;
  const [x,z]=b.at(u-span*.5+j+1.6,v+7*d);
  if(!openGround(p,x,z,2.4)||!roadClear(roads,x,z)||Math.abs(land.heightAt(x,z)-b.y)>.14)continue;
  const car=site(p,x,z,b.a.angle+(d===1?Math.PI:0),b.y+.05);
  const style=seed%3,paint=palette[seed%palette.length],height=[1.55,1.88,1.36][style];
  car.a.parked={style,paint,height};
  car.box(0,0,2.03,4.66,.15,.93,paint);car.a.boxes.pop();
  car.box(0,-.29,1.83,2.65,1.08,height-1.08,0x233347);car.a.boxes.pop();
  for(const k of [-1,1]){
   car.paint(k*.68,2.34,.5,.09,.68,.21,0xfff4b9);
   car.paint(k*.67,-2.34,.56,.1,.7,.19,0xf13935);
   car.paint(k*1.07,.81,.29,.22,1.03,.16,paint);
  }
  car.paint(0,2.35,.77,.08,.44,.37,0x19232e);
  car.paint(0,-2.36,.53,.08,.47,.22,0xf5e8ba);
 }
}
