import {unit,red,blue,gold,tau} from './grift-kit.js';
import {approach,orlando,orlandoReady} from './grift-orlando.js';

export const parkEdge=1600,townEdge=2080;
const roads=[155,465,1025,1585];
export const townStarts=[['Grift • Downtown',8903,-7482],['Grift • International Drive',-98,3181],
  ['Grift • Church Street',8668,-7274],['Grift • Sand Lake Road',-1532,2738]];
export function linkedTown(p){
  p.parkBounds={minX:-parkEdge,maxX:parkEdge,minZ:-parkEdge,maxZ:parkEdge};
  for(const v of roads)for(const k of [-1,1]){
    const end=orlandoReady()?(v===155?1640:1585):townEdge;
    for(const path of [[[-end,v*k],[end,v*k]],[[v*k,-end],[v*k,end]]])
      p.roads.push({width:v<1600?24:18,path});
  }
  for(let side=0;side<4;side++){
    const yaw=side*tau/4,c=Math.cos(yaw),s=Math.sin(yaw);
    const at=(u,v)=>[Math.round(c*u+s*v),Math.round(c*v-s*u)];
    for(const k of [-1,1]){
      const b=unit(p,...at(155*k,1618),'toll gateway',yaw);
      for(const j of [-1,1]){
        b.box(18*j,0,5,8,0,16,blue);
        b.paint(18*j,0,6,9,14,2,gold);
        b.ball(18*j,19,0,3,red);
      }
      b.banner('GRIFTWORLD',14,0,34,6,blue);
      for(let i=-14;i<=14;i++)b.ball(i*1.1,10.6,0,.38,gold);
    }
  }
  if(orlandoReady()){
    for(const axis of [0,1])for(const sign of [-1,1])for(const u of [-155,155]){
      const at=v=>axis?[u,sign*v]:[sign*v,u];
      const end=approach(...at(1640),axis);
      p.roads.push({entrance:true,width:18,path:[at(1640),end]});
    }
    orlando(p);
  }
}
