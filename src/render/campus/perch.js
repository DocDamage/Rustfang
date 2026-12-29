import {iron,white,wood,sun,sides,red,pi,steel} from '../sports/parks/kit.js';
import {tau,colors,slide} from '../../stages/coco/park.js';
import {finish} from './finishes.js';
const lime=0x9ac829,coral=0xfa543e,sea=0x0086a2,navy=0x105069,rope=0xf7dc98;
const paint=[coral,sun,sea,lime];
function ring(k,x,z,h,r,col,rad=.09,vertical=false){
 for(let j=0;j<24;j++){
  const a=j*tau/24,b=(j+1)*tau/24,u=Math.sin(a)*r,v=Math.sin(b)*r;
  k.rod(x+r*Math.cos(a),z+(vertical?0:u),h+(vertical?u:0),
   x+r*Math.cos(b),z+(vertical?0:v),h+(vertical?v:0),rad,col==='belt'?(j%6<3?red:white):col);
 }
}
function canopy(k,x,z,h,r,col){
 for(let i=0;i<8;i++){
  const f=(8-i)/8;
  k.box(x,z,h+i*r*.09,r*f*2,r*f*2,r*.1,i===0?white:i%3?col:0xf09728);
 }
 k.rod(x,z,h+r*.67,x,z,h+r*.67+1.8,.064,navy);
 k.box(x+.67,z,h+r*.67+1.02,1.33,.09,.75,col===red?sea:red);
}
function palm(k,x,z,h){
 const {oval,rod}=k;
 for(let i=0;i<8;i++)rod(x+i*.11,z,h*i/8,x+(i+1)*.11,z,h*(i+1)/8,.44-i*.022,i%2?wood:0x795031);
 for(let j=0;j<12;j++){
  const a=j*tau/12,m=Math.cos(a),n=Math.sin(a),b=h+(j%3)*.48;
  rod(x+.87,z,h,x+.87+m*2.4,z+n*2.4,b+.83,.13,0x427e30);
  oval(x+.87+m*1.53,z+n*1.53,b+.46,4,1.58,.8,j%2?0x649b2d:0x226f45,-a);
  oval(x+.87+m*3.34,z+n*3.34,b+.25,2.88,1.32,.69,j%2?0x99bc3d:0x359450,-a);
  oval(x+.87+m*.45,z+n*.45,h-.31,.53,.5,.67,wood);
 }
}
function island(k){
 const {box,oval,rod,label}=k;
 for(const s of sides){
  const u=6.45*s;
  box(u,15,5.62,5.24,5.84,.47,sea);
  for(let i=-4;i<=4;i++)box(u+i*.55,15,6.09,.51,5.74,.07,wood);
  for(const v of [12.4,17.6]){
   for(const x of [u-2.13,u+2.13]){
    rod(x,v,.3,x,v,9.37,.2,coral);
    for(const h of [.68,2,5.42,7.87,9])rod(x,v,h,x,v,h+.34,.27,sun);
   }
   rod(u-2.13,v,3.77,u+2.13,v,5.64,.106,sea);
   rod(u+2.13,v,3.77,u-2.13,v,5.64,.106,sea);
   // Woven rope rails and timber stringers on the bridge.
   for(let j=0;j<18;j++){
    const x=(j*.45+.04)*s;
    for(const t of sides)rod(x,v,6.18,x+t*.67,v,7.84,.032,rope);
   }
   for(const h of [6.19,7.85])rod(0,v,h,s*8.55,v,h,.113,h<7?sea:sun);
  }
  canopy(k,u,15,9.26,3.29,s>0?red:sea);
  ring(k,u,17.95,6.98,.67,'belt',.16,true);
  rod(s*6.4,17.9,6.17,s*6.4,17.9,7.55,.12,navy);
  rod(s*6.5,17.6,7.6,s*5.9,17.8,7.52,.23,lime);
  // Mast, tipping axle and base bracing.
  rod(s*2.7,14,6.15,s*2.7,14,10.7,.18,sea);
  rod(s*2.7,14,10.5,s*1.96,14,10.5,.22,red);
  rod(s*2.7,14,9.4,s*2.7,16.7,6.17,.092,sun);
  oval(s*2.7,14,10.8,.61,.62,.64,coral);
  const x=12*s;
  rod(x,11.85,.1,x,11.85,3.7,.26,sea);
  oval(x,11.85,3.88,3.64,3.64,1.55,s===1?lime:coral);
  ring(k,x,11.85,3.7,1.56,white);
  for(let j=0;j<6;j++)oval(x+.89*Math.cos(j*pi/3),11.85+.89*Math.sin(j*pi/3),4.28,.5,.55,.35,white);
  // Steps and side rails descend away from the river channel.
  for(let j=0;j<16;j++)box(s*(9.2+j*.48),15,5.74-j*.37,.5,2.6,.34,j%2?sun:0xec7623);
  for(const t of sides){
   const z=15+t*1.28;
   for(const h of [5.86,6.56,7.21])rod(s*8.6,z,h,s*16.67,z,h-5.51,.096,sea);
   for(let i=0;i<=8;i++)rod(s*(8.6+i),z,5.86-i*.69,s*(8.6+i),z,7.23-i*.69,.07,coral);
  }
  palm(k,s*19,15,8);
  for(let j=0;j<11;j++)oval(s*(19+Math.sin(j*1.7)*1.75),15+1.24*Math.cos(j*1.7),.5,2,1.3,
    1+j%3*.6,j%2?0x697d45:0x42753d,j);
 }
 label(0,18.17,6.84,6.12,1.33,'PARROT’S PERCH',navy,0,0xffe278);
 for(let i=0;i<9;i++)box(-3.6+.9*i,18.02,5.58,.86,.25,.51,paint[i%4]);
}
function towers(k){
 const {box,rod,oval}=k;
 for(let j=0;j<3;j++){
  const col=colors[j],z=-20+j*10;
  for(const t of sides){
   const v=z+t*3.27;
   rod(-39,v,13,-39,v,16.9,.15,col);
   for(let i=0;i<7;i++)box(-39+i*.88,v,13+j,.09,.1,1.52,white);
   box(-36.4,v,14.4+j,6,.18,.18,col);
   for(let i=0;i<3;i++){
    const h=.3+i*4;
    rod(-39,v,h,-33,v,h+3.92,.124,col);
    rod(-33,v,h,-39,v,h+3.92,.124,col);
    box(-36,v,h,6.4,.38,.19,white);
   }
  }
  for(let l=1;l<14;l++){
   const [x,v,h]=slide(j,l/14);
   for(let n=-6;n<6;n++){
    const a=n*pi/12,b=(n+1)*pi/12;
    rod(x,v+2.61*Math.sin(a),h+2.57-2.61*Math.cos(a),
        x,v+2.61*Math.sin(b),h+2.57-2.61*Math.cos(b),.087,l%3?white:col);
   }
   if(l%2===0)for(const t of sides)rod(x,v,h*.61,x,v+t*2,h+.87,.13,steel);
  }
  for(let i=0;i<15;i++)box(-36.1,z+i*.41-3,4.13*j+i*.275,3.44,.47,.25,wood);
  for(let i=0;i<4;i++)ring(k,-29,z+3.76,.5+i*.55,1,i%2?sun:col,.28);
  oval(-32.7,z,4.91,.7,.69,.7,lime);
 }
}
function reef(k){
 finish(k,35,10,1024,320,({c,rect,stamp})=>{
  const g=c.createLinearGradient(0,-5,0,5);
  g.addColorStop(0,'#66dee5');g.addColorStop(.46,'#0c97af');g.addColorStop(1,'#103967');rect(0,0,35,10,g);
  function ellipse(x,y,w,h,col){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill();
  }
  for(let i=0;i<56;i++){
   const x=k.rng()*34-17;
   ellipse(x,5,k.rng()*3,k.rng()*1.6,'#136d78');
   c.strokeStyle=['#ff8069','#65d982','#ffc24e'][i%3];c.lineWidth=.14;
   c.beginPath();c.moveTo(x,5);c.quadraticCurveTo(x+.8,4,x,2.24+k.rng()*2);c.stroke();
  }
  for(let j=0;j<19;j++){
   const x=k.rng()*31-15,y=k.rng()*6-4;
   ellipse(x-.86,y,.29,.43,'#ef7957');ellipse(x,y,.78,.37,j%2?'#ffc332':'#ff6c3f');
   ellipse(x-.25,y,.14,.36,'#fff8de');ellipse(x+.42,y-.06,.095,.095,'#103457');
   ellipse(x+1,y-.41,.08,.08,'#bbffff');
  }
  for(const s of sides)for(const t of sides)stamp(s*48.46,t*15,13,-s*pi/2,true,30,10);
 });
}
export function perch(k){
 island(k);towers(k);reef(k);
 for(const s of sides){
  for(let j=0;j<7;j++){
   const x=49.5+j*1.9;
   k.box(x,7.22*s,.55,1.83,1.18,.54,wood);
   for(let i=0;i<4;i++)k.oval(x-.68+i*.43,7.25*s,1.15,.7,.93,.74,i%2?lime:0x418443);
  }
  for(const v of [-1.7,1.7]){
   k.rod(61,v,.14,61,v,1.64,.075,steel);
   k.rod(61,v,1.64,59.16,v,1.64,.075,steel);
   k.rod(59.16,v,1.64,59.16,v,.43,.075,steel);
  }
  for(const x of [49.5,61.7])k.rod(x,s*7,.23,x,s*7,4.52,.15,wood);
  for(let j=0;j<12;j++)k.box(50+j*1.02,6.71*s,4.42,1,2.44,.2,j%2?sea:white);
  k.box(55.6,s*7,4.33,12.78,.31,.27,wood);
 }
 k.label(55,7.26,3.72,6.8,1.12,'PALM GROTTO',navy);

 const {box,rod,label,oval}=k;
 for(const [x,z] of [[-43,-19],[-42,15],[43,24],[13,-27],[-17,39],[17,39],[-38,39],[38,
   39],[50,-6],[50,6]])palm(k,x,z,8.4);
 for(let j=-3;j<4;j++){
  const x=j*12;
  for(let i=0;i<12;i++){
   const z=-30+i*5,h=17.79-1.4*Math.sin(i*pi/12);
   if(x<=-24&&z<5)continue;
   rod(x,z,h,x,z+5,17.79-1.4*Math.sin((i+1)*pi/12),.04,iron);
   if(Math.abs(x)<33&&z<5)continue;
   oval(x,z,h-.49,.83,.8,1.22,paint[(i+j+4)%4]);
   box(x,z,h-.14,.47,.45,.17,white);
  }
 }
 for(const t of sides){
  for(let j=0;j<5;j++){
   const x=t*(8+j*3.7);
   for(const s of sides)box(x+s*.96,27,.7,.22,4,.055,sun);
   box(x,28.09,.71,1.64,.72,.26,white);
   if(j%2===0){
    rod(x,30,.1,x,30,3,.089,wood);
    canopy(k,x,30,3,2.16,j===2?sea:red);
   }
  }
  const x=t*26;
  for(let i=-6;i<=6;i++){
   box(x+i,35.58,1,.07,.16,3.33,white);
   box(x+i*1.2,35,5.42,1.18,4,.19,i%2?red:white);
  }
  label(x,35.78,4.41,10,1.08,t>0?'GROUP CHECK-IN':'DAY PASSES',navy);
  for(let i=-2;i<=2;i++){
   box(x+i*2.4,35.7,.68,1.84,.92,.47,wood);
   for(let j=-2;j<=2;j++)oval(x+i*2.4+j*.31,35.82,1.3,.46,.57,.51,j%2?lime:coral);
  }
  box(t*12,40,.06,1.84,1.87,.91,white);
  for(let j=1;j<6;j++)box(t*12,40,j,1.29,1.29,.12,sun);
  ring(k,t*8.81,36.3,12,1.23,'belt',.28,true);
  for(let j=-3;j<=3;j++)box(t*6.66+j*1.35,41.48,5.82,1.32,.31,.68,j%2?white:red);
  // Shaded walk to the drop-off.
  for(let j=0;j<7;j++){
   const u=t*(16+j*5);
   box(u,41,.08,4.98,3.83,.09,0xe2c2a5);
   box(u,42.86,.18,4.98,.14,.09,white);
  }
 }
 for(let j=-3;j<=3;j++){
  const x=-20+j*1.31;
  rod(x,26.6,.08,x,26.6,.81,.09,iron);
  oval(x,26.6,.86,1,1,.28,red);
  box(x,27.69,1.21,.26,.28,.51,sea);
  rod(x,27.69,1.72,x+.12,27.69,2,.034,white);
 }
 label(-20,26.08,3.21,8,1.24,'KEY WEST   /   GRILL',navy,pi);
 for(const x of [-36,-29])for(let i=0;i<7;i++)box(x,26.1,.23+i*.426,.11,.14,.32,paint[i%4]);
}
