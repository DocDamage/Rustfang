import {respond} from './parks/crowd.js';
import {updateBoard} from './parks/signs.js';
import {Group,Vector3,Matrix4,Sphere,Frustum} from 'three';
import {at} from '../../stages/sports/grounds.js';
import {COMMON,SPORTS} from '../../sports/book.js';
import {framesOf} from '../../sports/frames.js';
import {signatureOf} from '../../sports/signature/index.js';
import {createAthlete} from './athlete.js';
import {createDirector} from './direct.js';
import {loadTeam} from './lineup.js';
import {markers,ring,shadow} from './gear.js';
import {createMatchBall} from './match-ball.js';

// At a stopped vehicle, the follow camera can sit behind a gate sign.
// Frame the actual sales or admission window from outside the traffic lane.
export function counterView(s,cam){
 const w=s.desk.near,body=s.who?.body;
 if(!w||!body||s.active||Math.hypot(body.vx,body.vz)>.45)return;
 const {x,z,yaw,side}=s.desk.site,gate={x,z,yaw:yaw+side*Math.PI/2};
 const [u,v]=at(gate,w.x+Math.sign(w.x)*3.45,w.z+6.7);
 const [X,Z]=at(gate,w.x,w.z+1.45);
 cam.position.set(u,w.y+3.47,v);
 cam.lookAt(X,w.y+2.14,Z);
 cam.updateMatrixWorld();
}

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
 if(m.watching){
  // A fixed seat, a reverse sideline and the elevated end view.
  const side=m.seat===1?-1:1;
  const [u,v,h]=m.seat===2?(diamond?[0,83,16]:[0,35,13]):
    diamond?[side*62,44,13]:[side*30,6,9];
  const cam=stage.camera,[X,Z]=at(m.site,u,v),[U,V]=at(m.site,0,diamond?23:0);
  const base=m.ground(0,0);
  cam.position.set(X,base+h,Z);cam.lookAt(U,base+1.2,V);
  cam.near=.65;cam.fov=diamond?56:48;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  return;
 }
 if(m.site.indoor){dist=Math.min(dist,23-y);height=Math.min(height,10);}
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
 const bounds=new Sphere(new Vector3(),2.3),view=new Frustum(),matrix=new Matrix4();
 const root=new Group(),field=new Group(),point=new Vector3(),near=stage.camera.near;
 root.name='Park teams';stage.scene.add(root);
 let current=null,rigs=[],men=[],director,ball,mark,clock=0,unmade=[];
 function dispose(n){if(n.isMesh){n.geometry.dispose();n.material.dispose();}}
 function clear(){
  if(!current)return;
  current.audience=null;
  current=null;root.game=null;stage.fixedTeam=null;
  stage.releaseTeamView?.();
  stage.camera.near=near;stage.camera.updateProjectionMatrix();
  if(men.length)for(const man of men)man.dispose();
  else for(const r of rigs)r.release();
  ball?.dispose();
  rigs=[];men=[];director=ball=mark=null;unmade=[];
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
   root.visible=true;root.userData.shot={};root.game=m;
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
  stage.fixedTeam=stage.software?root:null;
  const eye=stage.camera;
  view.setFromProjectionMatrix(matrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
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
   const dist=r.root.getWorldPosition(point).distanceTo(eye.position);
   bounds.center.copy(point);bounds.center.y+=1;
   const visible=view.intersectsSphere(bounds);
   for(const skin of r.surfaces)skin.visible=visible;
   if(visible)r.setDetail(dist>(stage.software?3.5:22),stage.software,dist>24);
   r.marker.position.set(x,h+.105,y);r.shadow.position.set(x,h+.09,y);
  }
  ball.update(director,lag,step,stage.camera);
  mark(clock);
 }
 function stationary(m,dt,alpha){
  if(!m||m!==current||m.loading||!stage.software||!m.audience?.parent||stage.fixedTeam!==root)return false;
  const position=stage.camera.position;
  const x=position.x,y=position.y,z=position.z;
  cameraView(m,stage,dt);
  if(position.x!==x||position.y!==y||position.z!==z)m.stationary=0;
  m.stationary=(m.stationary||0)+1;
  if(m.stationary<=15)return false;
  update(m,dt,alpha);
  respond(m.audience,world.sports,m.time);
  for(const o of m.audience.children)if(o.userData.parkScore)updateBoard(o,m);
  return true;
 }
 return {update,stationary,clear,root,get rigs(){return rigs;},get men(){return men;},get ball(){return ball;}};
}
