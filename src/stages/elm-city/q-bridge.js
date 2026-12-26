// CT ECO 2023 maximum surface peaks in the game's EPSG:6433 frame. Three towers per bent.
import { addBlock } from '../../physics/colliders.js';

export function mapPearlHarbor(plan){
  const towers=[
    [771,1044,46.63],[796,1021,46.65],[821,996,46.74],
    [882,1154.5,46.68],[905,1133,46.72],[929,1109,46.84]
  ];
  const yaw=Math.atan2(109,112);
  const anchors=anchorRows(towers,plan.interstate.sections,yaw);
  plan.pearlHarbor={x:850,z:1077,yaw,towers,anchors};
  for(const [x,z,h] of towers){
    addBlock(plan.colliders,{x,z,hx:1.72,hz:2.4,y0:-6,y1:h,yaw});
  }
  for(const [x,z] of [towers[1],towers[4]]){
    addBlock(plan.colliders,{x,z,hx:39,hz:7.7,y0:-9,y1:1.21,yaw});
  }
}

// Locate the cable shoes on the physical edge, including the widening at the westbound fork.
// A constant deck height here would leave the outer stays suspended over the sloping side spans.
function anchorRows(towers,sections,yaw){
  const u=Math.sin(yaw),v=Math.cos(yaw);
  const spans=sections.filter(s=>s.x>650&&s.x<1040&&s.z>870&&s.z<1270&&s.h>16&&
    (s.way.main||s.way.id===633554939));
  return towers.map(([x,z],i)=>{
    const anchors=[];
    for(const sign of [-1,1]){
      for(let j=0;j<8;j++){
        const f=sign*(31.1+j*5.86);
        const X=x+u*f,Z=z+v*f;
        let best=null,dist=Infinity;
        for(const s of spans){
          const dir=s.u*u+s.v*v;
          for(const side of [-1,1]){
            const d=side*(s.width-.1);
            const [a,,b]=s.at(.5,d);
            const t=.5+((X-a)*u+(Z-b)*v)/(dir*s.len);
            const pt=s.at(Math.min(1,Math.max(0,t)),d,.33);
            const delta=Math.hypot(X-pt[0],Z-pt[2]);
            if(delta<dist){best=pt;dist=delta;}
          }
        }
        if(!best)throw Error('Stay outside bridge at tower '+i);
        anchors.push(best);
      }
    }
    return anchors;
  });
}
