import {iron,steel,white,wood,sun,sides,pi} from '../sports/parks/kit.js';
const pine=0x1f6349,amber=0xe7a84a,peacock=0x158a98,velvet=0x842d49;
function tree(k,x,z){
 const {rod,oval}=k;
 rod(x,z,.5,x,z,7,.29,wood);
 for(let i=0;i<11;i++){
  const a=i*2.4,y=5+i*.47,X=x+Math.cos(a)*2.1,Z=z+Math.sin(a)*2.1;
  rod(x,z,y*.62,X,Z,y,.11,wood);
  oval(X,Z,y,3.9,3.6,3.4,i%2?pine:0x45926b);
 }
}
function falls(k,x,z){
 const {oval,box,rod,rng}=k;
 for(let j=0;j<5;j++)for(let i=-5;i<=5;i++){
  oval(x+i*1.52,z-1.24*j,j*2.25+1,3.95,4.27,3.87,j%2?0x76554a:0x977358,i*.6);
  if(Math.abs(i)>3)continue;
  const X=x+i*1.4,Z=z-j*1.22+2.24;
  for(let m=0;m<4;m++)rod(X+m*.36,Z,j*2.25+1.91,X+m*.36,Z+1.34,j*2.25-.12,.21,[0x4bcfdd,0x97e6f2,0x53b8d3][m%3]);
  oval(X,Z+1.28,j*2.25+.25,2.3,1.04,.82,white,rng());
 }
 box(x,z+3.8,.24,18,3,.14,0x44b1bc);
}
function clock(k,x,z){
 const {box,rod}=k;
 box(x,z,.6,4.1,4.1,12,velvet);
 for(const h of [1.3,2.3,7.8,12.8])box(x,z,h,5.45,5.45,.33,amber);
 for(let j=0;j<8;j++)box(x,z,13+j*.37,6-j*.65,6-j*.65,.4,pine);
 for(let j=0;j<12;j++){
  const a=j*pi/6;
  box(x+Math.sin(a)*1.57,z+2.18,10.3+Math.cos(a)*1.57,.17,.09,.28,white);
 }
 for(const [dx,dy] of [[-1,.59],[1.2,.83]])rod(x,z+2.27,10.35,x+dx,z+2.27,10.35+dy,.095,amber);
}
export function resort(k,a){
 const {box,rod,oval,label,rng}=k,sky=a.destination.kind==='sun',color=sky?peacock:velvet;
 const x=42,z=-39;
 if(sky)falls(k,x,z);
 else clock(k,x,z);
 for(const s of sides){
  tree(k,x+s*12,z);
  const X=a.destination.W-9,U=X*s;
  label(U,-17,6,13.5,2.1,sky?s>0?'SKY   /   LOUNGE':'EARTH   /   CAFÉ':s>0?'GRAND PEQUOT':'CEDAR   /   CAFÉ',color);
  for(let i=-2;i<=2;i++){
   box(U+i*2.6,-20,0,2.54,1,5.25,wood);
   for(let j=0;j<4;j++){
    box(U+i*2.6,-19.3,.96+j,2.52,.68,.08,amber);
    for(let l=-2;l<=2;l++){
     const q=U+i*2.6+l*.42;
     box(q,-19.3,1.04+j,.26,.26,.57,[color,white,pine,amber][(l+2+j)%4]);
     box(q,-19.3,1.61+j,.14,.14,.19,white);
    }
   }
   box(U+i*2.5,-13,.55,1.52,1.38,.45,color);
   box(U+i*2.5,-12.4,.44,1.52,.32,1.34,color);
   rod(U+i*2.5,-13,.03,U+i*2.5,-13,.62,.2,amber);
  }
  for(let j=0;j<3;j++){
   const v=17+j*10;
   box(U,v,0,10,6,.06,color,pi/4);
   rod(U,v,0,U,v,1,.38,amber);
   box(U,v,1,4.4,2,.19,wood);
   for(const t of sides){
    box(U,v+t*2.2,0,5,1.36,.76,color);
    box(U,v+t*2.76,.76,5,.35,1.14,color);
   }
   rod(U,v,5,U,v,18,.072,steel);
   oval(U,v,5,2.25,2.25,1.8,amber);
  }
  for(let j=0;j<3;j++){
   const u=-32-j*12;
   for(let m=-2;m<=2;m++)box(u+m,-35+s*2,.02,.8,.82,.81,color);
  }
 }
 label(-44,-40,6.3,22,3.25,sky?'CASINO OF THE SKY':'GRAND PEQUOT   /   SALON',color);
 for(let i=0;i<126;i++){
  const a=i*2.4,r=6+rng()*18,u=r*Math.cos(a),v=r*Math.sin(a);
  const y=17.6-r*.12;
  rod(u,v,y,u,v,19,.034,amber);
  oval(u,v,y,.49,.49,sky?.53:1.1,sky?0xaffaff:amber);
 }
 for(let j=0;j<3;j++){
  const x=-32-12*j;
  box(x,-35,1.17,6.16,3.1,.1,sky?0x11596a:0x276543);
  for(let i=-2;i<=2;i++){
   box(x+i,-34.69,1.29,.41,.62,.02,white,i*.19);
   oval(x+i,-34.07,1.38,.34,.34,.21,i%2?amber:velvet);
  }
  label(x,-36,3.82,6,1.06,['BLACKJACK','ROULETTE','POKER'][j],color);
 }
}
