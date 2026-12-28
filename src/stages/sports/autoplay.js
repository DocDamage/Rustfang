// Home-side controller for grandstand games and integration tests. Only supplies ordinary movement and button inputs.
import {ACT,createCommand} from '../../core/input/actions.js';
export function controller(m,t){
 const cmd=createCommand(),p=m.user,b=m.ball,s=m.kind;
 function towards(q){
  const dx=q.x-p.x,dy=q.y-p.y,d=Math.max(.2,Math.hypot(dx,dy));
  cmd.moveX=dx/d;cmd.moveY=-dy/d;
 }
 function hit(key){cmd.pressed|=key;}
 if(m.wait>0||m.final)return cmd;
 if(s==='basketball'||s==='soccer'){
  if(m.phase==='penalty'){cmd.moveX=1;if(m.wind>.45)hit(ACT.transform);}
  else if(!m.side){
   towards({x:Math.sin(t/60)*2,y:-m.h});
   if(m.h+p.y<(s==='basketball'?5:15)||t>0&&t%281===0)hit(ACT.transform);
   else if(t>0&&t%173===0)hit(ACT.shield);
  }else{towards(b);if(t%22===0)hit(ACT.transform);}
 }else if(s==='football'){
  if(m.side){towards(b);if(t%18===0)hit(ACT.transform);}
  else if(m.phase==='snap'){if(t%52===0)hit(m.line< -7?ACT.super:ACT.transform);}
  else{cmd.moveY=1;cmd.moveX=.35*Math.sin(m.time);if(t%83===0)hit(ACT.transform);}
 }else if(s==='tennis'||s==='pickleball'){
  if(m.phase==='serve'){if(t%42===0)hit(ACT.transform);}
  else if(!m.side){
   if(p!==m.receiver)hit(ACT.super);
   towards(m.target);
   if(Math.hypot(p.x-b.x,p.y-b.y)<1.65)cmd.held=ACT.transform;
  }
 }else if(m.phase==='windup'&&m.side&&t%54===0)hit(ACT.transform);
 else if(m.phase==='pitch'&&!m.side&&m.flight.time-m.flight.age<.073)hit(ACT.transform);
 else if(m.phase==='relay'&&m.side)hit(ACT.transform);
 return cmd;
}
