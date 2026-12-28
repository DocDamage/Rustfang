import {unit,gold,milk,cyan,red,wood,ink,candy,leaf} from './grift-kit.js';

function suite(f,y,c){
  for(const side of [-1,1]){
    const x=7.5*side;
    f.box(x,-1,4.7,5,y,.65,wood);
    f.box(x,-1,4.45,4.9,y+.65,.4,milk);
    f.paint(x,-.1,4.5,3,y+1.05,.1,c);
    for(const s of [-1,1])f.paint(x+s,-2.7,1.65,1,y+1.05,.24,0xffffff);
    f.box(x,-3.5,5,.25,y,2,wood);
    f.box(x,6,4,.85,y,1.1,wood);
    f.paint(x,6.2,3,.15,y+1.2,1.5,ink);
    f.paint(x,6.1,2.7,.12,y+1.3,1.25,cyan);
    f.box(3.9*side,-2.6,1.35,1.45,y,1.1,wood);
    f.ball(3.9*side,y+1.8,-2.7,.52,gold);
    f.box(2.7*side,4,.22,5,y,3.7,milk);
  }
}
function lounge(f,y,c){
  for(const k of [-1,1]){
    f.box(7*k,3,4,2,y,.86,c);
    f.box(7*k,4,4,.4,y,1.7,c);
    f.box(7*k,.6,3,1.4,y,.68,wood);
    f.paint(7*k,.6,3.2,1.6,y+.68,.09,milk);
    f.box(9.5*k,-5,1.6,1.6,y,1.25,wood);
    f.ball(9.5*k,y+2,-5,1.2,leaf);
  }
}
function shop(f,y,c){
  for(const k of [-1,1]){
    f.box(8*k,1,2,10,y,1,wood);
    for(let j=0;j<3;j++){
      f.paint(8*k,1,2.25,10,y+1+j*.85,.11,milk);
      for(let i=0;i<7;i++)f.paint(8*k,i*1.4-3,1.3,1,y+1.12+j*.85,.58,candy[(i+j)%5]);
    }
    f.box(k*4,-3,2,2,y,1.2,c);
    f.paint(k*4,-3,1,.5,y+1.2,.64,ink);
  }
}
export function interiors(p,b,levels,c,title){
  const {x,z,angle}=b.a,h=4*levels+1;
  b.a.asset=levels>4?'hotel':'storefront';
  b.a.levels=levels;
  const [X,Z]=b.at(0,-5.5);
  (p.lifts??=[]).push({host:b.a,x:X,z:Z,levels});
  for(const k of [-1,1]){
    b.box(11.35*k,0,.3,17,0,h,c);
    b.box(7.5*k,8.35,8,.3,0,h,c);
  }
  b.box(0,-8.35,23,.3,0,h,c);
  b.box(0,8.35,7,.3,3.7,h-3.7,c);
  for(let r=0;r<levels;r++){
    const y=4*r,col=candy[(r+levels)%5];
    if(r)b.box(0,0,22.5,16.6,y-.24,.24,0x9f7561);
    b.paint(0,1,4,13,y+.025,.025,col);
    b.paint(0,-5.5,5,4.8,y+.04,.045,cyan);
    for(const s of [-1,1]){
      b.paint(2.55*s,-5.5,.15,5,y+.095,.03,gold);
      b.paint(5*s,0,2.5,1,y+3.63,.11,milk);
      b.paint(2.65*s,-8,.25,.3,y,3.7,gold);
      b.paint(s*1.2,-8,2.2,.24,y,3.65,ink);
    }
    const f=unit(p,x,z,'furnishings',angle);
    f.a.host=b.a;
    if(r&&levels>4)suite(f,y,col);
    else if(!r&&levels>4||r&&r%2)lounge(f,y,c);
    else shop(f,y,c);
    if(title&&r===0)b.paint(0,-7.7,3,.14,2.2,.6,gold);
  }
}
export function liftAt(p,b){
  for(const l of p.lifts??[])if(!l.host.ruin?.down&&Math.abs(l.x-b.x)<2.5&&Math.abs(l.z-b.z)<2.5&&
    b.y>=-.3&&b.y<l.levels*4)return l;
}
