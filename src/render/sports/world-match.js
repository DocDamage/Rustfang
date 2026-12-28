import {Group,Vector3} from 'three';
import {at} from '../../stages/sports/grounds.js';
import {animate} from './motion.js';
import {loadTeam} from './lineup.js';
import {implement,equipment,markers,ring,shadow} from './gear.js';

function cameraView(m,stage,dt){
 const b=m.ball,p=m.user,k=m.kind,diamond=m.bags;
 let x=0,y=0,dist=8,height=5,look=1;
 if(k==='tennis'){dist=18.1;height=7.5;y=3;}
 else if(k==='pickleball'){dist=9.4;height=5.9;y=2.5;look=.35;}
 else if(diamond&&['windup','pitch'].includes(m.phase)){
  x=-.62;dist=12;height=2.95;y=-6;look=.55;
 }else{
  const court=k==='basketball';
  dist=court?8.6:diamond?16:14;
  height=court?5.6:diamond?13:9;
  x=.66*b.x+.34*p.x;y=.66*b.y+.34*p.y;
  const stretch=Math.min(24,Math.hypot(p.x-b.x,p.y-b.y)*.43);
  dist+=stretch;height+=stretch*.69;
  if(diamond)look+=b.z*.46;
 }
 if(stage.software&&!diamond&&!['tennis','pickleball'].includes(k)){
  const court=k==='basketball';
  x=court?0:Math.round(x/16)*16;
  y=court?(y< -3?-6:y>3?6:0):Math.round(y/14)*14;
  height=court?7:12;dist=court?10:17;
 }
 if(stage.software&&diamond&&m.phase!=='windup'&&m.phase!=='pitch'){
  x=0;y=-m.h*.24;dist=m.h*.47;height=m.h*.29;look=2;
 }
 const pose=m.camera??={x,y,dist,height,look};
 const speed=stage.software?1:1-Math.exp(-dt*7);
 for(const [key,n] of Object.entries({x,y,dist,height,look}))pose[key]+=(n-pose[key])*speed;
 const cam=stage.camera,plate=diamond?m.site.plate??0:0;
 const side=k==='football'&&pose.y+pose.dist>m.h-7?6:0;
 const [X,Z]=at(m.site,pose.x+side,pose.y+pose.dist+plate),[u,v]=at(m.site,pose.x,pose.y+plate);
 const base=m.ground(pose.x,pose.y);
 cam.position.set(X,base+pose.height,Z);
 cam.lookAt(u,base+pose.look,v);
 // Clip the near fence on the three short Edgewood courts.
 cam.near=k==='pickleball'?4.6:diamond?1:2;
 cam.fov=62;cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
export function createTeamView(stage,world){
 const root=new Group(),point=new Vector3(),near=stage.camera.near;
 root.name='Park teams';stage.scene.add(root);
 let current=null,rigs=[],drawBall,mark;
 function dispose(n){if(n.isMesh){n.geometry.dispose();n.material.dispose();}}
 function clear(){
  if(!current)return;
  current=null;stage.fixedTeam=null;
  stage.camera.near=near;stage.camera.updateProjectionMatrix();
  for(const r of rigs){r.grip.traverse(dispose);r.release();}
  rigs=[];
  root.traverse(dispose);
  root.clear();root.visible=false;
 }
 async function start(m){
  const hero=world.hero;
  try{
   const team=await loadTeam(m,hero.def.id,!!hero.variant);
   if(current!==m||world.sports?.match!==m){team.forEach(r=>r.release());return;}
   rigs=team;
   const [x,z]=at(m.site,0,m.bags?m.site.plate??0:0);
   root.position.set(x,0,z);root.rotation.y=m.site.yaw;
   root.visible=true;root.userData.shot={};
   rigs.forEach((r,i)=>{
    const p=m.players[i];
    root.add(r.root);
    r.marker=ring(root,.49,p.t?0xff542d:0x2accff);
    r.shadow=shadow(root,.45);
    if(m.bags||['tennis','pickleball'].includes(m.kind))r.tool=implement(m.kind,r.grip);
   });
   drawBall=equipment(root,m);mark=markers(root,m);
   m.loading=false;
  }catch(e){
   console.error(e);
   if(world.sports?.match===m)Object.assign(world.sports,{active:false,match:null,problem:e.message});
   if(current===m)clear();
  }
 }
 function update(m,dt){
  if(current!==m){clear();current=m;m.loading=true;m.ready=start(m);}
  cameraView(m,stage,dt);
  if(m.loading)return;
  if(stage.software){
   stage.fixedTeam=root;
   const score=m.score.join('/');
   if(m.lastDisplay!==score){root.userData.shot={};m.lastDisplay=score;}
  }
  const distance=(p)=>root.localToWorld(point.set(p.x,m.ground(p.x,p.y),p.y)).distanceTo(stage.camera.position);
  rigs.forEach((r,i)=>{
   const p=m.players[i];
   r.root.visible=r.marker.visible=r.shadow.visible=p.visible;
   if(!p.visible)return;
   r.setDetail(distance(p)>(stage.software?6:22));
   const h=m.ground(p.x,p.y);
   r.root.position.set(p.x,h,p.y);
   r.marker.position.set(p.x,h+.105,p.y);r.shadow.position.set(p.x,h+.09,p.y);
   if(r.tool)r.tool.visible=!m.bags||p===m.batter&&(['windup','pitch'].includes(m.phase)||p.anim>0);
   animate(r,p,m,dt);
  });
  mark();
  const hand=m.owner&&m.kind!=='basketball'&&m.kind!=='soccer'?
   rigs[m.players.indexOf(m.owner)].grip:null;
  drawBall(distance(m.ball),hand&&root.worldToLocal(hand.getWorldPosition(point)));
 }
 return {update,clear,root,get rigs(){return rigs;}};
}
