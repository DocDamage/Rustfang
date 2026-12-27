import { CanvasTexture,DoubleSide,Mesh,MeshLambertMaterial,SRGBColorSpace } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { inked } from '../ink/shared.js';
import { tube } from './freeway.js';

function paint(c,info,exit){
  const white='#fffdee',green='#006252',gold='#ffca29';
  function rect(x,y,w,h,col){
    c.fillStyle=col;c.fillRect(x,y,w,h);
  }
  function print(s,x,y,width,size,col=white){
    c.fillStyle=col;c.font='bold '+size+'px sans-serif';c.textAlign='center';
    c.fillText(s,x,y,width);
  }
  rect(0,0,896,448,green);
  c.strokeStyle=white;c.lineWidth=9;c.strokeRect(9,9,878,430);
  if(info.border){
    print(info.north?'WELCOME TO':'APPROACHING',448,108,735,61);
    print(info.title,448,241,824,112);
    rect(30,297,836,112,info.north?green:gold);
    print(info.sub,448,373,788,63,info.north?white:'#182221');
    return;
  }
  if(exit){
    rect(558,0,338,105,white);
    rect(567,9,320,87,green);
    print('EXIT '+info.number,727,73,300,58);
    print(info.title,448,213,834,88);
    print(info.sub,448,312,786,84);
    if(info.regional)return;
    rect(10,339,876,101,gold);
    print('EXIT   ONLY',420,419,514,82,'#182221');
    c.save();c.translate(772,391);c.rotate(Math.PI*.24);
    c.fillStyle='#182221';c.beginPath();c.moveTo(0,-51);c.lineTo(44,-4);c.lineTo(14,-4);
    c.lineTo(14,47);c.lineTo(-14,47);c.lineTo(-14,-4);c.lineTo(-44,-4);c.fill();c.restore();
  }else{
    c.fillStyle='#173794';c.beginPath();c.moveTo(142,52);c.lineTo(246,36);c.lineTo(350,52);
    c.quadraticCurveTo(354,211,246,233);c.quadraticCurveTo(138,211,142,52);
    c.fill();c.lineWidth=6;c.stroke();
    rect(147,54,198,49,'#af2539');
    print('INTERSTATE',246,88,186,28);print('95',246,192,159,105);
    print(info.north?'NORTH':'SOUTH',585,178,403,115);
    print(info.north?'New London':'New York City',448,338,815,104);
    for(const x of [176,720])print('↓',x,419,114,90);
  }
}

export function exitFrame(s){
  const q=createMeshBuilder(),canvas=document.createElement('canvas');
  canvas.width=1792;canvas.height=456;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,1792,456);
  const steel={quad:(a,col)=>q.quad(a,col,{uv:[.5,.008,.5,.008]})};
  const {x,y,z,u,v}=s;
  const p=(d,h,t=0)=>[x+v*d+u*t,y+h,z-u*d+v*t];
  const w=s.width-.25;
  for(const side of [-1,1]){
    const d=side*w;
    tube(steel,p(d,0),p(d,9.97),.18,0x979995,10);
    tube(steel,p(d,.86),p(d,1.42),.26,0x5f666a,10);
    for(const h of [7.05,9.38]){
      tube(steel,p(-w,h,side*.52),p(w,h,side*.52),.109,0x959b9a);
    }
    for(let i=0;i<12;i++){
      const a=(i%2?9.38:7.05),b=(i%2?7.05:9.38),t=side*.52;
      tube(steel,p(w*(i/6-1),a,t),p(w*((i+1)/6-1),b,t),.062,0x777e84);
      tube(steel,p(w*(i/6-1),a,-.52),p(w*(i/6-1),a,.52),.061,0x6f787d);
    }
  }
  for(let i=s.regional?1:0;i<2;i++){
    const a=s.regional?3.93:7.995-8.13*i,b=a-7.86,center=(a+b)*.5;
    ctx.save();ctx.translate(i*896,0);paint(ctx,s,i===1);ctx.restore();
    q.quad([p(a,6.12,-.73),p(b,6.12,-.73),p(b,10.05,-.73),p(a,10.05,-.73)],0xffffff,
      {uv:[i*.5+.001,.019,(i+1)*.5-.001,.999]});
    steel.quad([p(b,6.12,-.70),p(a,6.12,-.70),p(a,10.05,-.70),p(b,10.05,-.70)],0x687578);
    for(const d of [center-3,center-1,center+1,center+3]){
      tube(steel,p(d,6.05,-.66),p(d,10.07,-.66),.055,0xa5a8a3);
    }
  }
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=8;
  return new Mesh(q.build(),inked(new MeshLambertMaterial({map,vertexColors:true,side:DoubleSide})));
}
