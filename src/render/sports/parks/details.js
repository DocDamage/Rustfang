import {furnishing,iron,steel,white,red,sun,wood,sides,pi} from './kit.js';
import {profile} from './paint.js';
import {graphics} from './signs.js';
import {bench,cooler,fan,flag,perimeter,tower,tree} from './sideline.js';
import {bowl,college,terrace} from './stands.js';

function basketball(k,a,p,sign){
 const {box,oval,rod,flat,rng}=k,street=a.style==='rucker',cage=a.style==='cage',D=a.rim??13.56;
 const w=cage?9.2:street?15:13;
 // Keep both school boards and their fans on the live match layer so the
 // software renderer can refresh scores while caching the gym structure.
 if(a.indoor&&a.campus)for(const s of sides){
  sign.board(s*20.38,0,9.37,7.58,3.46,-s*pi/2);
  for(const t of sides)for(let i=0;i<7;i++)for(let j=-6;j<=6;j++){
   if(rng()<.57)fan(k,s*(11.91+i),t*10+j*.74,.64+i*.6,-s*pi/2,p.primary,true,i>3);
  }
 }
 if(a.name){
  sign.mural(0,-16.66,1.79,cage?10.9:13,2.23,0);
  tower(k,0,-18.4,6.45,sign.board);
  for(let j=-2;j<=2;j++)if(j)tree(k,j*w*.438,-19.2,6.4+rng()*3.3);
 }else{
  sign.mural(0,-D-2.1,1,9.2,1.43,0);
  for(const s of sides){
   if(!a.indoor)for(let j=0;j<4;j++)tree(k,s*(2.7+1.84*j),-D-5-rng()*2,5+rng()*4);
   for(let j=0;j<3;j++)fan(k,s*(5.36+j*.8),-D-2.6,flat(s*6,-D-2.6),0,p.primary,false);
  }
  for(const t of sides)rod(t*4.28,-D-2.1,-.25,t*4.28,-D-2.1,1.82,.05,steel);
 }
 for(const s of sides){
  const y=flat(0,s*D);
  if(a.name){
   for(let j=-1;j<=1;j++){
    const z=s*(15.2-.65);
    rod(.063*j,z-.58*s,y+3.3,.063*j,z+.61*s,y+2.46,.042,steel);
   }
   box(0,s*15.2,y,.36,.38,1.91,p.primary);
   for(let i=0;i<12;i++){
    const pt=(n,r,Y)=>[Math.sin(n*pi/6)*r,s*D+Math.cos(n*pi/6)*r,y+Y];
    for(const q of sides)rod(...pt(i,.223,3.03),...pt(i+q,.136,2.65),.009,white);
    rod(...pt(i,.232,3.06),...pt(i+1,.232,3.06),.023,red);
   }
   for(let i=-2;i<=2;i++){
    const x=i*(w*2-1)/5;
    sign.mesh(x,s*16.97,cage?2.5:1.5,(w*2-1)/5,cage?5:3,0);
   }
   for(const q of sides){
    if(!cage)terrace(k,s*9.1,q*9,s,street?6:4,p.primary,sign);
    sign.mesh(s*w,q*10.23,cage?2.5:1.5,13.25,cage?5:3,-s*pi/2);
    if(cage)for(let i=0;i<11;i++)fan(k,s*8.71,q*(4.2+i*.96),flat(s*8.71,q*6),-s*pi/2,p.primary,false);
   }
   for(let j=0;j<4;j++){
    const x=s*(6.9+j*(w-7)/4);
    fan(k,x,-16.22,flat(x,-16.22),0,p.primary,false);
   }
   flag(k,s*(w-.6),-16.1,p.primary,5.34);
  }else{
   const side=a.title.includes('East')?1:-1;
   if(s!==side&&!p.edge)continue;
   bench(k,s*8.11,-4.1,p.primary,s);
   for(const z of [-4.93,-4.21,-3.57])fan(k,s*8.11,z,flat(s*8.11,z)+.52,-s*pi/2,p.primary);
  }
  cooler(k,s*8.02,-6,p.primary);
  // Scorer's tabletop, folded towels and three-ball storage rack.
  const x=8.13*s,z=6.12,b=flat(x,z);
  for(const n of sides)rod(x,z+n*.62,b,x,z+n*.62,b+.69,.027,iron);
  box(x,z,b+.68,.61,1.65,.08,wood);
  for(const n of [-1,0,1]){
   oval(x,z+n*.32,b+.886,.279,.279,.279,0xf15b22);
   box(x,z+n*.32,b+.88,.26,.015,.03,iron);
  }
 }
}
function racquets(k,a,p,sign){
 const {flat,box,rod,oval}=k,W=p.small?4.16:6.72,D=p.small?7.76:16.45;
 for(const s of sides){
  const x=s*W,y=flat(x,0);
  bench(k,x,-3.26,p.primary,s);cooler(k,x,-1.13,s<0?red:0x177dbb);
  for(const j of sides){
   const tx=x+j*.28;
   rod(tx,.3,y,tx,.15,y+2.01,.04,iron);rod(tx,-.35,y,tx,-.13,y+2.01,.04,iron);
  }
  for(let j=1;j<=6;j++)box(x,-.3+j*.022,y+j*.265,.57,.063,.052,steel);
  box(x,0,y+1.86,.69,.61,.084,white);box(x+s*.31,0,y+1.93,.06,.61,.54,p.primary);
  if(s<0)fan(k,x,0,y+1.96,pi/2,white);
  if(a.arena){
   for(let i=-2;i<=2;i++)sign.ribbon(s*11,i*5.9,.88,5.82,1.45,-s*pi/2,(i+2)%3);
   for(let i=0;i<16;i++)fan(k,s*12.05,-11.66+i*1.54,1.15,-s*pi/2,p.primary,true);
   box(s*12,0,0,2.06,28,1.16,iron);
  }
  for(let j=0;j<3;j++)oval(x,-2.64+j*.135,flat(x,-3.26)+.57,.1,.1,.1,0xe6ff31);
  for(let j=0;j<3;j++)fan(k,s*(W-.05),-4.25+j*.53,flat(x,-3.26)+.532,-s*pi/2,p.primary);
 }
 const Y=flat(0,-D);
 {
  box(0,-D,Y-.1,W*1.89,.076,2.19,p.primary);
  sign.ribbon(0,-D+.06,Y+1.04,W*1.48,1.13,0);
  for(const s of sides)rod(s*W*.94,-D,Y-.3,s*W*.94,-D,Y+2.25,.051,iron);
 }
 if(a.name&&!a.arena){
  tower(k,0,-D-1,5.68,sign.board);
  for(const s of sides)for(let j=0;j<5;j++)tree(k,s*(W+4.3),-15+7*j,5+4*k.rng());
 }
}
function diamond(k,a,p,sign){
 const {flat,box,rod,oval,rng}=k,D=a.plate??0,R=p.soft?12.93:19.4;
 for(const [x,z] of [[R,D-R],[-R,D-R],[0,D-R*2]]){
  box(x,z,flat(x,z)+.082,.52,.52,.105,white,pi/4);
 }
 box(0,D,flat(0,D)+.071,.54,.43,.034,white);
 const mound=D-(p.soft?13.1:18.44);
 oval(0,mound,flat(0,mound)+.057,5.15,5.15,.3,0xc27a54);
 box(0,mound,flat(0,mound)+.202,.71,.21,.04,white);
 for(const s of sides){
  const X=s*(a.major?28:16);
  if(a.name){
   for(let j=-5;j<=5;j+=2){
    box(X+j,D-1.14,.44,1.74,.57,.15,wood);
    fan(k,X+j,D-1.14,.59,pi,p.primary);
    rod(X+j,D-1.55,.05,X+j+.37,D-1.54,.98,.043,wood);
   }
   sign.ribbon(X,D-1.68,2.87,11.93,.62,pi,0);
   cooler(k,X-4.52,D-2.12);
  }
  for(let j=0;j<4;j++){
   const x=s*(5+j*1.58);
   fan(k,x,D+4.83,flat(x,D+4.83),pi,p.primary,false);
  }
 }
 if(a.major)return;
 const fence=p.soft?54:a.name?72:90;
 for(let j=-9;j<=9;j++){
  const t=j*.082,x=Math.sin(t)*fence,z=D-Math.cos(t)*fence,y=flat(x,z),len=fence*.081;
  if(!a.name&&Math.abs(j)>6)continue;
  const X=x+Math.cos(t)*len/2,Z=z+Math.sin(t)*len/2;
  rod(X,Z,flat(X,Z)-.19,X,Z,y+2.36,.046,iron);
  box(x,z,y-.15,len+.1,.13,2.23,p.primary,-t);
  box(x,z,y+2.08,len+.15,.19,.094,sun,-t);
  if(j%2===0)sign.ribbon(x-.13*Math.sin(t),z+.13*Math.cos(t),y+1,len-.2,1.18,-t,(j+10)%3);
  if((a.name||a.title==='Chapel Park')&&Math.abs(j)>1)tree(k,x*1.05,z-3,5+rng()*5);
 }
 tower(k,0,D-fence-.7,11.77,sign.board);
 for(const s of sides)flag(k,s*7.68,D-fence+.11,p.primary,9);
}
export function dressPark(group,a,land){
 const k=furnishing(group,a,land),p=profile(a),sign=graphics(k,a);
 if(a.major||a.arena)bowl(k,a,sign);
 if(a.sport==='basketball')basketball(k,a,p,sign);
 else if(a.sport==='tennis'||p.small)racquets(k,a,p,sign);
 else if(p.diamond)diamond(k,a,p,sign);
 else if(a.name){
  const W=a.sport==='football'?26.5:31;
  perimeter(k,sign,W,a.d,p.primary,a.sport);
  tower(k,-12,-a.d-2.23,12.83,sign.board);
 }else{
  college(k,a,p,sign);
  if(a.campus&&a.sport==='football'){
   for(const s of sides)for(const t of sides)for(let i=0;i<7;i++){
    for(let j=-15;j<=15;j++)if(k.rng()<.56){
     const x=s*(41.96+i),z=18*t+j*.87;
     fan(k,x,z,.64+i*.48+(i===0&&Math.abs(j)<8?.2:0),-s*pi/2,p.primary,true,i>2);
    }
   }
  }
  const W=p.edge?25.45:a.sport==='football'?26.3:30.22;
  for(const s of sides){
   for(const q of sides)flag(k,W*s,q*a.goal,p.primary,1.78);
   const x=W*s;
   bench(k,x,s*9,p.primary,s);cooler(k,x,s*7);
   for(let j=-1;j<=1;j++)fan(k,x,s*9+j*.58,k.flat(x,s*9)+.54,-s*pi/2,p.primary);
   for(const q of sides){
    const y=k.flat(x,q*16);
    k.box(x+s*.075,q*16,y-.14,.12,8.1,1.25,iron);
    sign.ribbon(x,q*16,y+.57,8,.95,-s*pi/2,q===1?1:0);
   }
  }
  if(p.edge){
   tower(k,-9,-a.goal-2,7,sign.board);
   for(const q of sides)for(const s of sides)for(let j=0;j<5;j++){
    tree(k,s*(5+j*4),q*(a.goal+6+k.rng()*3),6+k.rng()*6);
   }
  }
 }
 if(a.name&&!a.outer&&!p.small&&!['tennis','basketball'].includes(a.sport)){
  for(const s of sides)for(const q of sides)terrace(k,(a.w+.5)*s,10*q,s,['track',
    'quigley'].includes(a.style)?10:4,p.primary,sign);
 }
 k.finish();
 return k.root;
}
