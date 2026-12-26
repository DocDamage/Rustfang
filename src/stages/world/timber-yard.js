// Shipyard infrastructure, stacks, mill-yard log beds and the actual steel span support volumes.
import { addBlock, addPrism } from '../../physics/colliders.js';
import { makeRoof } from '../../physics/roof-profile.js';

export function timberRoofs(plan){
  for(const part of plan.parts){
    const {piece:p,style}=part,b=part.blocks[0];
    if(p.k!=='block'||!b||!['mill','timber'].includes(style)||p.h<6||p.h>29||Math.min(p.w,p.l)<9)continue;
    const across=p.w<=p.l;
    const rise=Math.min(6,(across?p.w:p.l)*(style==='timber'?.22:.12));
    // All Timberfall buildings currently run north-south or east-west.
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>[b.x+u*b.hx,b.z+v*b.hz]);
    const roof=addPrism(plan.colliders,[ring],b.y1,b.y1+rise,part.group);
    roof.roofProfile=makeRoof([ring],b.y1,b.y1+rise,across?Math.PI/2:0);
    part.gable={across,rise};
  }
}
export function steelCrossing(plan,x,z){
  const group=800000+plan.timberWorks.length;
  const span={kind:'span',x,z,y:3,group};
  plan.timberWorks.push(span);
  for(const side of [-1,1]){
    const sx=x+side*10;
    addBlock(plan.colliders,{x:sx,z,hx:.56,hz:48,y0:2.1,y1:4.15,group});
    for(let i=-4;i<=4;i++){
      const offset=i*10,height=18-7*(i/4)**2;
      addBlock(plan.colliders,{x:sx,z:z+offset,hx:.42,hz:.41,y0:3,y1:height+.36,group});
      if(i%2===0&&side>0)addBlock(plan.colliders,{x,z:z+offset,hx:10,hz:.36,y0:height-.36,y1:height+.36,group});
    }
  }
}
export function ironWorks(plan){
  const land=plan.colliders.land;
  function work(kind,x,z,w,l,h){
    const y=land.heightAt(x,z),group=800000+plan.timberWorks.length;
    plan.timberWorks.push({kind,x,z,y,w,l,h,group});
    if(kind==='water'){
      for(const a of [-1,1])for(const b of [-1,1])
        addBlock(plan.colliders,{x:x+a*3.2,z:z+b*3.2,hx:.35,hz:.35,y0:y,y1:y+15,group});
      addBlock(plan.colliders,{x,z,hx:w/2,hz:l/2,y0:y+14.7,y1:y+h,group});
    }else addBlock(plan.colliders,{x,z,hx:w/2,hz:l/2,y0:y,y1:y+h,group});
  }
  const x=74,z=47,group=800000+plan.timberWorks.length;
  plan.timberWorks.push({kind:'loader',x,z,y:3,group});
  for(const a of [-1,1])for(const b of [-1,1])
    addBlock(plan.colliders,{x:x+a*11,z:z+b*4,hx:.65,hz:.65,y0:3,y1:16,group});
  for(const dz of [-3.2,3.2])addBlock(plan.colliders,{x,z:z+dz,hx:14,hz:.38,y0:15.8,y1:18.16,group});
  addBlock(plan.colliders,{x:x-3,z,hx:2,hz:3.5,y0:16,y1:18.69,group});
  for(const x of [-113,-122,-131])work('silo',x,-63,7.5,7.5,24+(x+113)/3);
  for(const x of [116,129])work('kiln',x,72,6,6,x===116?43:36);
  work('water',-120,60,10,10,24);
  work('water',-755,-357,10,10,24);
  work('water',-555,666,10,10,24);
  for(const [x,z] of [[-116,27],[-113,94],[74,-41],[76,47],[121,-90],
    [-115,-102],[65,482],[-62,478],[-477,675],[562,660],[792,662],[887,-192]])work('logs',x,z,8,16,3.15);
}
