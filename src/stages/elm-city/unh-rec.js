// Arcadio Rodriguez Jr. Field, the pitch inside Kathy Zolad Stadium.
// End points of the centre line and measured playing width come from the mapped corners.
import { addBlock } from '../../physics/colliders.js';

export function mapUnhRec(plan){
  const set=plan.colliders,land=(x,z)=>set.land.heightAt(x,z);
  const gym=plan.structures.find(s=>s.id===1208776),press=plan.structures.find(s=>s.id===1200927);
  if(!gym||!press)return;
  for(const s of [gym,press]){
    for(const shape of s.shapes){
      delete shape.roofProfile;
      shape.maxY=s.roof;
      shape.minY=Math.min(shape.minY,land(shape.cx,shape.cz)-1.241);
    }
  }
  gym.arch.name='David A. Beckerman Recreation Center';
  gym.unhRec={gym:true,land};
  press.arch.name='Kathy Zolad Stadium';
  const yaw=Math.atan2(46.94,89.265),c=Math.cos(yaw),s=Math.sin(yaw);
  const x=-4176.1075,z=2050.535;
  const point=(u,v)=>[x+u*c+v*s,z+v*c-u*s];
  const blocks=[];
  const field={land,point,x,z,yaw,blocks};
  press.unhRec=plan.zolad=field;
  function item(kind,u,v,w,d,h){
    const [x,z]=point(u,v),y=land(x,z);
    addBlock(set,{x,z,hx:w/2,hz:d/2,y0:y-.21,y1:y+h,yaw,group:press.group});
    blocks.push({kind,u,v,x,y,z,w,d,h,yaw});
  }
  for(const sign of [-1,1]){
    item('net',51.37*sign,0,2.055,7.42,2.49);
    item('stand',-26.48+sign*7.4,-37.06,14.4,4.65,3.42);
    item('dugout',sign*9.6,-31.59,11.04,1.895,2.177);
    for(const v of [-33.98,32.65])item('lamps',sign*39,v,.311,.311,17.84);
    item('screen',sign*56.56,0,.12,49,2.52);
    item('back',sign*29.14,32.76,54.92,.12,2.52);
  }
}
