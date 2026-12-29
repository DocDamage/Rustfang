import {clamp,dir,team,move,steer,pose,place,separate,nearest,gap,launch,fly,finish,
  players,carry,wait,say,aimPass} from './engine.js';

export function gridiron(m){
 const yard=.9144,end=50*yard,h=m.h=60*yard,w=m.w=24.38;
 players(m,11);
 let quarter=1,clock=75,down=1,first,line,elapsed,passed,snapDelay,ot=false;
 m.period=()=> (ot?'OT':'Q'+quarter)+'  '+Math.floor(Math.ceil(clock)/60)+':'+
   String(Math.ceil(clock)%60).padStart(2,'0')+
 '   '+['1st','2nd','3rd','4th'][down-1]+' & '+(Math.abs(first)>=end?'goal':Math.ceil(Math.abs(first-line)/yard-.001));
 function set(t,y,fresh=true){
  if(clock<=0){
   if(quarter>=4&&m.score[0]!==m.score[1]){finish(m,Number(m.score[1]>m.score[0]));return;}
   if(quarter===2){t=1;y=-25*yard;fresh=true;}
   quarter++;ot=quarter>4;clock=ot?45:75;
  }
  const d=dir(t);
  m.side=t;m.phase='snap';line=clamp(y,-end+.3,end-.3);
  if(fresh){down=1;first=d*Math.min(end,d*line+10*yard);}
  m.line=line;m.first=first;m.down=down;elapsed=0;passed=false;snapDelay=1+m.random();
  m.due=t&&down===4?m.time+snapDelay:null;
  const offense=[[0,-4],[-4,0],[-2,0],[0,0],[2,0],[4,0],[-19,-.3],[18,-.3],[8,-.5],[-9,-1.2],[-2,-7]];
  const defense=[[0,6],[-4,1.4],[-1.4,1.4],[1.4,1.4],[4,1.4],[-7,4],[-18,5],[18,5],[8,6],[-8,13],[7,14]];
  for(const p of m.players){
   const [x,v]=(p.t===t?offense:defense)[p.i];
   place(p,x,clamp(line+d*v,-h+1,h-1));p.face=dir(p.t)*Math.PI/2;
  }
  carry(m,team(m,t)[0],1);
  m.user=team(m,0)[0];
 }
 function change(y,reason){
  m.won??=1-m.side;m.turns++;wait(m,reason,()=>set(1-m.side,y));
 }
 function stop(y,msg){
  const d=dir(m.side);
  if(y*d<=-end){m.score[1-m.side]+=2;change(-d*-25*yard,'Safety • 2');}
  else if(y*d>=end){
   m.score[m.side]+=7;m.shots++;m.won=m.side;
   wait(m,'Touchdown + PAT',()=>set(1-m.side,d*25*yard),1.7);
  }else if((y-first)*d>=0){m.won=m.side;wait(m,'First down!',()=>set(m.side,y));}
  else if(down===4)change(y,'Turnover on downs');
  else{down++;wait(m,msg,()=>set(m.side,y,false));}
 }
 function kick(){
  const d=dir(m.side),range=h-line*d,fg=range<=54;
  const y=fg?d*h:clamp(line+d*39,-end+1,end-1);
  const x=fg?(m.random()-.5)*range*.145:0;
  pose(m.owner,'kick');m.owner=null;m.shots++;
  launch(m,x,y,fg?5:1,1.7,10,fg?'fg':'punt');
 }
 function throwBall(q){
  const p=m.owner,d=dir(p.t),dist=gap(p,q),time=Math.max(.32,dist/23);
  pose(p,'throw');m.owner=null;passed=true;m.passes++;
  launch(m,q.x,clamp(q.y+d*4*time,-h+1,h-1),1.5,time,dist*.13,'pass',q);
 }
 function tick(c,dt){
  const t=m.side,d=dir(t),o=team(m,t),def=team(m,1-t);
  const targets=o.slice(6),p=m.owner,r=p||m.ball;
  elapsed+=dt;
  if(m.phase==='snap'){
   if(!t&&c.f||t&&down===4&&elapsed>snapDelay){m.phase='live';kick();return;}
   if((t||!c.a)&&elapsed<(t?snapDelay:6))return;
   m.phase='live';elapsed=0;say(m,'Snap',.55);return;
  }
  clock=Math.max(0,clock-dt);
  if(t&&c.b)m.user=nearest(def.filter(a=>a!==m.user),r);
  for(const a of m.players){
   if(a===m.user)steer(a,c,c.fHeld?9.8:8.4,dt,w+1,h);
   else if(a===p){
    if(a.i===0&&!passed&&elapsed<2.1)move(a,Math.sin(m.time)*4,line-d*5,5.6,dt);
    else move(a,Math.sin(m.time*.9)*8,d*end,8.65,dt);
   }else if(a===m.flight?.to)move(a,m.flight.x,m.flight.y,9.5,dt);
   else if(a.t===t){
    if(a.i<6)move(a,a.anchor.x,line+d*1.1,4,dt);
    else move(a,a.anchor.x*Math.cos(elapsed*(.16+a.i*.012)),d*(end+3),a.i===10?6.8:8.2,dt);
   }else{
    const chase=passed||!p||a.i<=5||(r.y-line)*d>=0;
    const goal=chase?r:o[a.i];
    const blocked=a.i>=1&&a.i<=4&&gap(nearest(o.slice(1,6),a),a)<2&&elapsed<2.2;
    move(a,goal.x,goal.y+(chase?0:2*d),blocked?1.1:chase?8.25:7.35,dt);
   }
  }
  separate(m.players,.92);
  if(m.flight){
   const f=m.flight;
   if(!fly(m,dt))return;
   if(f.kind==='fg'){
    if(Math.abs(f.x)+f.radius<2.82&&f.z-f.radius>(m.site.bar??3.11)){m.score[t]+=3;m.won=t;
    change(d*25*yard,'Field goal!');}
    else change(line,'Wide • missed kick');
   }else if(f.kind==='punt')change(f.y,'Punt');
   else{
    const pick=nearest(def,f);
    if(gap(pick,f)<1.35&&gap(pick,f)<gap(f.to,f)+.7){pose(pick,'catch');change(f.y,'Intercepted!');}
    else if(gap(f.to,f)>2.5)stop(line,'Incomplete');
    else{
     carry(m,f.to,1);pose(f.to,'catch');if(!t)m.user=f.to;
     say(m,'Complete');if(d*f.to.y>=end)stop(f.to.y,'');
    }
   }
   return;
  }
  Object.assign(m.ball,{x:p.x,y:p.y,z:1.22});
  const marker=nearest(def,p),dist=gap(marker,p);
  if(d*p.y>=end||Math.abs(p.x)>=w||elapsed>15){
   stop(p.y,Math.abs(p.x)>=w?'Out of bounds':'Whistle');return;
  }
  if(dist<1.11||t&&c.a&&gap(m.user,p)<2.65){
   pose(marker,'reach');pose(p,'fall',1.1);stop(p.y,d*(p.y-line)<0?'Sacked':'Tackle');return;
  }
  if(!passed&&(p.y-line)*d<=0){
   if(!t&&c.a)throwBall(aimPass(p,targets,{x:c.x,y:c.y||(!c.x?-1:0)}));
   else if(!t&&c.b){
    const back=o[10];carry(m,back,1);m.user=back;passed=true;say(m,'Run play');
   }else if(t&&elapsed>1.45&&elapsed<2.1&&(dist<2.5||elapsed>1.92)){
    const value=a=>gap(nearest(def,a),a)+a.y*d*.21;
    throwBall(targets.sort((a,b)=>value(b)-value(a))[0]);
   }
  }
 }
 set(0,25*yard);m.step=tick;
 m.help=()=>m.phase==='snap'?(m.side?'Defense   •   Watch the snap':'@ Snap    $ '+(h+line<=54?'Field goal':'Punt')):
  m.side?'@ Tackle    # Switch    $ Sprint':passed?
    'Run for the end zone    $ Sprint':'@ Pass    # Hand off    $ Sprint';
}
