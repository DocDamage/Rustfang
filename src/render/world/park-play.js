// Everything drawn for a park challenge, at the moment being shown rather than at the last tick of the rules.
import {Group,Mesh,MeshBasicMaterial,TorusGeometry} from 'three';
import {at} from '../../stages/sports/grounds.js';
import {flightAt} from '../../stages/sports/session.js';
import {clamp01,damp,smooth} from '../../core/maths.js';
import {goalkeeper,guardFor,player} from './park-athlete.js';
import {parkBall} from './park-ball.js';
const lines=new WeakMap(); // where each session's camera stands, gliding from one try to the next
export function parkPlay(){
 const root=new Group(),who=player(root),keeper=goalkeeper(root),drawBall=parkBall(root);
 const target=new Mesh(new TorusGeometry(1,.055,6,36),new MeshBasicMaterial({color:0xffda50}));
 root.add(target);root.visible=false;
 let last=0,ground=null;
 /** `lag` is how far, in seconds, the picture is from the last tick: never more than one of them behind. */
 return {root,update(s,lag=0){
  root.visible=!!s?.active&&!s.match;
  if(!root.visible){
   // Their models load while somebody is still looking round the place.
   if(s?.here&&s.who&&!s.match){
    who.wear(s.who.def.id,!!s.who.variant);if(s.here.sport==='soccer')keeper.wear(guardFor(s));
   }
   ground=null;return;
  }
  const {here:a}=s,now=s.clock+lag,fresh=ground!==a,dt=fresh?0:Math.min(.1,Math.max(0,now-last));
  if(fresh)who.fresh=keeper.fresh=true;
  ground=a;last=now;
  who.update(s,now,dt);
  const guarded=a.sport==='soccer';
  if(guarded)keeper.update(s,now,dt);
  else if(keeper.rig)keeper.rig.root.visible=false;
  drawBall(s,now,dt,who,guarded?keeper:null,who.spot.high);
  const line=lines.get(s)??s.start;
  lines.set(s,fresh?s.start:line+(s.start-line)*damp(4,dt));
  const flat=['tennis','pickleball','basketball'].includes(a.sport);
  target.visible=s.phase==='aim'||s.phase==='power';
  target.scale.setScalar(a.sport==='basketball'?.24:Math.max(.73,Math.min(4,s.span*.2)));
  target.rotation.set(flat?-Math.PI/2:0,a.yaw,0,'YXZ');
  const [x,z]=at(a,s.offset,s.end);target.position.set(x,s.goal+s.H+.14,z);
 }};
}
/** Aims the camera and returns the place it is about, which is where shadows are needed. */
export function sportsShot(s,c,reduced,lag=0){
 const a=s.here,k=a.sport,derby=k==='baseball'||k==='softball',hoops=k==='basketball';
 const age=s.clock+lag-s.struck,flying=s.flight&&age>=0&&age<s.flight.over,start=lines.get(s)??s.start;
 const q=flying?flightAt(s,age):{u:0,v:s.start,y:s.base+s.h};
 // Keep the ball above the timing panel. Ease into a chase only after contact.
 const advance=s.start-q.v;
 const follow=derby&&!reduced&&flying?smooth(clamp01(advance/16)):0;
 // From over the shoulder at the free throw line, so nobody's back is in front of the hoop.
 const back=hoops?4.6:7,side=hoops?1.5:derby?0:k==='soccer'||k==='football'?1.9:.7;
 const z=start+back-advance*follow,u=side+(q.u-side)*follow;
 const h=s.base+(hoops?2.7:derby?2.75:4)+(q.y-s.base-s.h)*follow;
 const [x,Z]=at(a,u,z);
 c.position.set(x,h,Z);
 const pitch=hoops?.2:derby?.12:k==='tennis'?.24:k==='soccer'?.31:.26;
 const [X,V]=at(a,u-side*(1-follow)*10/(back+(hoops?4.6:11)),z-10);
 c.lookAt(X,h-10*pitch,V);
 c.updateMatrixWorld();
 const [fx,fz]=at(a,q.u*follow,start-advance*follow);
 return {x:fx,y:s.base,z:fz};
}
