// West Haven. Attach the two sites to the existing Connecticut volumes for streaming.
// The plaza radius and the parking aisle are read from 2023 orthophotos w5 and s0-0.
import { addBlock } from '../../physics/colliders.js';

export function mapAllingtown(plan){
  const {colliders}=plan;
  const land=(x,z)=>colliders.land.heightAt(x,z);
  for(const s of plan.structures){
    if(s.id!==1193767&&s.id!==1200309)continue;
    const sites=[];
    const site=(kind,x,z,yaw,w,d,h)=>{
      const y=land(x,z);
      sites.push({kind,x,z,y,yaw});
      addBlock(colliders,{x,z,yaw,hx:w*.5,hz:d*.5,y0:y-.29,y1:y+h,group:s.group});
    };
    const park=s.id===1193767;
    s.allingtown={sites,land,park};
    s.arch.name=park?'Park View at Allingtown Green':'West Haven Pharmacy';
    for(const a of s.shapes){
      delete a.roofProfile;
      a.maxY=s.roof;
    }
    if(!park){
      site('directory',-3391,3234.7,.449,2.25,.28,5.77);
      const r=s.polygons[0][0];
      for(const i of [0,2,5,9,13]){
        const [x,z]=r[i],[u,v]=r[i+1],yaw=-Math.atan2(v-z,u-x);
        const dx=Math.sin(yaw),dz=Math.cos(yaw);
        for(const k of [-1,1]){
          const t=Math.hypot(u-x,v-z);
          const d=i===0||i===2?1.17:1.6;
          const p=Math.min(.13,.46/t),l=k<0?p:1-p;
          site('pier',x+(u-x)*l-dx*d,z+(v-z)*l-dz*d,yaw,.243,.243,2.86);
        }
      }
      continue;
    }
    // City walking tour, Tour 1 Part I. The fixtures sit around the circular brick inset.
    site('clock',-3677.46,1474.16,.726,1.06,1.06,4.68);
    site('flag',-3673.4,1479.33,0,.33,.33,12.94);
    site('veterans',-3682.04,1462.8,.416,2.25,.73,1.91);
    site('fire',-3686.37,1466.12,1.172,1.49,.69,1.62);
    site('bench',-3685.75,1470.82,2.011,2.09,.62,.83);
    site('bench',-3678.31,1462.95,-.297,2.09,.62,.83);
    plan.allingtown=s.allingtown;
  }
}
