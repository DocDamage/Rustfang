// Metres in the local field frame, with the home team attacking up the screen.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const dir=t=>t?1:-1;
export const team=(m,t)=>m.teams[t];
export const nearest=(list,q)=>list.reduce((a,b)=>gap(a,q)<gap(b,q)?a:b);
export function move(p,x,y,speed,dt){
 const dx=x-p.x,dy=y-p.y,len=Math.hypot(dx,dy),k=Math.min(len,speed*dt);
 if(len>.01){
  p.x+=dx*k/len;p.y+=dy*k/len;p.stride+=k*2.6;
  p.face=Math.atan2(dy,dx);p.running=true;
 }
}
export function steer(p,c,speed,dt,w,h){
 move(p,p.x+c.x*speed*dt,p.y+c.y*speed*dt,speed,dt);
 p.x=clamp(p.x,-w,w);p.y=clamp(p.y,-h,h);
}
// `count` goes up with every action, so whoever draws the player can tell a new one from the last.
export function pose(p,action,duration=.42){
 p.count++;p.aimAngle=null;p.action=action;p.anim=p.duration=duration;
}
export function say(m,text,duration=1.45){
 m.note=text;m.flash=duration;
}
const g=9.81;
const ground=(m,x,y)=>m.ground?.(x,y)??0;
const radii={basketball:.12,football:.108,soccer:.11,tennis:.034,pickleball:.037,baseball:.037,softball:.048};
// `m.won` is the side the last play went to, until the next one, and `m.due` the time at which the computer lets go of
// a pitch, a serve or a kick. Nothing in the rules reads either: they are for the moves on screen.
// Solve in world elevation. Horizontal speed is set by the pass or shot,
// gravity acts in metres per second squared irrespective of render rate.
export function launch(m,x,y,z,time,peak,kind,to=null){
 const a={...m.ball},radius=radii[m.kind];
 if(kind==='shot'&&m.kind==='basketball')a.z=2.09;
 if(kind==='pass'&&m.kind==='basketball')a.z=1.32;
 if(kind==='fg'||kind==='punt')a.z=.24;
 if(kind==='pitch')a.z=m.kind==='softball'?.72:1.81;
 if(kind==='shot'&&m.kind==='basketball'||kind==='hit'||kind==='fg'||kind==='punt')
  time=Math.sqrt(8*peak/g);
 if(kind==='rally')time=Math.max(time,Math.sqrt(8*peak/g));
 z=Math.max(z,radius);
 const y0=ground(m,a.x,a.y)+a.z,dy=ground(m,x,y)+z-y0;
 const vx=(x-a.x)/time,vy=(y-a.y)/time,vz=dy/time+g*time*.5;
 m.flight={from:a,x,y,z,time,kind,to,age:0,y0,vx,vy,vz,radius};
 const p=m.owner||m.players.find(b=>b.visible&&b.anim===b.duration&&b.anim>0);
 if(p&&kind!=='bounce'&&kind!=='rebound'&&kind!=='hit')p.aimAngle=Math.atan2(vy,vx);
 Object.assign(m.ball,a);
}
export function fly(m,dt){
 const f=m.flight,b=m.ball;
 const h=Math.min(dt,f.time-f.age);
 f.age+=h;
 b.x=f.from.x+f.age*f.vx;b.y=f.from.y+f.age*f.vy;
 f.y0+=h*(f.vz-g*h*.5);f.vz-=g*h;
 b.z=f.y0-ground(m,b.x,b.y);
 b.spin=((b.spin||0)+h*Math.hypot(f.vx,f.vy)/(f.radius*4))%(2*Math.PI);
 const landed=b.z<f.radius&&f.vz<0;
 b.z=Math.max(f.radius,b.z);
 if(!landed&&f.age<f.time-1e-7)return false;
 f.x=b.x;f.y=b.y;f.z=b.z;
 m.flight=null;
 return true;
}
export function bounce(m,f,restitution,friction){
 const time=Math.max(.1,-2*f.vz*restitution/g),b=m.ball;
 launch(m,b.x+f.vx*friction*time,b.y+f.vy*friction*time,f.radius,time,0,'bounce');
}
export function finish(m,t){
 m.final=true;m.winner=t;m.flight=null;
 m.note=t?'Visitors win':'Home wins';m.flash=Infinity;
}
export function point(m,t,n,text){
 m.score[t]+=n;m.won=t;say(m,text);
}
export function wait(m,text,next,time=1.18){
 say(m,text,time);m.wait=time;m.next=next;
}
export function players(m,count){
 m.teams=[0,1].map(t=>Array.from({length:count},(_,i)=>({
  t,i,n:i+1,x:0,y:0,face:dir(t)*Math.PI/2,anim:0,count:0,stride:0,running:false,visible:true
 })));
 m.players=m.teams.flat();
}
export function place(p,x,y){
 p.x=p.px=x;p.y=p.py=y;p.anchor={x,y};p.anim=0;p.visible=true;
}
export function separate(list,r){
 for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
  const a=list[i],b=list[j],d=gap(a,b);
  if(d>=r)continue;
  const k=(r-d)/2,dx=d?(a.x-b.x)/d:1,dy=d?(a.y-b.y)/d:0;
  a.x+=k*dx;a.y+=k*dy;b.x-=k*dx;b.y-=k*dy;
 }
}
export function carry(m,p,h){
 Object.assign(m.ball,{x:p.x,y:p.y,z:h});m.owner=p;m.held=0;
}
export function aimPass(p,list,c){
 return list.filter(a=>a!==p).sort((a,b)=>cost(a)-cost(b))[0];
 function cost(a){
  const dx=a.x-p.x,dy=a.y-p.y,d=Math.hypot(dx,dy);
  return d*.024-(dx*c.x+dy*c.y)/Math.max(.01,d);
 }
}
