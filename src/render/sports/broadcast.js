import {pitch,frame,ink,gold,sky,fire,paper,line,box,label,ring} from './pitch.js';
import {athlete,ball} from './athlete.js';
import {clamp} from '../../stages/sports/matches/engine.js';

function fixtures(c,m,a,P,front){
 const {s,sy,court,hoops}=a,d=front?1:-1;
 if(court){
  if(front)return;
  const [x,y]=P(0,0),w=(m.w+.48)*s,h=s*.7;
  for(let j=-w;j<=w;j+=7)line(c,x+j,y,x+j,y-h,.85,'#17203999');
  for(let j=0;j<=h;j+=5)line(c,x-w,y-j,x+w,y-j,1,'#142434aa');
  line(c,x-w,y-h,x+w,y-h,3,paper);
  for(const k of [-1,1])line(c,x+w*k,y+1,x+w*k,y-h-6,5,ink);
 }else if(hoops){
  const [x,y]=P(0,d*(m.h-.44)),Y=y-64;
  const z=Y+d*10;
  if(front)c.globalAlpha=.66;
  line(c,x,y+d*38,x,z,7,ink);
  box(c,x-34,z-25,68,28,ink);box(c,x-31,z-23,62,24,'#e7fafa');
  box(c,x-12,z-14,24,13,fire);box(c,x-10,z-12,20,9,paper);
  for(let j=-10;j<=10;j+=4)line(c,x+j,Y,x+j*.57,Y+13,1.6,paper);
  c.beginPath();c.ellipse(x,Y,12,5,0,0,7);c.strokeStyle='#ff5623';c.lineWidth=4;c.stroke();
  c.globalAlpha=1;
 }else if(!m.bags){
  const [x,y]=P(0,d*m.h),soccer=m.kind==='soccer',w=(soccer?3.66:2.82)*s;
  if(soccer){
   const h=s*2;
   for(let j=-w;j<=w;j+=6)line(c,x+j,y+d*sy*1.5,x+j,y-h,1.2,'#ffffff96');
   for(let j=0;j<=h;j+=5)line(c,x-w,y-j,x+w,y-j,1,'#ffffff87');
   for(const k of [-1,1])line(c,x+k*w,y,x+k*w,y-h,4);
   line(c,x-w,y-h,x+w,y-h,4);
  }else{
   line(c,x,y,x,y-36,5,gold);line(c,x-w,y-36,x+w,y-36,4,gold);
   for(const k of [-1,1])line(c,x+k*w,y-36,x+k*w,y-103,4,gold);
  }
 }
}
function scoreboard(c,m,button,move){
 const k=m.kind,home=m.score[0],away=m.score[1],n=m.teams[0].length;
 box(c,18,16,487,62,ink);box(c,18,16,6,62,sky);box(c,499,16,6,62,fire);
 label(c,'HOME',39,47,19,sky,'left');label(c,home,132,47,34);
 label(c,'AWAY',480,47,19,fire,'right');label(c,away,388,47,34);
 box(c,163,26,196,42,'#24354c');
 label(c,m.final?'FINAL':m.period(),261,48,17,paper,'center',181);
 box(c,18,78,487,27,'#152437ed');
 label(c,k.toUpperCase()+'    /    '+n+' v '+n,35,92,14,paper,'left');
 label(c,m.final?m.note.toUpperCase():m.side?'AWAY BALL':'HOME BALL',488,92,14,m.side?fire:sky,'right');
 box(c,878,16,384,58,ink);box(c,878,16,384,3,gold);
 label(c,'R U S T F A N G     /     P A R K   S E R I E S',1070,34,12,gold);
 label(c,m.site.title.toUpperCase(),1070,55,20,paper,'center',361);
 if(m.flash>0||m.final){
  const t=m.note.toUpperCase();
  if(t){
   const y=m.final?304:77,w=m.final?420:384,center=m.final?640:1070;
   box(c,center-w/2,y,w,m.final?102:38,ink);
   box(c,center-w/2,y,w,3,gold);label(c,t,center,y+(m.final?35:21),m.final?30:18,gold,'center',w-16);
   if(m.final)label(c,home+'   —   '+away,640,y+75,32);
  }
 }
 box(c,18,660,1244,44,'#0a1427f5');box(c,18,660,5,44,gold);
 label(c,'▼  YOU    /    '+move,39,683,16,gold,'left');
 const help=m.final?button('taunt')+'   Play again':m.help().replace('@',button('transform')).replace('#',button('shield')).replace('$',button('super'));
 label(c,help,653,682,19,paper,'center',791);
 label(c,button('jump')+'   Exit',1238,682,17,paper,'right');
}
export function broadcast(canvas,button,move){
 canvas.width=1280;canvas.height=720;
 const c=canvas.getContext('2d',{alpha:false});
 let last,field,a,cam=0,zoom=1,pan=0,time=0;
 return m=>{
  if(!m){last=field=null;return;}
  if(last!==m){
   last=m;a=frame(m);field=pitch(m,a);time=0;cam=pan=0;zoom=1;
  }
  const {s,sy,mid,diamond,hoops,court}=a;
  const dt=Math.max(0,m.time-time);time=m.time;
  const b=m.ball,k=m.kind;
  const batting=diamond&&['windup','pitch'].includes(m.phase);
  const targetZoom=batting?Math.min(3.6,m.h/33):1;
  const target=diamond?(batting?-(k==='softball'?7:9.7):clamp(b.y*.8,-m.h*.67,-m.h*.32)):
   court||hoops?0:clamp(b.y*.87,-m.h+20,m.h-20);
  const ease=time<.08?1:1-Math.exp(-dt*6);
  cam+=(target-cam)*ease;zoom+=(targetZoom-zoom)*ease;
  pan+=((diamond&&!batting?clamp(b.x*s*.6,-230,230):0)-pan)*ease;
  const X=640-pan,Y=373-cam*sy*zoom;
  const P=(x,y)=>[X+x*s*zoom,Y+y*sy*zoom];
  c.drawImage(field,X-960*zoom,Y-mid*zoom,1920*zoom,field.height*zoom);
  if(k==='football'){
   for(const [v,col] of [[m.first,gold],[m.line,sky]]){
    const [x,y]=P(-m.w,v);line(c,x,y,1280-x,y,3,col);
   }
  }
  if(m.target){
   const [x,y]=P(m.target.x,m.target.y);
   ring(c,x,y,13+Math.sin(m.time*7)*2,gold,2);
   line(c,x-7,y,x+7,y,2,gold);line(c,x,y-7,x,y+7,2,gold);
  }
  fixtures(c,m,a,P,false);
  const size=hoops?1.15:clamp(s*zoom*.045,.71,1.55);
  const list=m.players.filter(p=>p.visible).sort((a,b)=>a.y-b.y);
  for(const p of list){
   const [x,y]=P(p.x,p.y);
   if(y<0||y>810||x< -60||x>1340)continue;
   athlete(c,p,m,x,y,size);
  }
  if(m.flight){
   const f=m.flight;
   for(let j=1;j<=7;j++){
    const t=(f.age-j*.013)/f.time;if(t<=0)continue;
    const u=f.from,[x,y]=P(u.x+(f.x-u.x)*t,u.y+(f.y-u.y)*t);
    const z=u.z+(f.z-u.z)*t+4*f.peak*t*(1-t);
    ring(c,x,y-z*size*13,(8-j)*.8,'#ffe9a685');
   }
  }
  const [x,y]=P(b.x,b.y);
  ball(c,m,x+(m.owner&&k==='football'?10:0),y,hoops?9:k==='soccer'?7.6:6,b.z*size*13);
  fixtures(c,m,a,P,true);
  scoreboard(c,m,button,move());
 };
}
