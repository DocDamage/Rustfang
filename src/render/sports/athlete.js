import {ink,paper,sky,fire,gold,ring,line,box,label} from './pitch.js';

function oval(c,x,y,rx,ry,color,angle=0){
 c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function limb(c,x,y,k,l,u,v,w,col,col2){
 line(c,x,y,k,l,w+2,ink);line(c,k,l,u,v,w+1.4,ink);
 line(c,x,y,k,l,w,col);line(c,k,l,u,v,w-.8,col2);
}
function racket(c,x,y,small){
 line(c,x,y,x+6,y-7,2.8,ink);line(c,x,y,x+6,y-7,1.2,paper);
 c.save();c.translate(x+10,y-12);c.rotate(.63);
 oval(c,0,0,6,8,ink);oval(c,0,0,5,7,small?'#ffbd31':'#a6ebff');
 if(!small)for(let i=-3;i<=3;i+=3){
  line(c,i,-5,i,5,.65,'#405775');line(c,-4,i,4,i,.65,'#405775');
 }
 c.restore();
}
export function athlete(c,p,m,x,y,size){
 const blue=!p.t,keeper=m.kind==='soccer'&&p.i===10,football=m.kind==='football';
 const color=keeper?'#32bf79':blue?'#137bd7':'#ed4932';
 const light=keeper?'#8affa7':blue?sky:'#ff9e53',dark=keeper?'#07574d':blue?'#11376e':'#822938';
 const variant=(p.i*3+p.t*5)%7,skin=['#d58a55','#9b5539','#fac093','#78412d','#e8a474','#ae6a43','#ffd1a6'][variant];
 const f=p.running?Math.sin(p.stride):0,turn=p.face;
 const front=Math.sin(turn)>-.15,flip=Math.cos(turn)<0?-1:1;
 const anim=p.anim>0?Math.sin(Math.PI*p.anim/p.duration):0;
 const kick=p.action==='kick'?anim:0,jump=['shoot','catch'].includes(p.action)?anim:0;
 const action=p.anim>0?p.action:'',stretch=['throw','reach','shoot','catch'].includes(action)?anim:0;
 const swing=action==='swing'?anim:0;
 c.save();c.translate(x,y);c.scale(size,size);c.lineCap='round';
 oval(c,4,1,15,4.7,'#04101c65',-.16);
 if(p===m.user){
  oval(c,0,1,15,6,ink);oval(c,0,1,14,5,gold);oval(c,0,1,11,3.2,dark);
 }
 c.translate(0,-jump*12-Math.abs(f)*2);
 if(action==='fall')c.rotate(1.42*anim);
 c.scale(flip,1);
 const lean=p.running?2.2:0;
 for(const d of [-1,1]){
  const k=d===1?kick:0,X=d*(4+f*5)+k*11,Y=-2-Math.max(0,d*f)*4-k*10;
  limb(c,d*3,-17,d*4+3+f*5*d,-10-k*3,X,Y,5.7,m.bags?paper:skin,paper);
  line(c,X-1,Y,X+3,Y,4,ink);line(c,X,Y-1,X+3,Y-1,1.8,light);
  line(c,d*3,-18,d*4+d*f*4,-13,7.3,dark);
 }
 c.translate(lean,0);
 for(const d of [-1,1]){
  const X=d*(10+3*swing)-f*d*5+stretch*4,Y=-18+f*d*5-stretch*19-swing*11;
  limb(c,d*6,-27,d*10-f*d*3,-22-stretch*7,X,Y,5.1,color,skin);
  ring(c,X,Y,2.4,skin);
  if(d===1){
   if(m.bags&&p===m.batter){
    c.save();c.translate(X,Y);c.rotate(-.62+swing*2.4);
    line(c,0,1,0,-25,4.2,ink);line(c,0,0,0,-25,2.9,'#ffcc80');c.restore();
   }else if(m.bags&&p.t!==m.side)ring(c,X,Y,4.3,'#704023');
   else if(m.kind==='tennis'||m.kind==='pickleball')racket(c,X,Y,m.kind==='pickleball');
  }
 }
 c.beginPath();c.moveTo(-8,-29);c.lineTo(0,-32);c.lineTo(8,-29);c.lineTo(6,-16);c.lineTo(-6,-16);
 c.closePath();c.fillStyle=color;c.fill();c.lineWidth=1.5;c.strokeStyle=ink;c.stroke();
 line(c,-6,-28,5,-28,1.65,light);line(c,-5,-17,5,-17,1.5,paper);
 c.save();c.scale(flip,1);label(c,p.n,0,-22,8,paper);c.restore();
 const X=Math.abs(Math.cos(turn))*2.5;
 oval(c,X,-34,7.1,7.8,ink);oval(c,X,-34,6.1,6.9,skin);
 const hair=variant===2?'#80482f':variant===5?'#e6b954':'#271e29';
 if(front){
  for(const i of [-1,1])ring(c,X+1+i*2.4,-33,.89,ink);
  line(c,X,-30.4,X+2,-30.4,.8,'#633634');
 }
 if(m.bags||football){
  oval(c,X,-37,7,5.3,dark);box(c,X-6,-38,13,3,color);
  if(football){
   line(c,X,-41,X+2,-36,2,paper);
   if(front)line(c,X-4,-32,X+7,-32,1,ink);
  }else line(c,X,-35,X+8,-35,2,light);
 }else{
  oval(c,X-(front?1:0),front?-38:-35,6.9,front?4:7.5,hair);
  if(variant%2)ring(c,X-4,-40,3.4,hair);
  if(p.i%3===0)line(c,X-5,-36,X+6,-36,2,light);
 }
 if(p===m.user){
  c.beginPath();c.moveTo(-6,-52);c.lineTo(6,-52);c.lineTo(0,-45);c.closePath();
  c.fillStyle=gold;c.fill();c.strokeStyle=ink;c.lineWidth=1;c.stroke();
 }
 c.restore();
}
export function ball(c,m,x,y,r,lift){
 const hoops=m.kind==='basketball',football=m.kind==='football',soccer=m.kind==='soccer';
 const bright=['tennis','pickleball','softball'].includes(m.kind);
 c.save();c.translate(x,y);
 oval(c,3,1,r*1.1,r*.42,'#06122573');c.translate(0,-lift);
 c.rotate(m.time*(m.flight?8:1.6));c.scale(football?1.55:1,1);
 ring(c,0,0,r+1.8,ink);ring(c,0,0,r,hoops?'#ff812d':football?'#a24e2c':bright?'#edff49':paper);
 if(hoops){
  line(c,-r,0,r,0,1.3,ink);line(c,0,-r,0,r,1.3,ink);
  for(const d of [-1,1]){c.beginPath();c.moveTo(d*r*.68,-r*.72);
   c.quadraticCurveTo(d*r*.1,0,d*r*.68,r*.72);c.stroke();}
 }else if(football)line(c,-r*.6,0,r*.6,0,1.5,paper);
 else if(soccer){
  ring(c,0,0,r*.31,ink);
  for(let j=0;j<5;j++)ring(c,r*.84*Math.cos(j*1.257),r*.84*Math.sin(j*1.257),r*.25,ink);
 }
 ring(c,-r*.34,-r*.46,r*.2,'#ffffffa6');c.restore();
}
