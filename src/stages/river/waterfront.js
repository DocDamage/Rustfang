import {site,brick,steel,cream,gold,stone,glass} from '../elm-city/region/kit.js';
import {marquee} from './concert.js';
const iron=0x263340;
function sub(p,x,z,yaw,length,historic=false){
 const b=site(p,x,z,yaw,0),r=historic?4.1:5;
 b.a.hull={length,r,historic};
 // Only the dry portion of the hull is walkable. The renderer lofts the
 // pressure hull and tapered stern through matching stations.
 for(let j=-9;j<=9;j++){
  const u=j/9,half=r*Math.sqrt(1-Math.pow(Math.abs(u),3)*.81);
  b.box(0,u*length*.47,half*1.8,length/19,-4,4+half*.72,iron);
  b.a.boxes.pop();
 }
 for(const k of [-1,1])for(let j=-4;j<=4;j++){
  b.paint(k*(r-.25),j*5.8,.19,4,.4,.24,0x101924);
  b.paint(k*(r-.26),j*5.8,.18,.2,.38,.31,steel);
 }
 b.box(0,-length*.09,2.75,12,2,6.7,iron);
 b.box(0,-length*.09,3.1,12.6,8.65,.42,0x51616b);
 for(const k of [-1,1]){
  b.paint(k*1.41,-length*.09,.09,8,7.1,.44,0x98bdc6);
  b.box(k*3.3,length*.4,5.6,3.4,.5,.34,iron);
 }
 for(let i=0;i<4;i++){
  b.box(.25*(i%2),-length*.09+i*1.9-3,.24,.28,9,2.1+i%3,steel);
  b.paint(.25*(i%2),-length*.09+i*1.9-3,.32,.5,11+i%3,.26,cream);
 }
 b.box(0,length*.41,.6,5,.9,4.8,iron);
 if(historic){
  // Museum deck walk, handrails, forward and aft visitor shelters.
  b.paint(0,0,2.8,65,3.24,.13,0x464e54);
  for(const k of [-1,1]){
   b.paint(k*1.21,0,.095,64,3.37,.036,0xebd9a6);
   for(let j=-6;j<=6;j++){
    b.paint(k*2.3,j*4,.35,1.36,2.48,.12,0x101822);
    b.paint(k*1.32,j*4,.27,.55,3.4,.15,steel);
   }
  }
  for(const d of [-29,29]){
   b.paint(0,d,3.2,3.7,3.35,1.9,iron);
   b.paint(0,d,3.4,3.9,5.25,.22,0x788997);
   b.paint(0,d,3.23,3.72,4.32,.53,0x71949a);
  }
  for(let k=-1;k<=1;k+=2){
   for(let z=-26;z<28;z+=3)b.paint(1.52*k,z,.065,.065,3.28,1.03,cream);
   for(let h of [3.78,4.25])b.paint(1.52*k,.5,.055,54,h,.055,steel);
   const a=site(p,...b.at(k*1.42,-length*.09),yaw+k*Math.PI/2,0);
   a.sign('571',0,.15,6);a.a.bill={w:4.4,accent:0xffffff,number:true};
  }
 }
}
function museum(p,b){
 b.frame(76,22,8,0xb9ad94,12,8);
 b.box(0,0,25,23,8.6,2.4,steel);
 marquee(b,'SUBMARINE FORCE MUSEUM',11.7,8.9,28,0x419dc8);
 for(const k of [-1,1]){
  for(let j=0;j<3;j++){
   const u=k*(12+j*9);
   b.box(u,0,6,2,0,1,steel);
   const model=site(p,...b.at(u,0),b.a.angle+Math.PI/2,b.y+1);
   model.a.coastOwner=b.a;
   model.a.scaleModel={len:5.5,r:.52,y:.78,tint:j===1?gold:iron};
   b.paint(u,1.15,5.5,.18,.3,.55,0x213945);
   b.paint(u,1.26,4,.04,.52,.09,cream);
   b.paint(u,0,1,.7,2.1,.78,iron);
   b.paint(u,-10.5,6,.35,2,3,j===1?cream:glass);
  }
 }
 // Faceted entry canopy, glazed clerestory and brass gallery dividers.
 for(const k of [-1,1]){
  b.paint(k*22,11.52,31,.3,5.6,1.7,0x235672);
  b.paint(k*22,11.75,31,.38,7.31,.21,cream);
  for(let u=7;u<38;u+=3)b.paint(k*u,11.83,.18,.46,5.47,2.1,cream);
  for(let u=9;u<38;u+=9){
   b.paint(k*u,11.8,.58,.9,.03,7.84,steel);
   b.paint(k*u,12.28,.18,.11,1.8,5.8,gold);
  }
  for(let j=-2;j<=2;j++)b.paint(k*19,j*4,33,.18,7.5,.21,cream);
 }
 b.box(0,14,17,6,6.25,.46,steel);
 b.paint(0,17,17,.29,6.41,.15,gold);
 const arch=site(p,...b.at(0,22),b.a.angle,b.y);
 arch.a.hoops=true;
 for(const k of [-1,1])arch.box(k*5.8,0,.8,1.3,0,6,steel);
 arch.box(0,0,5,.7,11.72,.52,steel);
 const walk=site(p,69169,-8915,.294,0);
 walk.box(0,0,7,68,1.4,.98,stone);
 walk.box(24,-8,47,6,1.42,.96,stone);
 for(let j=-3;j<=3;j++)for(const k of [-1,1]){
  walk.box(k*2.85,j*10,.65,.65,-5,6.4,iron);
  walk.paint(k*3,j*10,.48,.48,2.38,.66,gold);
  if(j!==-1||k<0)for(let i=-2;i<=2;i++)
   walk.paint(k*3.28,j*10+i*1.84,.095,.095,2.38,1.02,steel);
  if(Math.abs(j)<3&&(j!==-1||k<0))walk.paint(k*3.28,j*10,.1,10,3.36,.1,cream);
 }
 for(const k of [-1,1]){
  walk.box(-10,k*29,17,2.6,2.02,.78,steel);
  for(const j of [-1,1]){
   for(let i=0;i<9;i++)walk.paint(-2-i*2,k*29+j*1.2,.085,.085,2.8,1.05,cream);
   walk.paint(-10,k*29+j*1.2,16,.09,3.79,.09,gold);
  }
  for(let i=-3;i<=3;i++)walk.paint(k*2.32,i*9,.09,8.94,2.38,.046,cream);
 }
 for(let i=-8;i<=8;i++)walk.paint(0,i*3.95,6.8,.09,2.382,.025,steel);
 sub(p,69148,-8911,.294,97.5,true);
 const exhibit=site(p,69291,-9028,.3,b.y);
 exhibit.box(0,0,13,10,0,.8,stone);
 exhibit.box(0,0,9,3,.8,7.3,iron);
 exhibit.box(0,0,10,3.5,8.1,.4,steel);
 exhibit.paint(0,0,1,1,8.5,4,iron);
 exhibit.sign('GEORGE WASHINGTON',0,1.8,4);
 for(let i=0;i<3;i++){
  const m=site(p,69214+i*11,-8974,.294,b.y);
  m.box(0,0,3,14,0,.6,stone);
  m.box(0,0,2,12,.6,1.35,iron);m.a.boxes.pop();
  m.a.scaleModel={len:12,r:1,y:1.52,tint:[0x355365,0x5c6959,iron][i]};
  m.paint(0,4,.19,1.22,1.6,1.52,steel);
  m.box(0,-1,.85,2,2.04,1.45,steel);
  m.paint(0,-1,.12,.11,3.49,1.08,iron);
 }
}
function campus(p,b){
 b.frame(90,60,14,brick,18,16);
 marquee(b,'SUBASE NEW LONDON',31,10.5,34,0x87b9d7);
 for(const k of [-1,1])for(let j=0;j<4;j++){
  b.box(k*(15+8*j),0,5,18,0,1.4,steel);
  b.box(k*(15+8*j),0,3,14,1.4,2,stone);
 }
 // Composite campus scenery along the real riverbank. No operational facility plan.
 for(const [x,z] of [[68940,-9430],[68784,-9750],[68718,-10100]]){
  const pier=site(p,x-47,z,0,0);
  pier.a.pier=true;
  for(const k of [-1,1]){
   pier.paint(0,k*4.88,154,.45,2.32,.07,gold);
   for(let j=-7;j<=7;j++){
    pier.paint(j*10,k*5.45,1.7,.58,.05,2.25,iron);
    pier.paint(j*10,k*5.73,1.32,.08,1.86,.3,cream);
    pier.paint(j*10,k*4.4,.75,.75,2.35,.7,steel);
    pier.paint(j*10,k*4.4,1.13,.72,3.05,.18,iron);
   }
  }
  for(let i=-24;i<=24;i++)pier.paint(i*3,0,1.85,.24,2.32,.05,cream);
  pier.box(0,0,154,11,1.35,.96,stone);
  for(let j=-7;j<=7;j++){
   pier.box(j*10,0,1.4,8,-6,7.35,iron);
   pier.paint(j*10,4.6,1,1,2.31,.68,gold);
  }
  sub(p,x-62,z+18,Math.PI/2,105);
  pier.paint(88,0,25,118,.82,1.48,stone);
  // Apron behind the wharf, outside the center of the approach.
  pier.paint(177,0,155,132,2.252,.019,0x646970);
  for(let j=0;j<7;j++){
   pier.paint(114+j*21,0,.16,130,2.274,.019,0x484d55);
   pier.paint(177,-60+j*20,154,.14,2.274,.019,0x484d55);
  }
  for(const k of [-1,1]){
   pier.paint(105,k*30,1.12,55,2.31,.06,gold);
   for(let i=0;i<11;i++)pier.paint(103,k*(4+i*5),3.16,.37,2.31,.048,cream,k*.68);
  }
  for(let i=0;i<5;i++){
   const cargo=site(p,x+77,z+22+i*9,.22,2.25);
   cargo.box(0,0,13,3,0,3,i%2?steel:0x985341);
   if(i%2===0){
    cargo.box(0,0,13,3,3,3,i?0x325876:0x8f4031);
    for(let j=-6;j<=6;j++)cargo.paint(j,0,.12,3.14,3.1,2.78,steel);
   }
   for(const k of [-1,1]){
    cargo.paint(k*6.51,0,.17,2.84,.12,2.75,0x5b666e);
    for(const m of [-1,1])cargo.paint(k*6.64,m*.84,.09,.1,.22,2.52,cream);
   }
   for(let j=-6;j<=6;j++)cargo.paint(j,0,.14,3.15,.08,2.85,iron);
  }
  const crane=site(p,x-8,z,0,2.31);
  crane.a.gantry=true;
  crane.box(0,0,3,3,0,24,gold);
  crane.box(0,0,5,5,0,2.4,iron);
  crane.box(0,0,1.5,2,24,11,gold);
  crane.paint(-34,0,.38,2.42,23.71,3.5,gold);
  crane.paint(10,0,.38,2.42,23.71,3.5,gold);
  crane.paint(0,0,1.69,2.23,35,.44,0xd74830);
  crane.box(8,0,5.2,4.4,18.5,4.25,steel);
  for(const k of [-1,1]){
   crane.paint(k*1.64,0,.34,3.53,2,19,0xc98014);
   crane.paint(-3,k*2.08,5.6,.21,17.4,.68,iron);
   for(let j=0;j<4;j++)crane.paint(-5+j*1.3,k*2.05,.13,.15,18,4,iron);
  }
  crane.paint(-30,0,3.7,3,21,.93,iron);
  crane.paint(-30,0,1.62,1.45,9.4,1.66,gold);
  crane.box(-12,0,45,2,22,2,gold);
  crane.box(-3,0,5,4,18,4,glass);
  crane.box(-30,0,.23,.23,10,12,steel);
  for(let j=0;j<3;j++){
   const block=site(p,x+122+j*95,z-20+j*12,.25,2.25);
   block.frame(64,72,12+j*3,j===1?stone:brick,17,12);
   block.box(0,0,24,12,13+j*3,3,steel);
   for(const k of [-1,1]){
    block.paint(k*20,36.5,21,.41,7,4+j*2,0x406475);
    for(let m=10;m<=30;m+=3)block.paint(k*m,36.8,.22,.31,7,4+j*2,cream);
    block.paint(k*20,36.9,21,.46,6.6,.42,gold);
    block.paint(k*9,36.7,.47,.42,0,10,gold);
    for(let f=-2;f<=2;f++)block.paint(k*22,f*13,6.4,7,13+j*3,1.46,steel);
   }
  }
 }
}
export function waterfront(p,o,b){
 if(o.kind==='museum')museum(p,b);
 else campus(p,b);
}
