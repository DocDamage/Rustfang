import {bounce as reflect,clamp,dir,team,move,steer,pose,place,nearest,gap,launch,fly,
  finish,players,carry,wait,say} from './engine.js';

export function doubles(m){
 const small=m.kind==='pickleball',w=m.w=small?3.05:5.485,h=m.h=small?6.705:11.885;
 const net=small?.91:.914,box=small?2.13:6.4,speed=small?5:7.8;
 players(m,2);
 let server=0,service=0,attempt=0,turn=0,rally=0,bounce=false,age=0,side=1,delay,serve=false;
 let points=[0,0],games=[0,0],sets=[0,0],breaker=false,firstServer=0;
 const rotate=[0,0],right=[0,0];
 function nextServer(){
  if(small){
   if(service===0)service=1;
   else{service=0;server=1-server;}
  }else{
   rotate[server]^=1;server=1-server;
  }
 }
 if(small)service=1;
 function tennisScore(){
  if(breaker)return 'TB '+points.join('–');
  if(Math.min(...points)>=3)return points[0]===points[1]?'Deuce':points[0]>points[1]?'Adv home':'Adv away';
  return points.map(n=>[0,15,30,40][n]).join('–');
 }
 m.period=()=>small?'Games '+sets.join('–')+'    Server '+(service+1):
  'Sets '+sets.join('–')+'   Games '+games.join('–')+'   '+tennisScore();
 function setup(){
  turn=server;rally=0;age=0;delay=.83+m.random()*.7;
  // In pickleball the same server changes courts after winning a rally.
  side=small?(rotate[server]===right[server]?1:-1):((points[0]+points[1])%2?-1:1);
  side*=server?-1:1;
  const x=side*w*.5,sign=dir(server);
  const idx=rotate[server];
  const p=team(m,server)[idx],partner=team(m,server)[1-idx];
  const receiver=small?right[1-server]^(side*sign>0?1:0):side>0?0:1;
  const receive=team(m,1-server)[receiver],front=team(m,1-server)[1-receiver];
  place(p,x,-sign*(h+.42));place(partner,-x,-sign*(small?h-.4:h*.32));
  place(receive,-x,sign*(h-.62));place(front,x,sign*(small?box+.6:h*.33));
  m.due=server?m.time+delay:null;
  m.user=server?receive:p;m.phase='serve';m.side=server;
  carry(m,p,1);m.flight=null;m.target={x:-x,y:sign*(small?4.4:4)};
 }
 function award(t,reason){
  m.crowdCue={at:m.crowdTime,side:t,force:.84};
  m.flight=null;attempt=0;m.won=t;
  let done=false;
  if(small){
   if(t===server){points[t]++;right[t]^=1;}
   else{
    nextServer();reason+=service?' • second server':' • side out';
    rotate[server]=service?(rotate[server]^1):right[server];
   }
   done=points[t]>=11&&points[t]-points[1-t]>=2;
  }else{
   points[t]++;
   if(points[t]>=(breaker?7:4)&&points[t]-points[1-t]>=2){
    games[t]++;points=[0,0];reason='Game • '+(t?'Visitors':'Home');
    done=breaker||games[t]>=6&&games[t]-games[1-t]>=2;
    nextServer();
    if(!done&&Math.min(...games)===6){breaker=true;firstServer=server;}
   }else if(breaker&&(points[0]+points[1])%2)nextServer();
  }
  if(done){
   sets[t]++;games=[0,0];points=[0,0];
   if(breaker)server=1-firstServer;
   breaker=false;
   if(small){server=(sets[0]+sets[1])%2;service=1;rotate.fill(0);right.fill(0);}
   reason=small?'Game won':'Set won';
   if(sets[t]===2){m.score=[...sets];finish(m,t);return;}
  }
  m.score=[...(small?points:games)];
  wait(m,reason,setup);
 }
 function fault(){
  if(!small&&!attempt){attempt=1;m.flight=null;wait(m,'Fault • second serve',setup);return;}
  award(1-turn,small?'Service fault':'Double fault');
 }
 function strike(p,c,lob=false){
  const d=dir(p.t),ai=p.t===1;
  serve=m.phase==='serve';
  if(!serve&&small&&!bounce&&Math.abs(p.y)<=box){award(1-p.t,'Kitchen violation');return;}
  const aim=ai?(m.random()<.5?-1:1)*(.42+m.random()*.55):c.x*.82;
  const depth=ai?m.random()*.98:-c.y*.78;
  let x=w*aim*.9,y=d*h*clamp(.67+.28*depth,.3,.96);
  if(serve){
   x=clamp(-side*w*.49+aim*w*.42,-w*.95,w*.95);
   y=d*(small?4.4+depth*1.6:4+depth*1.9);
  }
  // Long exchanges and reaching at full stretch increase lateral dispersion.
  const reach=serve?0:gap(p,m.ball)/(small?1.4:1.95);
  const err=(ai?.23:.09)+Math.min(1.65,rally*.087)+reach*(ai?.34:.19);
  x+=(m.random()-.5)*w*err*2;
  y+=(m.random()-.5)*h*err;
  if(serve)Object.assign(m.ball,{x:p.x,y:p.y,z:small?.69:2.45});
  const dist=gap(m.ball,{x,y}),time=Math.max(.5,dist/(small?12:20))*(lob?1.62:1);
  p.overhead=serve&&!small;pose(p,'swing');launch(m,x,y,.05,time,lob?3.7:small?1.04:serve?.92:1.18,'rally');
  turn=p.t;m.side=1-turn;m.owner=null;m.phase='rally';bounce=false;m.shots++;rally++;
  m.target={x,y};
  const receivers=team(m,m.side);
  m.receiver=nearest(receivers,m.target);
  // Stay on your side in doubles. Your partner plays their own returns.
  m.reaction=.09+m.random()*.2+Math.min(.27,rally*.02);
 }
 function tick(c,dt){
  age+=dt;
  if(m.phase==='serve'){
   if(server)steer(m.user,c,speed,dt,w+1,h+1);
   if(server&&age>=delay||!server&&(c.a||c.b||age>6))strike(m.owner,c,c.b);
   return;
  }
  const f=m.flight,b=m.ball,y0=b.y;
  const end=fly(m,dt);
  if(y0*b.y<=0&&b.z-f.radius<net){if(serve)fault();else award(1-turn,'Net');return;}
  if(c.f)m.user=team(m,0)[1-m.user.i];
  const must=serve||small&&rally===2;
  for(const a of m.players){
   const d=dir(a.t);
   if(a===m.user)steer(a,c,speed,dt,w+1.6,h+2.8);
   else if(a===m.receiver){
    if(f.age>m.reaction||bounce)move(a,m.target.x,m.target.y,speed*(a.t?.85:1),dt);
   }else move(a,Math.sign(a.anchor.x)*w*.47,-d*(a.i===0?h*.8:small?box+.45:h*.39),speed*.68,dt);
   a.y=-d*clamp(-d*a.y,.35,h+2.8);
  }
  if(end){
   if(bounce){award(turn,'Winner!');return;}
   if(serve&&(Math.abs(b.x)>(small?w:4.115)||b.x*side>=0||(small?Math.abs(b.y)<=box||
     Math.abs(b.y)>h:Math.abs(b.y)>box))){fault();return;}
   if(Math.abs(b.x)>w||Math.abs(b.y)>h){award(1-turn,'Out');return;}
   bounce=true;
   reflect(m,f,small?.51:.72,small?.44:.57);
  }
  if((!must||bounce)&&b.y*dir(turn)>0&&b.z<2.3){
   for(const p of [m.user,...team(m,m.side)]){
    if(p.t!==m.side||gap(p,b)>(small?1.4:1.95))continue;
    if(p===m.user?c.a||c.b||c.aHeld:(bounce||!small&&m.flight.age>.4)&&p===m.receiver){
     strike(p,c,p===m.user?c.b:m.random()<.19);return;
    }
   }
  }
 }
 setup();m.step=tick;
 m.help=()=>m.phase==='serve'?(server?'Receive   •   Move to the bounce':(attempt?
   'Second serve':'Serve')+'    @ Drive    # Lob'):'@ Hit / hold    # Lob    $ Switch'+(small&&
   rally<=2?'    Let it bounce':'');
}
