import {clamp,dir,team,move,steer,pose,place,separate,nearest,gap,launch,fly,finish,
  players,carry,wait,point,say,aimPass} from './engine.js';

export function field(m){
 const hoops=m.kind==='basketball';
 const w=m.w=hoops?7.5:(m.site.pitchWidth??29),h=m.h=hoops?(m.site.rim??13.56)+.44:(m.site.goal??46);
 const period=hoops?60:90,rounds=hoops?4:2;
 players(m,hoops?5:11);
 const shape=hoops?[[0,0],[-.72,.27],[.72,.27],[-.45,.58],[.45,.58]]:
  [[0,0],[-.68,.26],[.68,.26],[-.32,-.12],[.32,-.12],[0,-.31],[-.7,-.5],[.7,-.5],[-.25,-.66],[.25,-.66],[0,-.93]];
 let round=1,clock=period,shot=24,steal=0,extra=false,penalties=false,kicks=0;
 m.period=()=>penalties?'Shootout '+(1+Math.floor(kicks/2)):(extra?'OT':(hoops?
   'Q':'Half ')+round)+'   '+Math.floor(Math.ceil(clock)/60)+':'+String(Math.ceil(clock)%60).padStart(2,
   '0')+(hoops?'    SC '+Math.ceil(shot):'');
 function receive(p){
  const change=m.side!==p.t;
  if(change)shot=24;
  m.side=p.t;steal=.68;
  carry(m,p,hoops?1:.21);
  m.user=p.t?nearest(hoops?team(m,0):team(m,0).slice(0,10),p):p;
  if(change)m.turns++;
 }
 function start(t,deep=false){
  m.flight=null;m.phase='live';steal=.6;shot=24;
  for(const p of m.players){
   const [X,Y]=shape[p.i],d=dir(p.t);
   let y=Y;
   if(p.t===t)y=deep?Y-.55:Math.min(0,Y);
   else y=Math.max(-.95,Math.min(-.17,Y-.43));
   place(p,X*w,d*clamp(y,-.94,.94)*h);
  }
  receive(team(m,t)[0]);
 }
 function penalty(){
  m.phase='penalty';m.side=kicks%2;m.flight=null;m.wind=0;m.due=m.side?m.time+1.35:null;
  const d=dir(m.side);
  for(const p of m.players)place(p,(p.i-5)*2.5,-d*(p.t?5:8));
  const p=team(m,m.side)[kicks>>1&7],g=team(m,1-m.side)[10];
  place(p,0,d*(h-11));place(g,0,d*(h-.4));
  carry(m,p,.2);m.user=p.t?g:p;
 }
 function endPeriod(){
  if(round<rounds){
   round++;clock=period;
   wait(m,hoops?'End of quarter':'Half time',()=>start((round-1)%2));
  }else if(m.score[0]!==m.score[1])finish(m,Number(m.score[1]>m.score[0]));
  else if(hoops){
   extra=true;clock=30;wait(m,'Overtime',()=>start(round++%2));
  }else{penalties=true;kicks=0;wait(m,'Level • penalty shootout',penalty);}
 }
 function penaltyTick(c,dt){
  const t=m.side,g=team(m,1-t)[10],d=dir(t);
  m.wind+=dt;
  if(t)steerKeeper(g,c,dt);
  if(!m.flight){
   if(!t&&m.wind>5||!t&&c.a||t&&m.wind>1.35){
    const x=t?(m.random()-.5)*7:c.x*2.92;
    pose(m.owner,'kick');launch(m,x,d*h,1,.49,.35,'penalty');m.owner=null;
    if(!t)g.dive=(Math.floor(m.random()*3)-1)*2.9;
   }
  }else{
   if(!t)move(g,g.dive,g.y,5.7,dt);
   if(fly(m,dt)){
    const good=Math.abs(g.x-m.ball.x)>1.15;
    if(good)m.score[t]++;
    kicks++;m.won=good?t:1-t;
    wait(m,good?'Goal!':'Saved!',()=>{
     if(kicks>=10&&kicks%2===0&&m.score[0]!==m.score[1])finish(m,Number(m.score[1]>m.score[0]));
     else penalty();
    });
   }
  }
 }
 function steerKeeper(g,c,dt){g.x=clamp(g.x+dt*c.x*7,-3.5,3.5);}
 function pass(q){
  const p=m.owner,dist=gap(p,q);
  pose(p,hoops?'throw':'kick');m.owner=null;m.passes++;
  launch(m,q.x,q.y,hoops?1.35:.18,Math.max(.22,dist/(hoops?16:22)),hoops?.5:.26,'pass',q);
 }
 function shoot(p,c,pressure){
  const t=p.t,d=dir(t),y=d*(h-(hoops?.44:0)),dist=Math.hypot(y-p.y,p.x);
  const x=hoops?0:t?(m.random()-.5)*6.8:c.x*3.05;
  const prob=hoops?clamp(1.1-dist*.078-pressure*.23,.045,.96):clamp(1.2-dist*.022-pressure*.13,.03,.96);
  const miss=m.random()>prob;
  const error=hoops?(miss?.12+m.random()*.34:m.random()*.1):miss?4.4:0;
  const end=x+error*(m.random()>.5?1:-1);
  pose(p,hoops?'shoot':'kick',.62);m.owner=null;m.shots++;
  launch(m,end,y,hoops?3.05:1.05,hoops?.55+dist*.052:.25+dist*.034,hoops?1.48:.77,'shot');
  m.flight.value=hoops?(dist>=6.75?3:2):1;
  if(!hoops)team(m,1-t)[10].dive=clamp(x+(m.random()-.5)*7,-3.3,3.3);
 }
 function flight(dt){
  const f=m.flight,t=m.side,def=team(m,1-t);
  if(f.kind==='pass'&&f.age>.1&&m.ball.z<2.15){
   const cut=nearest(def,m.ball);
   if(gap(cut,m.ball)<(hoops?.73:1.05)){
    m.flight=null;receive(cut);pose(cut,'catch');say(m,'Intercepted');return;
   }
  }
  if(!fly(m,dt))return;
  if(f.kind==='pass'){receive(f.to);pose(f.to,'catch');return;}
  if(f.kind==='rebound'){
   const q=nearest(m.players,m.ball);
   receive(q);shot=q.t===t?14:24;pose(q,'catch');say(m,'Rebound');return;
  }
  const good=hoops?Math.abs(f.x)+f.radius<.229&&f.vz<0&&f.z>3:
   Math.abs(f.x)+f.radius<3.66&&f.z+f.radius<2.44&&Math.abs(f.x-def[10].x)>1.2;
  if(good){
   point(m,t,f.value,'');
   wait(m,hoops?f.value===3?'Three pointer!':'Basket!':'Goal!',()=>start(1-t,hoops));
  }else if(hoops){
   const back=Math.min(4,Math.abs(f.vy)*.37),up=-f.vz*.34;
   const time=(up+Math.sqrt(up*up+2*9.81*1.55))/9.81;
   launch(m,f.x+Math.sign(f.x)*time*1.6,f.y-dir(t)*time*back,1.5,time,0,'rebound');
  }else{
   say(m,Math.abs(f.x)<3.6?'Saved!':'Goal kick');receive(def[10]);pose(def[10],'catch');
  }
 }
 function tick(c,dt){
  if(penalties){penaltyTick(c,dt);return;}
  clock=Math.max(0,clock-dt);steal-=dt;
  if(!clock&&!m.flight){endPeriod();return;}
  if(hoops&&!m.flight&&(shot=Math.max(0,shot-dt))<=0){
   wait(m,'Shot clock violation',()=>start(1-m.side));return;
  }
  const t=m.side,d=dir(t),p=m.owner,q=p||m.ball,def=team(m,1-t),off=team(m,t);
  const markers=hoops?def:def.slice(0,10),closest=nearest(markers,q);
  if(t&&c.b)m.user=nearest(markers.filter(a=>a!==m.user),q);
  const speed=hoops?6.4:9;
  for(const a of m.players){
   const [sx,sy]=shape[a.i],keep=!hoops&&a.i===10;
   if(a===m.user){
    steer(a,c,speed*(c.fHeld?1.3:1),dt,w-.25,h-.3);
   }else if(keep&&p!==a){
    const dive=m.flight?.kind==='shot'&&a.t!==t;
    move(a,dive?a.dive:clamp(q.x*.19,-2.7,2.7),-dir(a.t)*(h-.85),dive?5.5:4,dt);
   }else if(a===p){
    const destX=hoops?1.95*Math.sin(m.time*1.8):6.7*Math.sin(m.time*.9);
    move(a,destX,d*(h-1),speed*.97,dt);
   }else if(a===m.flight?.to)move(a,m.flight.x,m.flight.y,speed,dt);
   else if(a.t===t){
    const xx=sx*w+Math.sin(m.time+a.i)*w*.13;
    const yy=clamp(q.y+d*(sy+.05)*h,-h*.85,h*.85);
    move(a,xx,yy,speed*.8,dt);
   }else if(a===closest){
    move(a,q.x,q.y+d*.45,speed*.91,dt);
   }else{
    const mark=off[a.i];
    move(a,mark.x*.83,clamp(mark.y+d*(hoops?1.5:4.2),-h*.91,h*.91),speed*.79,dt);
   }
  }
  separate(m.players,hoops?1.17:1.32);
  for(const a of m.players){a.x=clamp(a.x,-w,w);a.y=clamp(a.y,-h,h);}
  if(m.flight){flight(dt);return;}
  m.held+=dt;
  const dist=gap(p,closest),near=hoops?1.85:2.6;
  const pressure=clamp(1.7-dist/near,0,1);
  const beat=(m.time%.92)-.46,cs=Math.cos(p.face),sn=Math.sin(p.face);
  Object.assign(m.ball,{x:p.x+.46*cs-.43*sn,y:p.y+.46*sn+.43*cs,z:hoops?1.16-4.905*beat*beat:.12});
  if(t&&c.a&&steal<=0){
   pose(m.user,'reach');steal=1.02;
   if(gap(m.user,p)<near*1.12&&m.random()<.48){say(m,hoops?'Steal':'Tackle');receive(m.user);return;}
  }
  if(steal<=0&&dist<near*.74&&m.held>.55&&closest!==m.user){
   steal=.74;
   if(m.random()<.32){receive(closest);say(m,hoops?'Steal':'Tackle');return;}
  }
  if(!t){
   if(c.b)pass(aimPass(p,off,{x:c.x,y:c.y||(!c.x?-1:0)}));
   else if(c.a)shoot(p,c,pressure);
  }else{
   const left=h-p.y;
   if((left<(hoops?6.2:19)||clock<.4||shot<.45)&&m.held>.22)shoot(p,c,pressure);
   else if(m.held>(p.i===10?.35:dist<near?.44:2.2)){
    const options=off.filter(a=>a!==p&&(hoops||a.i!==10));
    const value=a=>a.y+Math.min(6,gap(nearest(def,a),a))*1.7-Math.abs(a.x)*.25;
    const best=options.sort((a,b)=>value(b)-value(a))[0];
    if(value(best)>value(p)+.8||p.i===10)pass(best);
   }
  }
 }
 start(0);m.step=tick;
 m.help=()=>penalties?(m.side?'Move to save':'Aim left or right   •   @ Shoot'):m.side?
   '@ '+(hoops?'Steal':'Tackle')+'    # Switch    $ Sprint':'@ Shoot    # Pass    $ Sprint';
}
