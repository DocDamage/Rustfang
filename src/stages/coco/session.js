import {ACT} from '../../core/input/actions.js';
import {rememberPrevious} from '../../core/fighter.js';
import {recall,remember} from '../../core/storage.js';
import {at,local} from '../sports/grounds.js';
import {rides,docks,slide,current,tau} from './park.js';
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const key='rustfang.coco.times.v1';
export function waterSession(place){
 const park=place.coco;
 if(!park)return null;
 const s={park,active:false,near:false,lobby:false,index:0,time:0,tick,record:recall(key)??{},message:'',lap:0};
 let origin,age=0,turn=0,speed=0,placement;
 function pose(f,[x,z,h],heading){
  const [X,Z]=at(park,x,z);
  Object.assign(f.body,{x:X,z:Z,y:park.y+h,vx:0,vz:0,vy:0,grounded:true});
  f.yaw=park.yaw+heading;
  s.pose=[x,z,h,heading];
 }
 function leave(f,msg=''){
  s.active=false;s.message=msg;age=3;
  if(!f||f.placement!==placement)return;
  const [x,z]=origin;
  pose(f,[x,z,0],0);
  f.car.pitch=f.car.roll=0;rememberPrevious(f);
 }
 function tick(f,cmd,dt,enabled){
  if(!enabled||!f?.alive||f.tie?.kind||park.host.ruin?.down||s.active&&placement!==f.placement){
   if(s.active)leave(f);
   s.near=false;return false;
  }
  const b=f.body;
  if(!s.active&&(Math.abs(b.x-park.x)>58||Math.abs(b.z-park.z)>49)){s.near=false;return false;}
  const hit=cmd.pressed;
  s.cool=Math.max(0,(s.cool||0)-dt);
  if(!s.active){
   const [x,z]=local(park,b.x,b.z);
   if((age-=dt)<=0)s.message='';
   s.grill=Math.hypot(x+20,z-25.5)<4&&Math.abs(b.y-park.y)<3.5;
   if(s.grill){
    s.near=true;
    if(hit&ACT.horn&&!s.cool){
     f.armor=Math.min(f.def.armor,f.armor+f.def.armor*.25);s.cool=45;
    }
    return false;
   }
   s.lobby=Math.abs(x)<9&&z>26&&z<43;
   let best=4.8;
   for(const [i,[u,v]] of docks.entries()){
    const d=Math.hypot(x-u,z-v);
    if(!s.lobby&&d<best){best=d;s.index=i;}
   }
   s.outdoor=Math.hypot(x-55,z)<5;
   if(s.outdoor){s.index=6;best=0;}
   s.near=(s.lobby||best<4.8)&&Math.abs(b.y-park.y)<3.5;
   if(!s.near)return false;
   if(s.lobby&&hit&ACT.taunt){s.index=(s.index+1)%rides.length;s.message='';}
   if(!(hit&ACT.horn))return false;
   origin=[x,z];placement=f.placement;
   s.active=true;s.time=s.lap=s.score=s.splash=s.shot=turn=0;
   s.finish=0;
   speed=4;s.message='';s.t=0;s.x=27;s.z=-10;
  }
  if(hit&ACT.jump){leave(f);return true;}
  rememberPrevious(f);s.time+=dt;
  s.splash=Math.max(0,s.splash-dt);
  if(s.finish){if(!s.splash)leave(f,rides[s.index]+" • "+s.finish.toFixed(2)+" s");return true;}
  const i=s.index;
  if(i<3){
   const t=s.t,pt=slide(i,t),q=slide(i,Math.min(1,t+.001));
   const dx=q[0]-pt[0],dz=q[1]-pt[1],dy=pt[2]-q[2],ds=Math.hypot(dx,dz,dy);
   const boost=!!(cmd.held&ACT.horn);
   speed=clamp(speed+dt*(9.81*dy/Math.max(.00001,ds)+1.1+(boost?2:0)-.013*speed*speed),3,22);
   s.t=clamp(t+.001*speed*dt/Math.max(ds,.00001),0,1);
   pose(f,slide(i,s.t),Math.atan2(dx,dz));
   f.car.pitch=-Math.atan2(dy,Math.hypot(dx,dz));
   if(s.t>=1){
    s.finish=s.time;s.splash=1.4;
    const prev=s.record[i];
    if(!prev||s.time<prev){s.record[i]=s.time;remember(key,s.record);}
   }
  }else if(i===3){
   speed=cmd.held&ACT.horn?7:3.6;
   turn+=dt*speed/Math.hypot(29*Math.cos(turn),7.7*Math.sin(turn));
   pose(f,current(turn),Math.atan2(29*Math.cos(turn),-7.7*Math.sin(turn)));
   s.lap=Math.floor(turn/tau);
  }else if(i===4){
   pose(f,[0,14,.44],Math.PI);
   if(hit&ACT.horn&&s.splash===0){
    s.score++;s.splash=.42;
    if(s.score%4===0)s.splash=2.2;
   }
  }else if(i===5){
   // Swim the five floating markers in order. The camera looks along local -Z.
   s.x=clamp(s.x+dt*cmd.moveX*5,23,31);
   s.z=clamp(s.z-dt*cmd.moveY*5,-22,1);
   pose(f,[s.x,s.z,.52+Math.sin(s.time*4)*.08],Math.PI);
   const [x,z]=buoys[s.score%5];
   if(Math.hypot(s.x-x,s.z-z)<1.65){s.score++;s.splash=.5;}
   if(s.score===5){s.splash=1.4;s.finish=s.time;}
  }else if(i===6){
   if(hit&ACT.taunt)s.outdoor=!s.outdoor;
   pose(f,[s.outdoor?55:39,s.outdoor?0:-19,.5+Math.sin(s.time*3)*.08],Math.PI);
   if(hit&ACT.horn)s.splash=3;
  }else if(i===7){
   pose(f,[36,11,.57],Math.PI/2);
   if(hit&ACT.horn)s.shot=1-s.shot;
  }else{
   pose(f,[-32.6,23.9,.14],0);
   s.lit=Math.floor(s.time*3)%3;
   if(hit&ACT.horn&&s.time>.2&&!s.splash){
    s.score=Math.max(0,s.score+(s.lit===1?1:-1));s.splash=.26;
   }
   if(s.time>=15){
    s.record.arcade=Math.max(s.record.arcade??0,s.score);remember(key,s.record);
    leave(f,'Arcade   •   '+s.score+' hits    /    Best '+s.record.arcade);
   }
  }
  if(s.time<=dt)rememberPrevious(f);
  return true;
 }
 return s;
}
export const buoys=[[24,-16],[30,-21],[25,-10],[30,-4],[24,0]];
