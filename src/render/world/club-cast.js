// Regulars use the same skeletons, tools and work cycles as the street crowd.
// One nearby set of venues shares a single actor atlas across every floor.
import {Group} from 'three';
import {FOLK,ROLES,firstOf} from '../../config/folk.js';
import {MARK} from '../../config/ink.js';
import {createFolk} from '../crowd/folk.js';
import {createPose} from '../crowd/pose.js';
import {actWork} from '../crowd/acting.js';
import {createMachineMaterial} from '../machine-material.js';
import {stories} from './club-stories.js';
import {H} from '../../stages/crossroads/ny-rooms.js';

export function regulars(a){
 const o=a.club,{W,D,c,s}=o,list=[],seed=stories.get(o.title).seed;
 for(const [i,f] of (a.layout.floors??[a.layout]).entries()){
  function add(name,x,z,angle,y=.04){
   const role=ROLES.findIndex(r=>r.name===name);
   const who=firstOf(role)+(seed*7+i*3+list.length)%ROLES[role].count;
   list.push({who,name,x:a.x+x*c+z*s,y:a.y+i*H+y,z:a.z+z*c-x*s,
    yaw:a.angle+angle,phase:(seed*1.73+list.length*2.92)%11});
  }
  const bars=f.bars??[[f.bar[0],f.bar[1],f.bar[3]]];
  for(const [x,z,d]of bars){
   const dir=-Math.sign(x);
   if(f.island){
    add('Bartender',-5.46,z,Math.PI/2);
    add('Cocktail Server',5.61,z+.22,-Math.PI/2);
   }else{
    add('Bartender',x-dir*(o.ny?1.22:1.53),z+1.28,dir*Math.PI/2,.371);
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
   add('Date Night',-4.19,D-3.76,-1.16);
   add('Date Night',-5.43,D-3.39,1.88);
  }
 }
 return list;
}

export function clubCast(skins){
 const root=new Group(),pose=createPose(),cache=new WeakMap();
 const names=[],slots=new Map();
 for(const name of ['Stage Dancer','Lounge Singer','Bouncer','Club DJ','Bartender','Cocktail Server','Date Night']){
  const i=ROLES.findIndex(r=>r.name===name);
  for(let n=0;n<ROLES[i].count;n++){
   const who=firstOf(i)+n;
   slots.set(who,names.length);
   names.push(FOLK[who]);
  }
 }
 const props=createMachineMaterial(skins.map);
 const people=createFolk(root,names,0x872628,{mark:MARK.props,lift:.8,line:.8},{material:props,skins});
 const ready=people.prepare();
 root.name='Club regulars';root.userData.loaded=ready;
 for(const m of root.children)m.castShadow=false;
 function update(near,eye,now){
  root.visible=people.ready&&near.length>0;
  if(!root.visible)return;
  people.begin(eye,now);
  for(const a of near){
   if(a.ruin&&(a.ruin.down||a.ruin.health<a.ruin.strength||a.ruin.detailCuts?.length))continue;
   if(!cache.has(a))cache.set(a,regulars(a));
   for(const [j,r]of cache.get(a).entries()){
    actWork(pose,r.who,now+r.phase);
    // The Broadway booth already has two turntables.
    if(r.name==='Club DJ')pose.count=0;
    if(r.name==='Date Night'){
     pose.count=0;pose.twist=.12*Math.sin(now*1.3+r.phase);
     pose.look=.09*Math.sin(now*1.89+r.phase);
    }
    const id=slots.get(r.who)+names.length*(stories.get(a.club.title).seed*64+j);
    const c=Math.cos(r.yaw),s=Math.sin(r.yaw);
    people.at(id,r.x+s*pose.ahead+c*pose.aside,r.y+pose.rise,r.z+c*pose.ahead-s*pose.aside,
     r.yaw+pose.turn,pose.pitch,pose.roll,pose);
   }
  }
  people.end();
 }
 return {root,update};
}
