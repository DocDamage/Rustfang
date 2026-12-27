// Ambient venue staff and guests. All resident venues share one set of instanced figures.
// These are stage extras; keep them out of the combat crowd and the street traffic pool.
import { Group } from 'three';
import { createMachineMaterial } from '../machine-material.js';
import { createFigures } from '../crowd/figure.js';
import { createPose } from '../crowd/pose.js';
import { lookFor } from '../crowd/people-models.js';

function ensemble(room,i){
  const {club:{W,D,style},layout,angle}=room;
  const actors=[];
  let id=113*i+9;
  function add(u,v,yaw,role='guest',base=.04){
    do{id++;}while(lookFor(id).bag||(role==='dance'&&lookFor(id).head==='hat'));
    const [x,z]=room.at(u,v);
    actors.push({id,x,y:room.y+base,z,yaw:angle+yaw,role});
  }
  const side=Math.PI/2;
  if(!room.shop){
    for(const [x,z,w] of layout.stages){
      for(const k of [-1,1])add(x+k*w*.23,z+.68,-k*.23,'dance',.3);
    }
    if(style==='runway'||style==='factory')add(0,layout.stageZ+5.8,0,'dance',.3);
    if(layout.island)add(5.9,5,-side,'server');
    else for(const z of [1,5])add(-W+2.03,z,side,'server');
    add(-4.43,D+1.1,.38,'host');
    add(4.37,D+1.17,-.3,'host');
    add(4.57,D+3.4,side);
    add(5.94,D+3.5,-side);
    if(!layout.island){
      add(-W+6.9,3,-side);
      add(-W+6.84,4.5,-side-.4);
    }
  }else if(style==='diner'){
    for(const z of [-5,1,6])add(-8,z,side,'server');
    for(const z of [-4,4])add(-2.38,z,-side);
  }else{
    add(0,-D+.65,0,'server');
    for(const k of [-1,1]){
      const x=style==='cards'||style==='pool'?W*.49-2.34:W*.56-2.65;
      add(k*x,.26,k*side);
      if(D>10)add(k*x,k*(D*.51),k*side);
    }
  }
  return {room,actors,key:'night:'+room.club.title};
}
export function nightCast(plan,skins){
  const root=new Group(),pose=createPose();
  const figures=createFigures(root,createMachineMaterial(skins.map),skins);
  const groups=plan.night.rooms.map(ensemble);
  for(const m of root.children)m.castShadow=false;
  function update(resident,now){
    figures.begin();
    let count=0;
    for(const {room,actors,key} of groups){
      if(!resident.has(key))continue;
      const ruin=plan.night.sites.get(room.id).host?.ruin;
      if(ruin&&(ruin.down||ruin.health<ruin.strength))continue;
      for(const {id,x,y,z,yaw,role} of actors){
        if(count===150)break;
        const dance=role==='dance',serve=role==='server';
        const t=now*(dance?3.85:1.5)+id,a=Math.sin(t),b=Math.cos(t);
        pose.out=dance?1.06+.81*b:.09;
        pose.armL=dance?1.17+a:serve?.84+.34*a:.18+.17*b;
        pose.armR=dance?1.17-a:role==='guest'?.59+.45*a:.27;
        pose.apart=dance?.24:.08;
        pose.lean=dance?.18*b:serve?.17:.035*a;
        pose.nod=.12*Math.cos(2*t);
        figures.at(id,x,y,z,yaw+(dance?.66:.14)*a,0,dance?.13*a:0,pose);
        count++;
      }
    }
    root.visible=count>0;
    if(count)figures.end();
  }
  return {root,update};
}
