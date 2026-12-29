// Regulars use the same skeletons, tools and work cycles as the street crowd.
// One nearby set of venues shares a single actor atlas across every floor.
import {readLine} from '../../audio/club-speech.js';
import {faces} from './club-faces.js';
import {Group} from 'three';
import {FOLK,ROLES,firstOf} from '../../config/folk.js';
import {MARK} from '../../config/ink.js';
import {createFolk} from '../crowd/folk.js';
import {perform,houseEffects,stageFor} from './club-show.js';
import {createStageActs} from './stage-act.js';
import {actOf} from '../../config/musicians.js';
import {closed,point} from '../../stages/clubs/session.js';
import {createPose,clearPose,hand,L,R} from '../crowd/pose.js';
import {actWork} from '../crowd/acting.js';
import {createMachineMaterial} from '../machine-material.js';
import {stories} from './club-stories.js';
import {H} from '../../stages/crossroads/ny-rooms.js';

// Wardrobe is independent of the work animation. A character keeps the same
// appearance across floor changes, additional counters and furniture edits.
function variant(role,n){
 const i=ROLES.findIndex(r=>r.name===role);
 return firstOf(i)+n%ROLES[i].count;
}
function role(name,seed,guest){
 return name==='Bartender'?3*(seed-1):guest!=null?3*(seed-1)+1+guest:-1;
}
export function expression(pose,s,r,now){
 const f=pose.face,mark=faces[r.role];
 f.mouth=f.eye=f.x=f.blink=f.smile=f.open=f.round=f.teeth=0;
 if(!mark)return;
 [,f.mouth,f.eye,f.x]=mark;
 const t=now+r.phase;
 f.blink=Math.max(0,1-Math.abs(t%(3.21+r.phase*.13)-.11)/.097);
 const talk=s?.panel&&s.target.index===(r.bar??r.guest)&&
   s.target.type===(r.bar!=null?'bar':'guest')&&!s.show;
 if(!talk){
  f.smile=s?.show?.good?s.show.flash:0;
  return;
 }
 if(!s.order){
  clearPose(pose,'talk');
  pose.turn=r.bar!=null?0:s.here.room.angle+Math.PI-r.yaw;
  pose.twist=.075*Math.sin(t*1.8);
  hand(pose,L,.22,.98+.04*Math.cos(t*3),.28,.17);
  hand(pose,R,-.21,1.04+.09*Math.sin(t*2.2),.29,.19);
 }
 if(s.panel.voice?.actor===r.role%3)readLine(s.panel,f);
 const warm=['back','best','hello','served'].includes(s.panel.voice?.cue);
 f.smile=(warm?.69:.18)+.13*Math.sin(t*3);
 pose.nod=.12+.038*Math.sin(t*4.1)+.054*f.open;
 pose.look=.055*Math.sin(t*1.56);
 pose.tilt=.044*Math.cos(t*1.23);
}

export function regulars(a){
 const o=a.club,{D}=o,c=Math.cos(a.angle),s=Math.sin(a.angle),list=[],seed=stories.get(o.title).seed;
 for(const [i,f] of (a.layout.floors??[a.layout]).entries()){
  function add(name,x,z,angle,y=.04,guest){
   const action=variant(name,seed*7+i*3+list.length);
   const part=role(name,seed,guest);
   const who=part<0?action:FOLK.indexOf(faces[part][0]);
   list.push({who,role:part,action,name,guest,level:i,u:x,v:z,x:a.x+x*c+z*s,y:a.y+i*H+y,z:a.z+z*c-x*s,
    yaw:a.angle+angle,phase:(seed*1.73+list.length*2.92)%11});
  }
  const bars=f.bars??[[f.bar[0],f.bar[1],f.bar[3]]];
  for(const [bar,[x,z,d]]of bars.entries()){
   const dir=-Math.sign(x);
   if(f.island){
    add('Bartender',-5.46,z,Math.PI/2,.371);
    list.at(-1).bar=bar;
    add('Cocktail Server',5.61,z+.22,-Math.PI/2);
   }else{
    add('Bartender',x-dir*(o.ny?1.22:1.53),z+1.28,dir*Math.PI/2,.371);
    list.at(-1).bar=bar;
    add('Cocktail Server',x+dir*.23,z-d*.5-.69,dir*.75);
   }
  }
  if(!i)add('Bouncer',-3.89,D+1.09,.63);
  if(f.dj)add('Club DJ',.81,-D+2.72,0);
  for(const [j,[x,z,w,d]]of f.stages.entries()){
   // A narrow extension is a runway, not an additional stage position.
   if(w<4||j&&['star','palace'].includes(o.style))continue;
   const singer=f.dinner||f.crystal||o.style==='lounge'||j===1;
   const offset=f.glass?0:o.style==='palace'?0:Math.min(1.52,w*.26);
   add(singer?'Lounge Singer':'Stage Dancer',x+offset,z+Math.min(.76,d*.21),-.24,o.ny ? .57 : .31);
   if(w>=7.8&&!singer)add('Stage Dancer',x-(f.glass?1.18:o.style==='palace'?1.94:2.09),z-.43,.29,o.ny ? .57 : .31);
  }
  // A conversation just inside the door, off the through lane and clear of the tables.
  if(!f.patio){
   add('Date Night',-4.19,D-3.76,-1.16,.04,0);
   add('Date Night',-5.43,D-3.39,1.88,.04,1);
  }
 }
 return list;
}

