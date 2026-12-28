import {perform} from '../../drivers/performance.js';
const pi=Math.PI;
const mix=(a,b,k)=>a+(b-a)*k;
export function animate(r,p,m,dt){
 const run=p.running?1:0,held=m.owner===p,hoops=m.kind==='basketball',a=p.anim>0?p.action:'';
 const t=a?1-p.anim/p.duration:1;
 const k=a?Math.min(1,(1-t)*2.1):0,follow=Math.sin(t*pi);
 const aim=k&&p.aimAngle!=null?p.aimAngle:p.face;
 const yaw=pi/2-aim,cur=r.root.rotation.y;
 r.root.rotation.y=r.performed?cur+Math.atan2(Math.sin(yaw-cur),Math.cos(yaw-cur))*(1-Math.exp(-19*dt)):yaw;
 const beat=Math.sin(p.stride),bat=p===m.batter,receiver=!!m.bags&&p.t!==m.side&&p.i===1;
 const fall=a==='fall'?Math.min(k*2,1,t*6):0,shoot=a==='shoot',over=a==='swing'&&p.overhead;
 const jump=shoot||over?Math.max(0,2.58*(t*.54+.075)-4.905*(t*.54+.075)**2):0;
 const crouch=receiver?.34:bat?.1:held?.06:.035;
 const twist=bat&&!run?.77:0;
 r.hips.position.y=r.stand-crouch-.54*fall+run*.066*Math.abs(beat)+jump+.012*Math.sin(4*m.time+p.i);
 r.hips.rotation.set(-fall*1.4,run*beat*.11,0);
 r.chest.rotation.set(.08+.16*run+receiver*.28+follow*k*.18,twist+run*beat*-.22,0);
 if(a==='swing')r.chest.rotation.y+=k*(.2-1.62*follow);
 if(a==='throw')r.chest.rotation.y+=k*(.34-1.2*follow);
 r.face.rotation.set(-.1-.1*run,-r.chest.rotation.y*.64,0);
 for(let i=0;i<2;i++){
  const s=i?1:-1,{arm,hand,leg,shin}=r.limbs[i],step=run*s*beat;
  let hip=-.2-crouch*1.92-step*.78,knee=.38+crouch*3.24+run*Math.max(0,s*Math.cos(p.stride))*.84;
  let lift=-.15+.57*step,bend=-.36-run*.83,spread=.23,turn=0;
  if(held&&m.kind!=='soccer'){
   lift=hoops&&i?-.82+m.ball.z*.49:-.78;bend=hoops&&i?-.34:-.88;turn=-s*.36;
  }
  if(bat&&['windup','pitch'].includes(m.phase)){lift=-.93;bend=-1.59;turn=.45-s*.4;}
  if(a==='kick'&&i){hip=mix(hip,-1.39+.95*t,k);knee=mix(knee,.08,k);}
  if(shoot||over&&i){lift=mix(lift,-2.91+.66*t,k);bend=mix(bend,-.23,k);turn=-s*.08;}
  if(a==='throw'&&i){lift=mix(lift,-2.23+1.8*t,k);bend=mix(bend,-.19,k);spread=.43;}
  if(a==='swing'&&!over&&(i||bat)){lift=mix(lift,-1.24,k);turn=k*(.24-1.08*follow)-s*.19;bend=-.35;}
  if(a==='reach'||a==='catch'||receiver){lift=mix(lift,-1.29,receiver?1:k);bend=-.25;spread=.14;}
  leg.rotation.set(hip,0,s*(.12+crouch*.4));shin.rotation.set(knee,0,0);
  arm.rotation.set(lift,turn,s*spread,'YXZ');hand.rotation.set(bend,0,0);
 }
 r.grip.rotation.set(bat&&a!=='swing'?-.24:-.23,0,bat?.36:.15);
 perform(r,{weight:k,shoot:shoot?k:0,impact:k*follow,air:jump>0},m.time,dt,false,!!fall,run,false);
}
