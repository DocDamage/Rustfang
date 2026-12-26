import { mapUnhRooms } from "./unh-rooms.js";
import { mapUnhRec } from "./unh-rec.js";
// Maxcy and the triangular Peterson Library share one CT footprint. Identify the main
// spine, projecting gables and service wings by their measured end walls in w5.
import { addBlock,addPrism } from '../../physics/colliders.js';
import { makeRoof } from '../../physics/roof-profile.js';

export function mapUnhCore(plan){
  mapUnhRooms(plan);
  mapUnhRec(plan);
  const set=plan.colliders,s=plan.structures.find(b=>b.id===1208959);
  if(!s)return;
  const r=s.polygons[0][0],group=s.group,land=(x,z)=>set.land.heightAt(x,z);
  const roofs=[],lights=[],eave=43.84;
  const seal=[-3872.34,1918.14];
  s.unhCore={land,eave,roofs,lights,seal};
  s.arch.name='Maxcy Hall and Marvin K. Peterson Library';
  // The parking entrance to the library is one storey below the quad.
  for(const wall of s.shapes){
    delete wall.roofProfile;
    wall.minY=28.54;
    wall.maxY=eave;
  }
  function gable(i,depth,rise,front=r[i],end=r[i+1]){
    const [x,z]=front,[endX,endZ]=end,base=eave;
    const angle=Math.atan2(endZ-z,endX-x),c=Math.cos(angle),t=Math.sin(angle);
    const a=[x-t*depth,z+c*depth],b=[endX-t*depth,endZ+c*depth];
    const ring=[front,end,b,a,front],ridge=base+rise;
    const shape=addPrism(set,[ring],eave-.09,ridge,group);
    shape.roofProfile=makeRoof([ring],base,ridge,angle-Math.PI/2);
    roofs.push({i,depth,base,ridge,front,end});
  }
  gable(34,98.14,3.28,[-3902.67,1976.07],[-3914.28,1976.53]);
  gable(4,11.76,3.86);
  gable(14,11.79,3.85);
  for(const i of [43,47,59])gable(i,27.32,2.83);
  gable(51,18.18,3.74);
  const [a,b]=[r[8],r[9]],yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  const step=(t,hx,hz,y1)=>{
    const x=(a[0]+b[0])/2-Math.sin(yaw)*t,z=(a[1]+b[1])/2-Math.cos(yaw)*t;
    addBlock(set,{x,z,hx,hz,yaw,y0:33.45,y1,group});
  };
  step(1.58,3.315,1.58,35.1);
  step(4.06,2.27,.88,34.67);
  for(const side of [-1,1]){
    for(const [x,d,h] of [[-3884.2,6.4,7.78],[-3887.3,22.4,6.8],[-3887.9,38.1,8.42],[-3865,23.8,7.2]]){
      const z=1917.52+d*side,y=land(x,z);
      plan.trees.push({x,y,z,h,w:h*.29,kind:'broadleaf'});
      addBlock(set,{x,z,hx:.18,hz:.18,y0:y,y1:y+3.9,group});
    }
    for(const [x,z] of [[-3894,14],[-3878,21],[-3862,29]]){
      const v=1917.66+side*z,y=land(x,v);
      lights.push([x,v,y]);
      addBlock(set,{x,z:v,hx:.105,hz:.105,y0:y-.18,y1:y+4.56,group});
    }
  }
}
