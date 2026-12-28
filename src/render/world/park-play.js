import {BoxGeometry,Group,Mesh,MeshBasicMaterial,SphereGeometry,TorusGeometry} from 'three';
import {at} from '../../stages/sports/grounds.js';
function position(o,a,u,y,v){
 const [x,z]=at(a,u,v);o.position.set(x,y,z);
}
// A training dummy with padded arms guards the centre of the penalty goal.
function keeper(){
 const model=new Group();
 function pad(x,y,w,h,tint,turn=0){
  const part=new Mesh(new BoxGeometry(w,h,.17),new MeshBasicMaterial({color:tint}));
  part.position.set(x,y,0);part.rotation.z=turn;model.add(part);
 }
 const navy=0x182539,jersey=0xe04e2f;
 pad(0,.15,.53,.76,jersey);pad(0,-.25,.56,.23,navy);pad(0,.7,.32,.34,navy);
 pad(0,.72,.42,.065,0xffd151);
 for(const i of [-1,1]){
  pad(.55*i,.4,.66,.22,jersey,i*.34);
  pad(.92*i,.57,.24,.24,0xfff7d8);
  pad(.25*i,-.65,.19,.72,navy,i*.27);
  pad(.35*i,-.92,.31,.16,0xfff7d8);
 }
 return model;
}
export function parkPlay(){
 const root=new Group(),ball=new Mesh(new SphereGeometry(1,20,14),new MeshBasicMaterial());
 const target=new Mesh(new TorusGeometry(1,.055,6,36),new MeshBasicMaterial({color:0xffda50}));
 const guard=keeper(),seams=new Group();
 for(let j=0;j<3;j++){
  const seam=new Mesh(new TorusGeometry(.998,.023,5,32),new MeshBasicMaterial({color:0x36231c}));
  seam.rotation.set(j===1?Math.PI/2:0,j===2?Math.PI/2:0,.25);
  seams.add(seam);
 }
 ball.add(seams);
 root.add(ball,target,guard);root.visible=false;
 return {root,update(s){
  root.visible=!!s?.active&&!s.match;
  if(!root.visible)return;
  const {here:a,ball:q,radius:r}=s;
  position(ball,a,q.u,q.y,q.v);
  ball.scale.setScalar(r);ball.material.color.setHex(s.color);
  if(a.sport==='football')ball.scale.z*=1.6;
  seams.visible=a.sport==='basketball'||a.sport==='football';
  ball.rotation.set(s.phase==='flight'?s.timer*7:0,a.yaw,.18,'YXZ');
  guard.visible=a.sport==='soccer';
  if(guard.visible){
   position(guard,a,0,s.goal+1,s.end+.5);guard.rotation.y=a.yaw;
  }
  const flat=['tennis','pickleball','basketball'].includes(a.sport);
  target.visible=s.phase==='aim'||s.phase==='power';
  target.scale.setScalar(a.sport==='basketball'?.24:Math.max(.73,Math.min(4,s.span*.2)));
  target.rotation.set(flat?-Math.PI/2:0,a.yaw,0,'YXZ');
  position(target,a,s.offset,s.goal+s.H+.14,s.end);
 }};
}
export function sportsShot(s,c,reduced){
 if(s.match)return;
 const a=s.here,k=a.sport,derby=k==='baseball'||k==='softball',hoops=k==='basketball';
 // Keep the ball above the timing panel. Ease into a chase only after contact.
 const advance=s.start-s.ball.v;
 const follow=derby&&!reduced&&s.phase==='flight'?Math.min(1,advance/12):0;
 const z=s.start+(hoops?2.6:7)-advance*follow;
 const h=s.base+(hoops?3:derby?2.75:4)+(s.ball.y-s.base-s.h)*follow;
 const [x,Z]=at(a,follow*s.ball.u,z);
 c.position.set(x,h,Z);
 const pitch=hoops?.19:derby?.12:k==='tennis'?.11:k==='soccer'?.31:.26;
 const [X,V]=at(a,follow*s.ball.u,z-10);
 c.lookAt(X,h-10*pitch,V);
 c.updateMatrixWorld();
}
