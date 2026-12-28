import {forecourt} from './fitout.js';
import {site,steel,cream,wood,gold,stone} from '../elm-city/region/kit.js';
import {marquee,stage} from './concert.js';
const midnight=0x19263d;
function hotel(p,x,z,a,w,d,h,color,edge,sweep=0){
 const tower=site(p,x,z,a);
 for(let j=-2;j<=2;j++){
  const u=j*w/5,v=j*j*sweep,turn=-Math.atan(10*j*sweep/w);
  const wing=site(p,...tower.at(u,v),a+turn,tower.y);
  const H=h-Math.abs(j)*(sweep?2.4:5);
  wing.box(0,0,w*.216,d,-5,H+5,color);
  for(let i=4;i<H;i+=3.8)wing.paint(0,0,w*.219,d+.56,i,.55,midnight);
  for(const k of [-1,1]){
   wing.paint(k*w*.096,0,.56,d+.7,0,H,edge);
   wing.paint(k*w*.045,0,.18,d+.64,0,H,cream);
  }
  wing.box(0,0,w*.22,d+1,H,1.2,edge);
  wing.box(0,0,w*.16,d*.72,H+1.2,3,steel);
 }
}
function gallery(p,a,b,y){
 const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/40);
 for(let j=0;j<n;j++){
  const t=(j+.5)/n,d=Math.hypot(a[0]-b[0],a[1]-b[1])/n;
  const s=site(p,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1]),y);
  s.box(0,0,12,d,9,.7,stone);
  s.box(0,0,13,d,15,.7,midnight);
  for(const k of [-1,1]){
   s.box(k*5.82,0,.35,d,9.7,5.3,0x3f879d);
   s.box(k*5.5,0,1,1,-5,14,steel);
   for(let v=1;v<d;v+=4)s.paint(k*6,v-d/2,.27,.3,9.7,5.3,gold);
  }
 }
}
export function casino(p,o,b){
 const {kind,title,W,D}=o,sun=kind==='sun',accent=sun?0x59d5da:0xf6b74c;
 b.a.cabinets=[];b.a.tables=[];
 b.frame(2*W,2*D,20,sun?0x966341:cream,22,18);
 // Porte cochère, illuminated blades and the two gaming aisles.
 b.box(0,D+9,67,20,8,.84,midnight);
 for(let j=0;j<3;j++)b.paint(0,D+19.12,67,.4,8+j*.33,.16,j===1?cream:accent);
 forecourt(o,b);
 marquee(b,title,D+1.2,14,45,accent);
 for(const k of [-1,1]){
  for(let j=0;j<3;j++){
   const u=k*(15+j*8);
   b.box(u,D+16,1.65,1.65,0,8,stone);
   b.paint(u,D+16,2.1,2.1,6.4,1.4,accent);
  }
  for(let j=0;j<7;j++){
   const u=k*(14+j*9);
   b.box(u,D+.7,6,2,0,19,midnight);
   b.paint(u,D+1.75,4.6,.22,2,14,j%3?0x43788e:accent);
   b.paint(u,D+1.88,.5,.25,0,19,gold);
  }
  for(let j=0;j<4;j++){
   const u=k*(18+j*12);
   b.box(u,5,3,31,0,1.8,midnight);
   for(let i=-4;i<=4;i++){
    const v=5+i*3.3,color=[0xf44d67,accent,0xb570ef,gold][(i+4+j)%4];
    b.a.cabinets.push({u,v,i:(i+4+j)%4,k});
    b.paint(u,v,2.94,2.84,1.8,1.5,steel);
    b.paint(u,v,3.04,2.4,2,1,color);
    b.paint(u,v,3.16,2.9,3.3,.21,gold);
    b.paint(u-k*2.5,v,.28,.28,.05,.79,steel);
    b.paint(u-k*2.5,v,.95,.96,.84,.28,0x9c3540);
    b.paint(u-k*2.95,v,.17,.96,1.06,.85,0x93324c);
    b.paint(u,v,3.48,2.47,1.59,.18,steel);
    b.paint(u,v,3.06,2.51,3.54,.18,color);
   }
   b.a.tables.push({u,v:30,first:(j+(k<0?1:0))%3});
   b.box(u,30,6,3,0,1.15,wood);
   b.paint(u,30,6.12,3.12,1.15,.14,0x1d6952);
   for(const m of [-2,0,2]){
    if(m){
     b.paint(u+m,30,.43,.43,1.29,.07,cream);
     for(let j=0;j<4;j++)b.paint(u+m*1.19,30,.21,.21,1.29+j*.065,.06,j%2?0xc73752:cream);
    }
    b.paint(u+m,31.99,.99,.89,.06,.92,midnight);
    b.paint(u+m,32.33,.93,.19,.88,.92,0xa93b44);
   }
   b.paint(u,30,.16,.16,5,15,steel);
   b.paint(u,30,6.5,3.6,4.7,.45,accent);
  }
 }
 // Inlaid floor, coffered ceiling and illuminated colonnades.
 const trim=sun?0x21506a:0x713042;
 for(const k of [-1,1]){
  for(let j=-3;j<=3;j++){
   b.paint(k*7.68,j*13,3.28,3.28,.04,.018,gold,Math.PI*.25);
   b.paint(k*7.68,j*13,2.68,2.68,.06,.018,trim,Math.PI*.25);
   b.paint(k*7.68,j*13,1.44,1.44,.08,.019,accent,Math.PI*.25);
  }
  for(const u of [14,36,59])for(const v of [-28,41]){
   b.box(k*u,v,2.8,2.8,0,20,trim);
   for(const h of [.12,1.32,13,16.5,18.72])
    b.paint(k*u,v,3.45,3.45,h,.49,h===13?accent:gold);
   for(const m of [-1,1])b.paint(k*u+m,v, .19,2.99,1.84,11.12,accent);
   for(const m of [-1,1])b.paint(k*u,v+m,3,.17,1.84,11.12,cream);
   b.paint(k*u,v,5,5,17,.65,trim,Math.PI/4);
  }
  for(let i=0;i<5;i++){
   const v=i*18-36;
   b.paint(k*39,v,69,1.54,18,.67,trim);
   b.paint(k*39,v,69,.46,17.85,.16,accent);
  }
  for(let u=20;u<75;u+=12){
   b.paint(u*k,-D+.62,8.26,.84,0,15,midnight);
   b.paint(u*k,-D+1.12,7.42,.37,1,13,trim);
   b.paint(u*k,-D+1.3,6.53,.4,7,.54,gold);
  }
 }
 // A separate, playable salon west of the concert floor.
 for(let first=0;first<3;first++){
  const u=-32-12*first;
  b.a.tables.push({u,v:-35,first});
  b.box(u,-35,6,3,0,1.17,wood);
  b.box(u,-36.2,6,.24,3.13,1.4,midnight);
 }
 b.box(42,-39,sun?20:6,sun?12:6,0,.59,stone);
 for(const s of [-1,1]){
  b.box(42+s*12,-39,3,3,0,.74,stone);
  const x=s*(W-9);
  b.box(x,-16,14,1.8,0,1.3,wood);
  b.box(x,-16,14.3,1.97,1.3,.19,cream);
  b.box(x,-20,13,1,0,5,wood);
  for(const z of [17,27,37])b.box(x,z,4.5,1.9,0,1,wood);
 }
 stage(b,32,-D+9,12,accent);
 const show=site(p,...b.at(0,-D+14),o.yaw,b.y);
 marquee(show,sun?'WOLF DEN':'GREAT CEDAR',0,14,24,accent);
 if(sun){
  hotel(p,68725,-20635,.14,126,34,148,0x428ba2,0xadd1d4,2.8);
  hotel(p,68936,-20596,-.37,97,30,69,0x436f88,0xb4824b,1.6);
  gallery(p,b.at(W,0),[68875,-20462],b.y);
  // Suspended glass sculpture above the central arcade.
  for(let i=0;i<52;i++){
   const a=i*2.4,r=2+i*.115;
   b.paint(Math.sin(a)*r,Math.cos(a)*r,.45,.45,8+i*.17,2.8,[gold,0xf55036,0xef8e22,accent][i%4],a);
  }
 }else{
  // Nested amber pendants above the Foxwoods gallery.
  for(let row=0;row<4;row++)for(let i=0;i<12;i++){
   const a=i*Math.PI/6,r=4+row*2;
   const u=Math.cos(a)*r,v=Math.sin(a)*r;
   b.paint(u,v,.17,.17,10+row*2,10-row*2,steel);
   b.paint(u,v,1.18,1.18,8+row*2,2.3,i%2?cream:gold,a);
   b.paint(u,v,1.35,1.35,8.54+row*2,.28,trim,a);
  }
  hotel(p,79668,-18630,.42,92,34,93,0x48959c,cream);
  hotel(p,79784,-18412,.45,108,29,48,0x985546,cream);
  hotel(p,79468,-18938,1.30,96,31,84,0x3b718c,0xb9d5dc,1.5);
  gallery(p,[79556,-18915],[79651,-18723],b.y);
  gallery(p,[79651,-18723],[79710,-18612],b.y);
 }
}
