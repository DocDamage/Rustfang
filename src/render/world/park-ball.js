// The ball of a park challenge. It goes from the hands, the grass or the pitching machine into flight and on after it,
// without a jump at either end.
import {CylinderGeometry,Quaternion,TorusGeometry,Vector3} from 'three';
import {at} from '../../stages/sports/grounds.js';
import {flightAt} from '../../stages/sports/session.js';
import {BALLS} from '../../sports/balls.js';
import {gear,weld} from '../../sports/gear.js';
import {clamp01,damp,smooth} from '../../core/maths.js';

const G=9.81,PITCH={baseball:16,softball:12},TURNS={basketball:7,soccer:10,football:12,tennis:-26,pickleball:-20};
const across=new Vector3(),spin=new Quaternion(),point=new Vector3(),upright=new Quaternion()
 .setFromUnitVectors(new Vector3(0,0,1),new Vector3(0,1,0));

/** Two wheels on a tripod that throw the ball out at 1.1 metres. */
function machine(){
 const steel=0x4b5566,dark=0x20232e,red=0xb83a2c,parts=[];
 for(let i=0;i<3;i++){
  const leg=new CylinderGeometry(.022,.028,1.02,6).rotateX(.34).translate(0,.48,-.17).rotateY(i*Math.PI*2/3);
  parts.push([leg,steel]);
 }
 parts.push([new CylinderGeometry(.07,.07,.34,10).translate(0,.98,0),dark]);
 for(const y of [.88,1.32]){
  parts.push([new TorusGeometry(.14,.055,8,22).rotateY(Math.PI/2).translate(0,y,.12),red]);
  parts.push([new CylinderGeometry(.05,.05,.13,10).rotateZ(Math.PI/2).translate(0,y,.12),steel]);
 }
 parts.push([new CylinderGeometry(.045,.05,.5,10).rotateX(Math.PI/2-.12).translate(0,1.13,-.2),steel]);
 return weld(parts);
}

/** Speeds just after the flight has ended: into a net, off the rim, or simply on. */
function carryOn(s){
 const {over,good,reason,dx}=s.flight,a=flightAt(s,over),b=flightAt(s,over-.01),k=s.here.sport;
 let [vu,vv,vy]=['u','v','y'].map(c=>(a[c]-b[c])/.01),drag=.25;
 if(k==='basketball'){
  if(good){vu*=.1;vv*=.1;vy*=.5;}
  else{vu=(Math.sign(dx)||1)*(.4+Math.abs(dx)*3);vv*=reason==='Long'?.35:-.45;vy=2.3;}
 }else if(k==='soccer'&&good)drag=7;
 else if(reason==='Net'){vu*=.1;vv*=-.08;vy=0;}
 return {...a,vu,vv,vy,drag};
}

export function parkBall(root){
 const balls={},p=new Vector3(),off=new Vector3(),last=new Vector3();
 let thrower=null,tee=null,source='',since=0,loose=null,shot=null,size=1;
 function put(o,a,u,y,v){const [x,z]=at(a,u,v);o.set(x,y,z);}
 /** `holder` and `keeper` are who may have it in their hands, and `high` is where a bat or a hand meets it. */
 return function draw(s,now,dt,holder,keeper,high){
  const {here:a}=s,k=a.sport,ball=balls[k]??=gear(k),derby=PITCH[k],spec=BALLS[k],big=s.radius/spec.radius;
  if(!ball.parent)root.add(ball);
  for(const [kind,o] of Object.entries(balls))o.visible=kind===k;
  if(derby)thrower??=root.add(machine()).children.at(-1);
  if(k==='football')tee??=root.add(gear('tee')).children.at(-1);
  if(thrower)thrower.visible=!!derby;
  if(tee)tee.visible=k==='football';
  const meet=s.base+high,age=now-s.struck,flying=s.flight&&age>=0;
  let from,scale=1;
  if(!flying){
   loose=null;
   if(holder.held){from='hand';holder.ball(p,ball.quaternion);}
   else if(derby){
    from='pitch';
    const thrown=s.struck!==Infinity,u=thrown?clamp01((now-s.windAt)/(s.struck-s.windAt)):0,v=s.start-derby*(1-u);
    ball.visible=thrown&&now>=s.windAt;
    put(p,a,0,(s.base+1.1)*(1-u)+meet*u+1.1*u*(1-u),v);scale=big;
   }else{
    from='ground';
    put(p,a,0,s.base+(k==='football'?.05+spec.long*.94:k==='soccer'?spec.radius:s.h),s.start);
    if(k==='football')ball.quaternion.copy(upright);
   }
  }else if(keeper?.held){from='keeper';keeper.ball(p,ball.quaternion);}
  else if(age<s.flight.over){
   from='flight';
   const q=flightAt(s,age);
   put(p,a,q.u,q.y,q.v);
   scale=derby?big:1+(big-1)*smooth(clamp01(age/.3));
  }else{
   from='loose';scale=big;
   if(shot!==s.flight||!loose){loose=carryOn(s);shot=s.flight;}
   const l=loose,floor=()=>{const [x,z]=at(a,l.u,l.v);return s.land.heightAt(x,z)+s.radius;};
   l.vy-=G*dt;l.y+=l.vy*dt;l.u+=l.vu*dt;l.v+=l.vv*dt;
   const slow=1-damp(l.drag,dt);l.vu*=slow;l.vv*=slow;
   const ground=floor();
   if(l.y<ground){
    l.y=ground;
    l.vy=l.vy<-.7?-l.vy*spec.bounce:0;l.vu*=l.vy?.78:1-damp(1.6,dt);l.vv*=l.vy?.78:1-damp(1.6,dt);
   }
   put(p,a,l.u,l.y,l.v);
  }
  if(from!==source){
   // Close by, the ball glides from where it was. Further off this is a new one.
   off.copy(last).sub(p);
   if(!source||off.length()>1.6||from==='pitch'){off.set(0,0,0);if(from!=='flight')size=0;}
   source=from;since=now;
  }
  const left=1-smooth(clamp01((now-since)/(from==='flight'?.4:.16)));
  p.addScaledVector(off,left);last.copy(p);
  ball.position.copy(p);
  size+=(1-size)*damp(16,dt);
  ball.scale.setScalar(Math.max(.01,size*scale));
  if(from==='flight'||from==='loose'||from==='pitch'){
   const rate=from==='loose'?-Math.min(14,Math.abs(loose.vv)/s.radius)*Math.sign(-loose.vv||1):TURNS[k]??18;
   across.set(Math.cos(a.yaw),0,-Math.sin(a.yaw));
   ball.quaternion.premultiply(spin.setFromAxisAngle(across,rate*dt));
  }
  if(thrower&&derby){
   const kick=s.struck!==Infinity&&now>=s.windAt?Math.exp(-(now-s.windAt)*9)*.09:0;
   put(thrower.position,a,0,0,s.start-derby-.3-kick);
   thrower.position.y=s.land.heightAt(thrower.position.x,thrower.position.z);thrower.rotation.y=a.yaw;
  }
  if(tee)put(tee.position,a,0,s.base,s.start);
 };
}
