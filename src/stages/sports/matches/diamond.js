import {clamp,team,move,steer,pose,place,nearest,gap,launch,fly,finish,players,carry,wait,say} from './engine.js';

export function diamond(m){
 const soft=m.kind==='softball',regulation=soft?7:9,base=soft?18.29:27.43,r=base/Math.SQRT2;
 const fence=m.h=soft?54:m.site.major?117:m.site.name?72:90;
 m.w=fence*.74;
 players(m,9);
 const bags=m.bags=[{x:0,y:0},{x:r,y:-r},{x:0,y:-2*r},{x:-r,y:-r},{x:0,y:0}];
 const mound=soft?13.1:18.44;
 const order=[0,0];
 let inning=1,bat=1,outs=0,balls=0,strikes=0,age=0,delay,aiSwing,swung;
 let bases=[null,null,null],batter,pitcher,hit,runGoal,runners,field,backup;
 m.period=()=> (bat?'Top ':'Bot ')+inning+'   '+outs+' out   '+balls+'–'+strikes+'   '+bases.map(a=>a?
   '◆':'◇').join(' ');
 function setup(){
  m.side=bat;m.phase='windup';age=0;delay=1.1+m.random()*.7;swung=false;
  m.due=bat?null:m.time+delay;
  field=team(m,1-bat);pitcher=field[0];
  const spots=[[0,-mound],[0,1.7],[r,-r],[.54*r,-2.04*r],[-r,-r],[-.54*r,-2.04*r],
   [-.47*fence,-.56*fence],[0,-.71*fence],[.47*fence,-.56*fence]];
  for(const p of team(m,bat))p.visible=false;
  field.forEach((a,i)=>{place(a,...spots[i]);a.face=i===1?-Math.PI/2:Math.atan2(-a.y,-a.x);});
  bases.forEach((a,i)=>{if(a)place(a,bags[i+1].x+.75,bags[i+1].y);});
  batter=team(m,bat)[order[bat]];place(batter,-1.02,.1);batter.face=0;
  m.batter=batter;m.user=bat?pitcher:batter;
  carry(m,pitcher,1.36);m.flight=null;m.target=null;
 }
 function advance(reason,out=false){
  m.crowdCue={at:m.crowdTime,side:out?1-bat:bat,force:.8};
  m.won=out?1-bat:bat;
  if(out)outs++;
  balls=strikes=0;order[bat]=(order[bat]+1)%9;
  if(!bat&&inning>=regulation&&m.score[0]>m.score[1]){finish(m,0);return;}
  if(outs>=3){
   if(inning>=regulation&&(bat?m.score[0]>m.score[1]:m.score[0]!==m.score[1])){
    finish(m,Number(m.score[1]>m.score[0]));return;
   }
   if(!bat)inning++;
   bat=1-bat;outs=0;bases=[null,null,null];
   reason+=' • side retired';
  }
  wait(m,reason,setup,1.24);
 }
 function count(strike,foul=false){
  if(strike&&(!foul||strikes<2))strikes++;
  if(!strike)balls++;
  if(balls===4){
   let a=batter;
   for(let j=0;j<3&&a;j++){const q=bases[j];bases[j]=a;a=q;}
   if(a)m.score[bat]++;
   advance('Walk');
  }else if(strikes===3)advance('Strikeout',true);
  else wait(m,foul?'Foul':strike?'Strike':'Ball',setup,.84);
 }
 function pitch(c){
  const ai=!bat,change=ai?m.random()<.28:c.b;
  const dx=ai?(m.random()-.5)*1.18:c.x*.52+(m.random()-.5)*.32;
  const high=ai?.5+m.random()*.8:.94-c.y*.44;
  const zone=Math.abs(dx)<.45&&high>=.52&&high<1.38;
  const speed=change?1.06:.76;
  launch(m,dx,0,high,speed,soft?.49:.12,'pitch');
  Object.assign(m.flight,{zone,change});
  aiSwing=m.random()<(zone?.9:.34)?speed+(m.random()-.58)*(change?.51:.4):Infinity;
  pose(pitcher,soft?'swing':'throw');m.phase='pitch';m.owner=null;m.shots++;
 }
 function contact(error,c,bunt){
  const angle=(bat?(m.random()-.5)*1.37:c.x*.68)+error*2.25;
  const quality=clamp(1-Math.abs(error)*3,0,1);
  const power=bunt?.13:(.38+.83*m.random())*(.49+.51*quality);
  const distance=fence*power,high=bunt?.43:power>.8?14:power>.49?5:1.05;
  const x=Math.sin(angle)*distance,y=-Math.cos(angle)*distance;
  launch(m,x,y,0,.63+distance/(soft?20:29),high,'hit');
  m.crowdCue={at:m.crowdTime,side:bat,force:.64};
  m.phase='field';hit={x,y,angle,distance,high};
  runGoal=power>.86?3:power>.58?2:1;
  runners=[batter,...bases].flatMap((p,i)=>p?[{p,start:i,progress:i}]:[]);
  m.target=hit;
  m.chaser=nearest(field,hit);
  backup=nearest(field.filter(p=>p!==m.chaser),bags[1]);
  m.user=bat?m.chaser:batter;age=0;
 }
 function settle(outRunner,reason){
  const next=[null,null,null];
  let runs=0,limit=4;
  for(const a of runners.slice().reverse()){
   if(a===outRunner)continue;
   const dest=Math.min(limit,Math.max(a.start+1,Math.floor(a.progress+.24)));
   if(dest>=4)runs++;
   else{next[dest-1]=a.p;limit=dest-1;}
  }
  bases=next;
  if(!outRunner||outs<2)m.score[bat]+=runs;
  advance(reason+(runs&&(!outRunner||outs<2)?' • '+runs+' scored':''),!!outRunner);
 }
 function run(dt){
  for(const a of runners){
   const goal=Math.min(4,a.start+runGoal);
   if(a.progress>=goal)continue;
   a.progress=Math.min(goal,a.progress+dt*(soft?.4:.325));
   const i=Math.min(3,Math.floor(a.progress)),q=bags[i+1],p=bags[i],t=a.progress-i;
   move(a.p,p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t,11,dt);
   if(a.progress===4)a.p.visible=false;
  }
 }
 function relay(lead){
  const available=runners.filter(a=>a.progress<Math.min(4,a.start+runGoal));
  if(!available.length){settle(null,'Safe');return;}
  const runner=lead?available.at(-1):available[0],b=Math.floor(runner.progress)+1;
  const dest=bags[b],fielder=nearest(field.filter(a=>a!==m.chaser),dest);
  m.owner=null;pose(m.chaser,'throw');m.passes++;
  launch(m,dest.x,dest.y,1,.12+gap(m.chaser,dest)/(soft?26:33),1.6,'throw',fielder);
  Object.assign(m.flight,{runner,bag:b});m.phase='throw';
 }
 function play(c,dt){
  if(!bat&&c.b)runGoal=Math.min(4,runGoal+1);
  run(dt);age+=dt;
  const p=m.chaser,f=m.flight,b=m.ball;
  if(m.phase==='throw'){
   move(f.to,f.x,f.y,9,dt);
   if(fly(m,dt)){
    const out=f.runner.progress<f.bag&&gap(f.to,f)<2.8;
    pose(f.to,'catch');settle(out?f.runner:null,out?'Out at base':'Safe!');
   }
   return;
  }
  if(m.phase==='relay'){
   if(bat&&(c.a||c.b)||age>(bat?1.35:.24))relay(bat?c.b:m.random()<.37);
   return;
  }
  if(bat&&(c.x||c.y))steer(p,c,10,dt,m.w,fence);
  else move(p,hit.x,hit.y,bat?7.8:7.45,dt);
  move(backup,bags[1].x,bags[1].y,8,dt);
  for(const a of field)if(a!==backup&&a!==p){
   const goal=a.i===3||a.i===5?bags[2]:a.anchor;
   move(a,goal.x,goal.y,7.8,dt);
  }
  if(f&&fly(m,dt)){
   if(Math.abs(hit.angle)>Math.PI/4){count(true,true);return;}
   if(hit.distance>=fence){
    m.score[bat]+=1+bases.filter(Boolean).length;bases=[null,null,null];advance('Home run!');return;
   }
   if(gap(p,b)<1.85&&hit.high>2){
    pose(p,'catch');advance('Fly out',true);return;
   }
  }
  if(!m.flight&&gap(p,b)<1.9){
   pose(p,'catch');carry(m,p,1.1);m.phase='relay';age=0;
  }else if(age>8)settle(null,'Base hit');
 }
 function tick(c,dt){
  if(m.phase==='windup'){
   age+=dt;
   if(!bat&&age>=delay||bat&&(c.a||c.b||age>5))pitch(c);
  }else if(m.phase==='pitch'){
   const f=m.flight;
   if(!swung&&(bat?f.age>=aiSwing:c.a||c.b)){
    swung=true;pose(batter,!bat&&c.b?'bunt':'swing',.53);
    const error=f.age-f.time;
    if(Math.abs(error)<(c.b&&!bat?.26:.185)&&Math.abs(f.x)<.63){
     Object.assign(m.ball,{x:0,y:0,z:1});contact(error,c,!bat&&c.b);return;
    }
   }
   if(fly(m,dt)){pose(field[1],'catch');count(swung||f.zone);}
  }else play(c,dt);
 }
 setup();m.step=tick;
 m.help=()=>m.phase==='pitch'||m.phase==='windup'?(bat?
   'Aim pitch    @ Fastball    # Changeup':'Aim    @ Swing near plate    # Bunt'):
  bat?'Move to ball    @ Throw    # Lead runner':'Auto run    # Take another base';
}
