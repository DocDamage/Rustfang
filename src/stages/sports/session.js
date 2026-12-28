import {boxOffice} from './box-office.js';
import {controller} from './autoplay.js';
import {createTeamMatch,tickTeam} from './matches/match.js';
import {ACT,createCommand} from '../../core/input/actions.js';
import {recall,remember} from '../../core/storage.js';
import {follow,react,ready,strike} from './acts.js';
import {at,local} from './grounds.js';

const games={
 basketball:['Free throws',.12,0xff7326],soccer:['Penalty kicks',.11,0xfff4df],
 football:['Field goals',.14,0xbd5930],tennis:['Serve placement',.055,0xd2ff32],
 pickleball:['Deep serves',.06,0xfaff63],baseball:['Home run derby',.09,0xfffbea],
 softball:['Home run derby',.095,0xffff52]
};
function find(fields,body,land){
 let best=Infinity,result=null;
 for(const a of fields){
  if(Math.abs(a.x-body.x)>115||Math.abs(a.z-body.z)>115)continue;
  if(a.host?.ruin?.down||a.goals?.[0].ruin?.down)continue;
  const [u,v]=local(a,body.x,body.z);
  const w=a.outer||a.w||({basketball:8,football:28,soccer:31,tennis:7,pickleball:4}[a.sport]??38);
  const d=a.outer||a.d||({basketball:14,football:60,soccer:52,tennis:16,pickleball:8}[a.sport]??54);
  if(a.outer?Math.hypot(u,v)>a.outer+2:Math.abs(u)>w+1||Math.abs(v)>d+1)continue;
  if(Math.abs(body.y-land.heightAt(body.x,body.z))>5)continue;
  const dist=Math.hypot(u,v);
  if(dist<best){best=dist;result=a;}
 }
 return result;
}
function prepare(s,land){
 const a=s.here,k=a.sport,side=s.tries%2?-1:1;
 let start,end,h=1.1,H=0,span=5,offset=0,peak=2,depth=4;
 if(k==='basketball'){
  end=-(a.rim??13.56);start=end+4.6;h=1.95;H=3.05;peak=1.75;span=.52;depth=.62;
 }else if(k==='football'){
  end=-(a.goal??54.86);start=end+25+s.tries*5;h=.16;H=6.3;peak=5;span=9;depth=8;
 }else if(k==='soccer'){
  end=-(a.goal??46);start=end+11;h=.12;H=1.32;peak=.75;offset=side*2.35;depth=3.2;
 }else if(k==='tennis'||k==='pickleball'){
  const small=k==='pickleball';
  start=small?6.7:11.88;end=small?-5:-4;h=small?.87:2.6;peak=small?1.24:.83;
  span=small?4:5;depth=small?5:8;offset=side*(small?1.52:2.05);
 }else{
  start=a.plate??0;end=start-(a.major?117:k==='softball'?54:a.name?72:90);
  peak=(start-end)*.18;H=6;span=(start-end)*1.2;depth=30;
 }
 const [x,z]=at(a,0,start),[X,Z]=at(a,0,end);
 const base=land.heightAt(x,z),goal=land.heightAt(X,Z);
 const [label,radius,color]=games[k];
 Object.assign(s,{start,end,base,goal,h,H,span,offset,peak,depth,label,radius,color,
  phase:'aim',timer:0,meter:-1,aim:0,ball:{u:0,v:start,y:base+h},result:'',flight:null,struck:Infinity});
 ready(s);
}
// The driver winds up first. The ball leaves when that move reaches it.
function windup(s){
 const wait=strike(s);
 s.phase='windup';s.windAt=s.clock;s.struck=s.clock+wait;
}
function launch(s){
 const k=s.here.sport,dx=s.aim*s.span,error=s.meter,wide=Math.abs(dx);
 let distance=s.start-s.end,height=s.H,good=false,reason='';
 if(k==='basketball'){
  distance+=error*s.depth;
  good=Math.hypot(dx,error*s.depth)<.13;reason=good?'Swish!':wide>.13?'Off line':error<0?'Short':'Long';
 }else if(k==='football'){
  height+=error*s.depth;
  good=wide<2.68&&height>(s.here.bar??3.11);
  reason=good?'Through the uprights':wide>=2.68?'Wide':'Under the bar';
 }else if(k==='soccer'){
  height+=error*s.depth;
  good=wide<3.55&&wide>1.05&&height>.1&&height<2.33;
  reason=good?'Goal!':wide<=1.05?'Saved':wide>=3.55?'Wide':height<.1?'Short':'Over the bar';
 }else if(k==='tennis'||k==='pickleball'){
  distance+=error*s.depth;
  const small=k==='pickleball',landing=distance-s.start,t=s.start/distance;
  const net=s.h*(1-t)+4*s.peak*t*(1-t);
  good=dx*s.offset>0&&wide<(small?3.05:4.115)&&landing>(small?2.13:0)&&landing<(small?6.7:6.4)&&net>(small?.91:1);
  reason=good?'Ace!':net<=(small?.91:1)?'Net':'Fault';
 }else{
  height-=Math.abs(error)*s.depth;
  good=height>2.5&&wide<distance*.74;
  reason=good?'Home run!':wide>=distance*.74?'Foul ball':'Warning track';
 }
 // Solve a ballistic arc with fixed gravity, then sample in simulation time.
 const duration=Math.sqrt(8*s.peak/9.81);
 Object.assign(s,{phase:'flight',timer:s.clock-s.struck,
  flight:{distance,height,dx,duration,good,reason,over:reason==='Net'?duration*s.start/distance:duration}});
 follow(s,good);
}
/** Where the ball is `age` seconds into its flight. */
export function flightAt(s,age){
 const {duration,distance,dx,height}=s.flight,t=Math.min(1,Math.max(0,age/duration));
 return {u:dx*t,v:s.start-distance*t,y:(s.base+s.h)*(1-t)+(s.goal+height)*t+4*s.peak*t*(1-t)};
}
function fly(s,dt){
 const {duration,over,good,reason}=s.flight;
 s.timer+=dt;
 const t=Math.min(1,s.timer/duration);
 s.ball=flightAt(s,s.timer);
 if(s.timer<over&&s.ball.y>=(s.base*(1-t)+s.goal*t))return;
 s.ball.y=Math.max(s.goal+s.radius,s.ball.y);
 s.flight.over=Math.min(over,s.timer);
 s.result=reason;s.timer=0;s.phase='result';
 s.crowdCue={at:s.clock,side:good?0:1,force:good?1:.62};
 react(s,good);s.tries++;
 if(good)s.score++;
 if(s.tries===5&&s.score>s.best){
  s.best=s.score;remember(s.key,s.best);
 }
}
export function sportsSession(p){
 if(!p.sports?.length)return null;
 const blank=createCommand(),land=p.colliders.land;
 const desk=boxOffice(p);
 const s={tick,desk,here:null,active:false,match:null,clock:0,land};
 function beginMatch(f,watching=false){
  f.body.vx=f.body.vz=0;
  s.active=true;s.phase='team';
  s.match=createTeamMatch(s.here,Math.floor(Math.random()*4294967296));
  Object.assign(s.match,{watching,seat:0,autoTick:0});
  s.problem=null;s.match.loading=typeof document!=="undefined";
  const site=s.here,offset=s.match.bags?site.plate??0:0;
  s.match.ground=(x,y)=>land.heightAt(...at(site,x,y+offset))+(site.name?.065:0);
 }
 function leave(){s.active=false;s.match=null;s.crowdCue=null;s.phase='';}
 function reset(){
  s.key='rustfang.sports.v1.'+s.here.title+'.'+s.here.sport;
  s.best=Number(recall(s.key))||0;s.score=s.tries=0;s.active=true;
  prepare(s,land);
 }
 function tick(f,cmd,dt,roam){
  const counter=desk.visit(f,roam);
  const a=counter||(roam&&f.alive&&!f.passenger&&!f.riding?find(p.sports,f.body,land):null);
  if(a!==s.here||s.placement!==f?.placement){leave();s.here=a;s.placement=f?.placement;}
  if(!a)return cmd;
  s.who=f;
  const tap=cmd.pressed&ACT.horn;
  if(s.active&&!s.match)s.clock+=dt;
  if(cmd.pressed&ACT.jump&&s.active)leave();
  else if(s.match){
   const m=s.match;
   if(m.final&&cmd.pressed&ACT.taunt)beginMatch(f,m.watching);
   else if(!m.loading){
    if(m.watching&&tap)m.seat=(m.seat+1)%3;
    tickTeam(m,m.watching?controller(m,m.autoTick++):cmd,dt);
   }
  }else if(!s.active&&counter){
   if(desk.near.entry&&desk.has(a)&&cmd.pressed&ACT.taunt)beginMatch(f,true);
   else if(!desk.buy(cmd))return cmd;
   else f.body.vx=f.body.vz=0;
  }else if(!s.active&&cmd.pressed&ACT.taunt)beginMatch(f);
  else if(!s.active){
   if(!tap)return cmd;
   f.body.vx=f.body.vz=0;reset();
  }
  else if(s.phase==='result'){
   if(s.tries===5){if(tap)reset();}
   else if((s.timer+=dt)>s.pause||tap&&s.timer>.5)prepare(s,land);
  }else if(s.phase==='windup'){if(s.clock>=s.struck)launch(s);}
  else if(s.phase==='flight')fly(s,dt);
  else if(tap){
   if(s.phase==='aim'){s.aim=s.meter;s.phase='power';s.timer=0;s.meter=-1;}
   else windup(s);
  }else{
   s.timer+=dt;
   s.meter=-Math.cos(s.timer*(2.25+.22*s.tries+(s.phase==='power'?.32:0)));
  }
  blank.aimYaw=cmd.aimYaw;blank.aimPitch=cmd.aimPitch;
  return blank;
 }
 return s;
}
