import {auditorium,forecourt} from './fitout.js';
import {site,brick,steel,cream,stone,wood,glass,gold} from '../elm-city/region/kit.js';
const ink=0x182333,white=0xfff6e6;
export function marquee(b,title,v,y,w,accent){
 b.box(0,v,w,.85,y-1.5,3,ink);
 for(const d of [-1.55,1.55])b.paint(0,v+.48,w+.42,.22,y+d,.16,accent);
 b.sign(title,0,v+.52,y);
 b.a.bill={w:w*.97,accent};
}
export function stage(b,w,z,h,accent){
 b.a.concertRig={w,z,h,accent};
 b.box(0,z,w,7,0,1.3,ink);
 b.box(0,z-3,w,.7,1,h,0x451827);
 b.box(0,z+1,w+2,.6,h,.58,steel);
 for(const k of [-1,1]){
  b.box(k*(w/2-.5),z+1,.52,.65,1,h,steel);
  for(let j=0;j<4;j++)b.box(k*(w*.5-1.3),z+2,1.5,1.25,1.3+1.25*j,1.16,ink);
  for(let i=0;i<3;i++)b.paint(k*w*(.18+i*.1),z+1.2,.65,.86,h-.5,.45,i===1?white:accent);
 }
 for(let i=-12;i<=12;i++){
  const size=1+Math.abs(Math.sin(i*2.7+.6))*(h-3);
  b.paint(i*w/34,z-2.53,w/49,.21,1.6,size,i%3?accent:white);
 }
 // Monitor wedges and kit riser. Performers carry their microphones.
 for(const u of [-1,0,1]){
  b.box(u*w*.26,z+3,1.45,.76,1.3,.5,steel);
 }
 b.box(0,z,3,2,1.3,.48,steel);
 for(const k of [-1,1]){
  // Pleated wings and floor lights frame the changing backdrop.
  for(let j=0;j<6;j++){
   const u=k*w*(.386+j*.019);
   b.paint(u,z-2.22+(j%2)*.34,w*.02,.55,1.33,h-1.44,j%2?0x992843:0x5e1835);
  }
  for(let j=0;j<7;j++)b.paint(k*w*(.03+j*.069),z+3.48,w*.054,.19,.83,.22,j%2?accent:white);
  b.paint(k*w*.285,z-.91,w*.133,1.3,1.3,1.54,ink);
  b.paint(k*w*.285,z-.22,w*.123,.09,1.55,.86,0x48505c);
  b.paint(k*w*.285,z-.2,w*.117,.12,2.51,.13,gold);
 }
 b.paint(0,z+3.5,w,.16,.27,.11,accent);
}
function seats(b,W,D,n,accent){
 for(const k of [-1,1])for(let i=0;i<n;i++){
  const u=k*(W-3-(n-i)*1.9),h=1+i*1.02;
  for(const end of [-1,1]){
   const depth=D-10,v=end*(D/2+1);
   b.box(u,v,1.94,depth,0,h,0x616570);
   b.paint(u+k*.44,v,.44,depth,h,.73,i%5===0?cream:accent);
   for(let j=-depth/2+4;j<depth/2;j+=6)b.paint(u,v+j,1.9,.62,h,.09,white);
  }
 }
}
function arena(p,o,b){
 const {W,D, x}=o,accent=x<0?0xad343a:x>30000?0xb26cf2:0x1977a2;
 const h=x<0?24:28;
 b.frame(2*W,2*D,h,x<0?brick:stone,18,15);
 b.box(0,0,W*1.6,D*1.56,h+1.1,1.6,0x728290);
 for(let j=-5;j<=5;j++)b.paint(j*W*.14,0,.5,D*1.54,h+2.7,.35,cream);
 for(const k of [-1,1]){
  b.box(k*(W-6),D+1,10,6,0,h+2,steel);
  b.paint(k*(W-6),D+4.1,7,.25,2,h-2,accent);
  b.box(k*(W*.5),D+3,W-10,6,6.3,.6,steel);
  b.paint(k*(W*.5),D+6.1,W-10,.32,6.38,.25,gold);
  for(let j=11;j<W-10;j+=4){
   b.paint(k*j,D+.76,3.8,.24,7,10,glass);
   b.paint(k*j,D+.96,.3,.3,7,10,white);
  }
  b.paint(0,k*(D+.71),W*2,1,17,2.2,accent);
  b.paint(0,k*(D+.71),W*2,1,h-2,1.5,white);
 }
 marquee(b,o.title,D+1.36,13,42,accent);
 if(x>0&&x<30000){
  // Asylum Street arcade with an open central drive and second-storey link.
  const link=site(p,...b.at(0,D+37),o.yaw,b.y);
  for(const k of [-1,1]){
   link.box(k*30,0,28,46,0,17,0xac8971);
   for(let j=0;j<5;j++){
    link.paint(k*30,0,28.3,46.3,1.1+j*3.2,1.8,0x34576c);
    link.paint(k*30,0,28.5,46.5,3+j*3.2,.32,cream);
   }
  }
  link.box(0,0,33,9,10,5,glass);
  link.paint(0,0,33,9.4,10,.42,white);
  link.paint(0,0,33,9.4,15,.42,white);
 }
 forecourt(o,b);
 seats(b,W,D,11,accent);
 for(const k of [-1,1]){
  // Lit upper suites, flags, acoustic ribs and guard rails.
  b.paint(k*(W-3),0,5.5,D*1.85,13,.75,steel);
  b.paint(k*(W-3),0,5.5,D*1.85,18,.75,cream);
  for(let i=-5;i<=5;i++){
   const v=i*D*.16;
   b.paint(k*(W-5.3),v,.71,D*.15,13.8,4.2,0x386079);
   b.paint(k*(W-5.8),v,.28,D*.15,14.3,.25,gold);
   b.paint(k*(W-5.7),v,.45,.38,13.5,4.5,cream);
  }
  for(const end of [-1,1]){
   for(let j=0;j<6;j++){
    const u=k*(13+j*6.5);
    b.paint(u,end*(D-1.17),4.1,.22,h-12,8,j%2?accent:ink);
    b.paint(u,end*(D-1.34),3.7,.22,h-11,.45,white);
    b.paint(u,end*(D-1.34),1.33,.22,h-9,3.35,gold);
   }
  }
 }
 // Four suspended scoreboards and roof trusses over an open fighting floor.
 for(let i=-3;i<=3;i++)b.box(0,i*12,2*W,1,h-2.7,.65,steel);
 b.box(0,0,13,13,14,6,ink);
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2,sign=site(p,o.x,o.z,o.yaw+a,b.y);
  sign.paint(0,6.58,13,.2,14.1,.46,accent);
  sign.a.coastOwner=b.a;
  sign.paint(0,6.58,13,.2,19.83,.18,gold);
  sign.paint(6.46,6.46,.27,.27,20,h-22,steel);
 }
 stage(b,40,-D+9,14,accent);
 if(x>30000)return;
 b.paint(0,0,29,60,.03,.055,0xc2e3ed);
 for(const v of [-10,0,10])b.paint(0,v,29,.32,.09,.04,v?0x3562aa:0xa82e43);
 for(const k of [-1,1]){
  // Keep the central vehicle lane open between the split end boards.
  b.paint(0,k*26,29,.15,.103,.04,0xb02737);
  b.paint(0,k*25,4,2,.105,.036,0x78b6df);
  for(const side of [-1,1]){
   b.box(side*11.3,k*30,6.4,.32,.03,1.21,white);
   b.paint(side*11.3,k*30,6.6,.36,1.24,.15,accent);
   b.paint(side*11.3,k*30,6.6,.36,.12,.15,gold);
  }
  for(let j=-6;j<=6;j++){
   b.paint(k*14.5,j*4.88,.14,.11,1.33,1.46,steel);
   b.paint(k*14.35,j*4.88,.078,3.7,.43,.45,j%2?accent:0x204264);
  }
  b.paint(k*14.5,0,.11,59,2.76,.08,cream);
  b.box(k*14.5,0,.26,60,.03,1.2,white);
  b.paint(k*14.5,0,.29,60,1.23,.14,gold);
  for(const v of [-20,20])b.paint(k*7,v,1.2,1.2,.09,.05,0xa82e43);
 }
 b.a.rink=true;
}
function amphitheater(o,b){
 const {W,D,kind,title}=o,tent=kind==='tent',color=tent?0xe45e42:0xb83767;
 stage(b,48,-D+12,17,color);
 b.box(0,-D+4,58,10,0,22,ink);
 for(const k of [-1,1]){
  b.box(k*31,-D+9,6,20,0,22,steel);
  b.paint(k*31,-D+19.2,6,.5,5,14,color);
  b.box(k*28,D-4,27,8,0,6,brick);
  for(let u=18;u<=38;u+=5)b.paint(k*u,D+.1,4,.26,1,3,ink);
 }
 marquee(b,title,-D+17,20,46,color);
 // Radial seating banks with three open aisles to the mixing platform.
 for(let row=0;row<12;row++){
  const r=31+row*2.42;
  for(let i=-8;i<=8;i++){
   if(i%5===0)continue;
   const a=i*.128,u=Math.sin(a)*r,v=Math.cos(a)*r-D+15;
   const h=.45+row*.68;
   b.box(u,v,r*.124,2.38,0,h,stone,a);
   b.paint(u,v,r*.119,1.18,h,.65,row%4?0x275574:color,a);
  }
 }
 const n=tent?12:8;
 for(let i=0;i<n;i++){
  const a=i*Math.PI*2/n,u=Math.sin(a)*W*.91,v=Math.cos(a)*D*.88;
  b.box(u,v,1.2,1.2,0,tent?31:23,steel);
  b.paint(u,v,1.35,1.35,tent?31:23,1,color);
 }
 // Front-of-house sound desk with an open vehicle lane on either side.
 const mix=-D+15+64;
 b.box(0,mix,8,4,0,1.14,ink);
 for(let j=-7;j<=7;j++){
  b.paint(j*.47,mix,.32,3,1.15,.12,steel);
  b.paint(j*.47,mix+.61*Math.sin(j*4),.25,.24,1.28,.1,j%2?color:white);
 }
 for(const u of [-2,2]){
  b.paint(u,mix-1.55,3,.23,1.28,1.57,ink);
  b.paint(u,mix-1.4,2.64,.13,1.49,1.17,0x52b6c0);
 }
 b.a.canopy={W,D,tent};
}
function hall(o,b){
 const {W,D,kind,title}=o,classic=kind==='classic',modern=kind==='loft'||kind==='drama';
 const h=classic?19:kind==='theater'?22:12;
 const accent=classic?gold:modern?0x35c8c9:kind==='rock'?0xfc4054:0xe19540;
 b.frame(2*W,2*D,h,classic?cream:modern?steel:brick,Math.min(14,W*.84));
 stage(b,Math.min(38,W*1.35),-D+5,h*.68,accent);
 auditorium(o,b,h,accent);
 b.box(0,D+2,W*1.7,5,5.75,.58,ink);
 for(let i=0;i<2;i++)b.paint(0,D+4.58,W*1.72,.28,5.78+.38*i,.14,accent);
 marquee(b,title,D+1,8.5,Math.min(34,1.68*W),accent);
 for(const k of [-1,1]){
  if(classic){
   for(let i=0;i<4;i++){
    const u=k*W*(.55+i*.13);
    b.box(u,D+1,.95,1.3,0,h-1,0xd2ba8a);
    b.paint(u,D+1,1.45,1.7,h-2,.65,cream);
   }
   b.box(k*(W-3),-D+6,6,12,h,6,brick);
  }else{
   b.box(k*(W-.7),D+.6,1.2,1.8,0,h+2,ink);
   b.paint(k*(W-.7),D+1.6,.44,.25,1,h,accent);
  }
  b.box(k*(W-2.1),2,3,Math.min(12,D*.7),0,1.15,wood);
  b.paint(k*(W-2.1),2,3.33,Math.min(12,D*.7),1.15,.13,accent);
 }
 if(kind==='theater'||(classic&&W>30)){
  for(const side of [-1,1]){
   for(let row=0;row<12;row++){
    const v=-D+20+row*3.15,y=.25+row*.27;
    for(const bank of [0,1]){
     const u=(14+bank*15)*side;
     b.box(u,v,12,2.7,0,y,wood);
     b.paint(u,v+.48,12,.65,y,.91,0x7f2639);
     for(let j=-5;j<=5;j+=2)b.paint(u+j,v,1.7,1.1,y,.43,0xb4474d);
    }
   }
   for(let i=0;i<7;i++){
    b.paint(side*(W-.52),-D+6+9*i,.36,4,4,10,0x70253a);
    b.paint(side*(W-.8),-D+6+9*i,.31,.45,5,7,accent);
   }
  }
 }
 if(D>20){
  b.box(0,D-7,W*1.88,12,6,.68,wood);
  for(let i=0;i<4;i++)b.box(0,D-11+i*2,W*1.75,2,6.68,.8+i*.55,0x842934);
 }
}
export function concert(p,o,b){
 if(o.kind==='arena')arena(p,o,b);
 else if(['tent','shed'].includes(o.kind))amphitheater(o,b);
 else hall(o,b);
}
