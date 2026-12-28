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
export function pose(p,action,duration=.42){
 p.action=action;p.anim=p.duration=duration;
}
export function say(m,text,duration=1.45){
 m.note=text;m.flash=duration;
}
export function launch(m,x,y,z,time,peak,kind,to=null){
 m.flight={from:{...m.ball},x,y,z,time,peak,kind,to,age:0};
}
export function fly(m,dt){
 const f=m.flight,a=f.from,t=Math.min(1,(f.age+=dt)/f.time);
 m.ball.x=a.x+(f.x-a.x)*t;m.ball.y=a.y+(f.y-a.y)*t;
 m.ball.z=a.z+(f.z-a.z)*t+4*f.peak*t*(1-t);
 if(t<1)return false;
 m.flight=null;
 return true;
}
export function finish(m,t){
 m.final=true;m.winner=t;m.flight=null;
 m.note=t?'Visitors win':'Home wins';m.flash=Infinity;
}
export function point(m,t,n,text){
 m.score[t]+=n;say(m,text);
}
export function wait(m,text,next,time=1.18){
 say(m,text,time);m.wait=time;m.next=next;
}
export function players(m,count){
 m.teams=[0,1].map(t=>Array.from({length:count},(_,i)=>({
  t,i,n:i+1,x:0,y:0,face:dir(t)*Math.PI/2,anim:0,stride:0,running:false,visible:true
 })));
 m.players=m.teams.flat();
}
export function place(p,x,y){
 p.x=x;p.y=y;p.anchor={x,y};p.anim=0;p.visible=true;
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
