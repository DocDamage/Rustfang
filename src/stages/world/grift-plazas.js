import {unit,canopy,palm,red,milk,blue,sky,cyan,gold,wood,ink,pink,leaf,candy,tau} from './grift-kit.js';

function festival(p,x,z,c){
  const b=unit(p,x,z,'pennant strand');
  for(const k of [-1,1]){
    b.box(23*k,0,.5,.5,0,12,ink);
    b.ball(23*k,12,0,.86,gold);
    for(let j=0;j<5;j++)b.paint(23*k,0,.61,.61,j*2,1,c);
  }
  const pt=i=>[i*2.3,8+.04*i*i,0];
  for(let i=-10;i<10;i++){
    const [u,h]=pt(i),[U,H]=pt(i+1);
    b.pipe(pt(i),pt(i+1),.065,ink,4);
    b.pipe([(u+U)/2,(h+H)/2,0],[(u+U)/2,(h+H)/2-1.6,0],.94,i%2?c:gold,4,.04);
    b.ball(u,h,0,.18,milk);
  }
}
function garden(p,x,z,c,i){
  const b=unit(p,x,z,'parade planter',i%2?-.35:.35);
  b.box(0,0,11,5,0,.95,milk);
  b.box(0,0,10.6,4.6,.95,.58,leaf);
  for(let j=-4;j<=4;j++){
    b.ball(j,1.55,1,.49,j%2?c:gold);
    b.ball(j,1.55,-1,.49,j%2?milk:c);
    if(j%2===0)b.ball(j,2,0,1.26,leaf,1.3+j*j/10);
  }
  for(const s of [-1,1]){
    for(let j=-2;j<=2;j++)b.paint(0,s*(3.4+j*.18),5,.15,.72,.12,wood);
    for(const u of [-2,2])b.box(u,3.2*s,.25,.36,0,1.6,ink);
    b.paint(0,3.1*s,5,.15,1,.57,wood);
  }
}
function vendor(p,x,z,i){
  const b=unit(p,x,z,'balloon cart'),c=candy[i%5];
  b.box(0,0,4,2,.5,1.7,c);
  b.paint(0,0,4.4,2.4,2.1,.21,milk);
  for(const j of [-1,1])for(const s of [-1,1]){
    b.pipe([1.4*j,.6,s],[1.4*j,.6,s*1.25],.62,ink,10);
    b.ball(1.4*j,.6,s*1.27,.27,gold);
  }
  for(let j=0;j<11;j++){
    const a=j*2.4,r=2.5-j*.18,u=r*Math.cos(a),v=r*Math.sin(a),h=6+.42*j;
    b.pipe([0,2,0],[u,h,v],.037,milk,4);b.ball(u,h,v,1.04,candy[j%5],1.45);
  }
}
function mascot(p,x,z,k){
  const b=unit(p,x,z,'parade elephant',k*.28),c=0x9485d7;
  b.box(0,0,12,17,0,2,red);b.box(0,0,8,11,2,11,c);
  b.ball(0,10,0,6,c,6,8);b.ball(0,14,6,5,c);
  for(const j of [-1,1]){
    b.ball(j*5,14,6,3.8,c,5,1.5);b.ball(j*5,14,7,3,pink,4,1);
    b.ball(j*2,15,10.5,.95,milk);b.ball(j*2,15,11,.62,ink);
    b.pipe([j*2,12,10],[j*3,13,15],.8,milk,7,.1);
    for(const s of [-1,1])b.pipe([j*3,2,s*4],[j*3,10,s*4],2,c);
  }
  for(let i=0;i<10;i++){
    const point=j=>[0,13-4*Math.sin(j*.32),10+j*.83];
    b.pipe(point(i),point(i+1),1.6-.06*i,c,10,1.54-.06*i);
  }
  b.pipe([0,18,6],[0,25,6],3,red,10,.2);b.ball(0,25,6,1,gold);
}
function beach(p,x){
  for(const k of [-1,1])for(let i=0;i<5;i++){
    const b=unit(p,x+k*(43+i%2*11),42+12*i,'cabana',k*.5);
    b.box(0,0,.28,.28,0,5,ink);
    canopy(b,4,5,2,candy[i],12);
    for(const j of [-1,1]){
      b.box(j*2,0,2,5,0,.6,milk);b.box(j*2,-2,2,1,.6,1,candy[i]);
      b.paint(j*2,0,1.7,3,.65,.07,candy[i]);
    }
  }
}
export function plazas(p,starts){
  for(const [,x,z,c] of starts){
    for(const k of [-1,1]){
      festival(p,x+k*61,z+91,c);
      vendor(p,x+k*29,z+103,k+2);
      for(let i=0;i<3;i++)garden(p,x+k*(99-i*19),z+(!x&&z===310?87:72),c,i);
      if(z!==0){
        festival(p,x+k*52,z+22,c);
        vendor(p,x+k*55,z+39,k+3);
        for(let i=0;i<3;i++)garden(p,x+k*(110-i*33),z+(!x&&z===310?-20:4),c,i);
      }
    }
    if(!z)beach(p,x);
  }
  for(const k of [-1,1]){
    mascot(p,k*46,-261,-k);
    for(let i=0;i<8;i++){
      palm(p,-310+k*(50+i%4*17),318+7*i,i);
      palm(p,k*(39+i*9),189+i%3*6,i);
    }
    const b=unit(p,310+k*66,-265,'flying saucer');
    b.box(0,0,4,4,0,8,cyan);
    b.pipe([0,0,0],[0,9,0],7,sky,10,3);b.ball(0,10,0,14,blue,3);b.ball(0,12,0,7,cyan,6);
    for(let j=0;j<16;j++)b.ball(13.5*Math.cos(j*tau/16),10,13.5*Math.sin(j*tau/16),.84,gold);
    for(let i=0;i<4;i++){
      const s=unit(p,-310+40*k,-330+i*22,'cinema camera',-.55*k);
      s.box(0,0,4,4,0,1,ink);
      for(const j of [-1,1]){
        s.pipe([j*2,1,0],[0,8,0],.3,ink);
        s.pipe([-.9,10,j*1.8],[.9,10,j*1.8],1.9,ink,12);
        s.pipe([-1,10,j*1.8],[1,10,j*1.8],1,gold,12);
      }
      s.box(0,0,2,5,5,4,ink);
      s.pipe([0,7,2],[0,7,5],1,ink,8,2);
      s.pipe([0,7,5],[0,7,5.15],1.7,cyan,8);
    }
  }
}
