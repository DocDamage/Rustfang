import {nearestOpen} from '../world/plan.js';
import {rememberPrevious} from '../../core/fighter.js';

export function moveTo(f,{x,y,z,yaw}){
  Object.assign(f.body,{x,y,z,vy:0,vx:0,vz:0,grounded:true,afloat:false});
  if(yaw!==undefined)f.yaw=yaw;
  rememberPrevious(f);
}
export function gates(plan,cells){
  for(const c of cells.values())for(const o of c.entries??[]){
    if(o.gate!==undefined)continue;
    const [, , , ,u,v]=o.station;
    const open=nearestOpen(plan,u,v,2.4,55);
    o.gate=null;
    if(!open)continue;
    const [x,z]=open;
    o.gate={x,z,y:plan.colliders.land.heightAt(x,z)};
    c.revision++;
  }
}
export function subway(f,cells){
  const {x,y,z}=f.body;
  let best=Infinity,target,ref;
  for(const c of cells.values())for(const o of c.entries??[]){
    if(!o.gate||o.ruin?.down)continue;
    const s=o.shapes[0],stop={x:s.cx,z:s.cz,y:(o.y0+o.y1)*.5,yaw:Math.atan2(s.sin,s.cos)};
    for(const [a,b] of [[stop,o.gate],[o.gate,stop]]){
      if(Math.abs(y-a.y)>3||Math.hypot(x-a.x,z-a.z)>(a===stop?13:6))continue;
      const d=Math.hypot(x-a.x,z-a.z,y-a.y)-(f.lastMetro===o.ref?3:0);
      if(d<best){best=d;target=b;ref=o.ref;}
    }
  }
  if(!target)return false;
  f.lastMetro=ref;moveTo(f,target);return true;
}
