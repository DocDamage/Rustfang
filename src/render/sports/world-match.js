import {Group,Vector3} from 'three';
import {at} from '../../stages/sports/grounds.js';
import {COMMON,SPORTS} from '../../sports/book.js';
import {framesOf} from '../../sports/frames.js';
import {signatureOf} from '../../sports/signature/index.js';
import {createAthlete} from './athlete.js';
import {createDirector} from './direct.js';
import {loadTeam} from './lineup.js';
import {markers,ring,shadow} from './gear.js';
import {createMatchBall} from './match-ball.js';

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
 // Players and the ball stand in the world. What is painted on the ground is in the metres of the field.
 const root=new Group(),field=new Group(),point=new Vector3(),near=stage.camera.near;
 root.name='Park teams';stage.scene.add(root);
 let current=null,rigs=[],men=[],director,ball,mark,clock=0,unmade=[];
 function dispose(n){if(n.isMesh){n.geometry.dispose();n.material.dispose();}}
 function clear(){
  if(!current)return;
  current=null;stage.fixedTeam=null;
  stage.camera.near=near;stage.camera.updateProjectionMatrix();
  if(men.length)for(const man of men)man.dispose();
  else for(const r of rigs)r.release();
  ball?.dispose();
  rigs=[];men=[];ball=null;unmade=[];
  root.traverse(dispose);
  field.clear();root.clear();root.visible=false;
 }
 async function start(m){
  const hero=world.hero;
  try{
   const team=await loadTeam(m,hero.def.id,!!hero.variant);
   if(current!==m||world.sports?.match!==m){team.forEach(r=>r.release());return;}
   rigs=team;
   const [x,z]=at(m.site,0,m.bags?m.site.plate??0:0);
   root.add(field);field.position.set(x,0,z);field.rotation.y=m.site.yaw;
   root.visible=true;root.userData.shot={};
   men=rigs.map((r,i)=>{
    const p=m.players[i];
    root.add(r.root);
    r.marker=ring(field,.49,p.t?0xff542d:0x2accff);
    r.shadow=shadow(field,.45);
    return createAthlete(r,p,m,i,root);
   });
   ball=createMatchBall(root,m);director=createDirector(m,men,ball);
   mark=markers(field,m,p=>men[m.players.indexOf(p)].at);
   unmade=[...COMMON,...SPORTS[m.kind].clips,...men.flatMap(man=>Object.values(signatureOf(man.id,man.alt)))];
   m.loading=false;
  }catch(e){
   console.error(e);
   if(world.sports?.match===m)Object.assign(world.sports,{active:false,match:null,problem:e.message});
   if(current===m)clear();
  }
 }
 /** Makes a few moves ready each frame, so none holds up play the first time it is seen. */
 function prepare(){
  for(const until=performance.now()+2;unmade.length&&performance.now()<until;)framesOf(unmade.pop());
 }
 /** `alpha` is how far the picture is between the last two ticks of the rules. */
 function update(m,dt,alpha=1){
  if(current!==m){clear();current=m;m.loading=true;m.ready=start(m);}
  cameraView(m,stage,dt);
  if(m.loading)return;
  if(stage.software){
   stage.fixedTeam=root;
   const score=m.score.join('/');
   if(m.lastDisplay!==score){root.userData.shot={};m.lastDisplay=score;}
  }
  prepare();
  const lag=(1-alpha)/60,step=Math.min(.1,dt),dead=m.wait>0||m.final;
  clock+=step;
  for(const man of men)man.follow(alpha,clock,step,dead);
  ball.watch();
  director.update(clock,step,lag);
  for(const man of men){
   const {rig:r,p}=man;
   r.root.visible=r.marker.visible=r.shadow.visible=p.visible;
   if(!p.visible){man.actor.hide();man.fresh=true;continue;}
   man.arrive();
   const {x,y}=man.at,h=m.ground(x,y);
   man.draw(h,clock,step);
   r.setDetail(r.root.getWorldPosition(point).distanceTo(stage.camera.position)>(stage.software?6:22));
   r.marker.position.set(x,h+.105,y);r.shadow.position.set(x,h+.09,y);
  }
  ball.update(director,lag,step,stage.camera);
  mark(clock);
 }
 return {update,clear,root,get rigs(){return rigs;},get men(){return men;},get ball(){return ball;}};
}