export function clubCast(skins,rooms){
 const root=new Group(),pose=createPose(),cache=new WeakMap();
 const names=[],slots=new Map();
 for(const room of rooms){
  const cast=regulars(room);
  cache.set(room,cast);
  for(const {who} of cast){
   if(slots.has(who))continue;
   slots.set(who,names.length);
   names.push(FOLK[who]);
  }
 }
 const props=createMachineMaterial(skins.map);
 const people=createFolk(root,names,0x872628,{mark:MARK.people,lift:.8,line:.8,faces:true},{material:props,skins});
 pose.face={};
 const ready=people.prepare();
 root.name='Club regulars';root.userData.loaded=ready;
 for(const m of root.children)m.castShadow=false;
 const effects=houseEffects(root),acts=createStageActs(skins);
 root.add(acts.root);
 /** Tonight's act: all of them where there is room, and the singer alone where there is not. */
 function headline(here,q){
  const {room,level}=here,[x,z,w]=stageFor(here,q),y=level*H+(room.club.ny?.57:.31);
  const wide=w>=7.8,off=Math.min(1.52,w*.26);
  const spots=wide?[[off,.76,-.12],[-off*1.25,.3,.18],[-.2,-1.5,0]]:[[off,.4,-.12]];
  const members=actOf(q.act).members.slice(0,spots.length);
  for(const [i,m]of members.entries()){
   const [u,v,turn]=members.length===1&&wide?[off,.76,-.12]:spots[i];
   acts.put(q.act,m.id,q,(dx,dz)=>point(room,x+u+dx,z+v+dz,y),room.angle+turn);
  }
  return r=>r.level===level&&Math.abs(r.u-x)<=w/2&&Math.abs(r.v-z)<4;
 }
 function update(near,eye,now,world,focused=false){
  root.visible=people.ready&&near.length>0;
  if(!root.visible)return;
  const session=world.clubs;
  effects(near.includes(session?.here?.room)?session:null);
  people.begin(eye,now);acts.begin(eye,now);
  const here=session?.here,booked=session?.show&&near.includes(here?.room)&&acts.ready(session.show.act);
  const off=booked?headline(here,session.show):null;
  for(const a of near){
   if(closed(world.place,a))continue;
   for(const [j,r]of cache.get(a).entries()){
    const s=session?.here?.room===a&&session.here.level===r.level?session:null;
    if(off&&s&&off(r)&&(r.name==='Stage Dancer'||r.name==='Lounge Singer'))continue;
    if(focused&&(!s||(s.show||s.target.type==='stage'?
     !['Stage Dancer','Lounge Singer','Club DJ'].includes(r.name):
     s.target.type==='bar'?r.bar!==s.target.index:r.guest==null)))continue;
    if(s?.show&&(r.name==='Stage Dancer'||r.name==='Lounge Singer')){
     perform(pose,s.show,r.name==='Lounge Singer',r.yaw>a.angle?-1:1);
    }else if(s?.order&&r.bar===s.order.bar)actWork(pose,r.action,s.order.time*7/2.7);
    else actWork(pose,r.action,now+r.phase);
    // The Broadway booth already has two turntables.
    if(r.name==='Club DJ')pose.count=0;
    if(r.name==='Date Night'){
     pose.count=0;pose.twist=.12*Math.sin(now*1.3+r.phase);
     pose.look=.09*Math.sin(now*1.89+r.phase);
     if(s?.panel){
      pose.turn=a.angle-r.yaw+(s.show?Math.PI:Math.atan2(-4.67-r.u,a.club.D-6.34-r.v));
      if(s.show?.flash&&s.show.good)hand(pose,L,.29,1.89,.15,.4);
      else if(!s.show&&s.target.type==='guest'&&s.target.index===r.guest){
       pose.nod=.09*Math.sin(now*5);
       hand(pose,L,.32,1.22+.18*Math.sin(now*3),.38,.31);
      }
     }
    }
    expression(pose,s,r,now);
    const id=slots.get(r.who)+names.length*(stories.get(a.club.title).seed*64+j);
    const c=Math.cos(r.yaw),sinYaw=Math.sin(r.yaw);
    people.at(id,r.x+sinYaw*pose.ahead+c*pose.aside,r.y+pose.rise,r.z+c*pose.ahead-sinYaw*pose.aside,
     r.yaw+pose.turn,pose.pitch,pose.roll,pose);
   }
  }
  people.end();acts.end();
 }
 return {root,update};
}
