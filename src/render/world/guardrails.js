import {createMeshBuilder} from '../arena/mesh-builder.js';
import {tube} from './freeway.js';

export function guardMesh(runs,land,detail){
 const q=createMeshBuilder();
 for(const {x,z,u,v,len,start,type,first,last} of runs){
  const a=land.heightAt(x,z),b=land.heightAt(x+len*u,z+len*v);
  const at=(d,h,o=0)=>[x+u*d+v*o,a+(b-a)*d/len+h,z+v*d-u*o];
  const wood=type===1,cable=type===2,wall=type===3;
  const color=wood?0x835838:wall?0xada89a:0xb4b9bf;
  if(cable){
   for(const h of detail?[.43,.61,.79]:[.68])tube(q,at(0,h),at(len,h),detail?.022:.06,0x575862,3);
  }else if(wall||wood||!detail){
   tube(q,at(0,wall?.43:.65),at(len,wall?.43:.65),wall?.48:.185,color,4);
  }else{
   let prev=.48,k=0;
   for(const h of [.55,.64,.73,.8]){
    const o=k%2===0?.056:0;
    q.quad([at(0,prev,o),at(len,prev,o),at(len,h,.056-o),at(0,h,.056-o)],k++%2?0x858995:color);
    prev=h;
   }
  }
  if(!detail||wall)continue;
  const step=cable?3.81:1.905;
  for(let n=Math.ceil(start/step);n*step<start+len;n++){
   const d=n*step-start;
   tube(q,at(d,-.22),at(d,.81),wood?.115:.078,wood?0x594534:0x727985,4);
   if(n%5===0)tube(q,at(d,.81),at(d,.88),.079,0xffedb2,4);
  }
  if(first||last)for(const d of [first?0:null,last?len:null]){
   if(d!=null)tube(q,at(d,.42),at(d,.87),.134,0xf7aa29,4);
  }
 }
 return q.build();
}
