import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { inked } from '../ink/shared.js';
import { neonBatch } from './vegas-batch.js';
import { icons } from './vegas-icons.js';

const pink=0xff3079,ice=0x24deff,gold=0xffb039,cream=0xfff3cb,night=0x19192e;
const neon=[pink,ice,gold,0x12ffae,0xb973ff];
const wall=[0x693552,0x234870,0x805538,0x23605c,0x524672];
export function marquee(g,x,y,z,w,h,angle,text,tint,welcome=false){
  if(typeof document==='undefined')return;
  const c=document.createElement('canvas');c.width=512;c.height=welcome?256:128;
  const ctx=c.getContext('2d'),color='#'+neon[tint].toString(16).padStart(6,'0');
  ctx.textAlign='center';ctx.textBaseline='middle';
  function type(str,y,size,col){
    ctx.fillStyle=col;ctx.font='900 '+size+'px sans-serif';ctx.fillText(str,256,y,456);
  }
  if(welcome){
    ctx.beginPath();ctx.moveTo(5,128);ctx.lineTo(256,8);ctx.lineTo(507,128);ctx.lineTo(256,248);ctx.closePath();
    ctx.lineJoin='round';ctx.strokeStyle='#ffad23';ctx.lineWidth=19;ctx.stroke();ctx.fillStyle='#fffad1';ctx.fill();
    type('W E L C O M E',67,25,'#ca163b');type('to Fabulous',94,22,'#2457a3');
    type('LAS VEGAS',137,61,'#df133c');type('N E V A D A',182,23,'#2457a3');
  }else{
    ctx.fillStyle='#110924';ctx.fillRect(0,0,512,128);ctx.strokeStyle=color;ctx.lineWidth=6;
    ctx.strokeRect(5,5,502,118);ctx.shadowColor=color;ctx.shadowBlur=13;
    type(text,68,78,'#fff5ce');
    for(let i=15;i<505;i+=16)for(const j of [13,115])ctx.fillRect(i,j,5,4);
  }
  const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;
  const mat=inked(new MeshBasicMaterial({map,alphaTest:.42}),{line:.2});
  const panel=new Mesh(new PlaneGeometry(w,h),mat);
  panel.position.set(x,y,z);panel.rotation.y=angle;g.add(panel);
}
function hotel(q,g,part,detail){
  const {x,z,w,h,l}=part.piece,{tint:i,label,kind}=part.vegas,c=neon[i];
  const large=kind==='resort',front=kind==='front',spire=kind==='spire';
  const base=Math.min(large?13:6,h*.52),s=x<0?1:-1;
  q.box(x,h/2,z,w,h,l,wall[i],large?2:3);
  q.box(x,base/2,z,w+.8,base,l+.8,night,3);
  for(const y of [base,h-.5])q.box(x,y,z,w+1.5,large?1.2:.55,l+1.5,c,1);
  if(detail||large||front){
    for(const a of [-1,1])for(const b of [-1,1]){
      q.box(x+a*w/2,h/2,z+b*l/2,1.1,h,1.1,c,1);
    }
    q.box(x,h+1.3,z,w*.63,2.6,l*.52,wall[i]);
    if(large||spire){
      for(let k=0;k<4;k++){
        const u=w*(.66-.11*k),v=l*(.69-.12*k);
        q.box(x,h+2+k*3,z,u,3,v,wall[i],2);q.box(x,h+3.5+k*3,z,u+.4,.44,v+.4,cream,1);
      }
      if(spire)q.beam([x,h+12,z],[x,h+34,z],.6,cream,1);
    }
    if(detail)for(const a of [-1,1]){
      for(let k=-l/2+3;k<l/2;k+=6)q.box(x+a*(w/2+.5),base/2,z+k,.7,base,.8,0xa47960);
      q.box(x+a*(w/2+1),base*.72,z,2,.42,l,cream,1);
    }
  }
  if(label&&front){
    const f=z<-7200?1:-1;
    marquee(g,x,12,z+f*(l/2+1.2),w*.92,8,f>0?0:Math.PI,label,i);
    for(const y of [6,18])q.box(x,y,z+f*(l/2+1),w,1,2,c,1);
    for(let k=-22;k<=22;k+=4)q.box(x+k,4,z+f*(l/2+1.1),.4,7,.4,cream,1);
  }else if(label){
    marquee(g,x,h-12,z+l/2+1.1,w*.88,Math.min(w*.2,14),0,label,i);
    marquee(g,x+s*(w/2+1.2),base+7,z,Math.min(l*.91,59),10,s*Math.PI/2,label,i);
  }
}
function casino(q,g,x,z,blocks){
  for(const b of blocks)q.box(b.x,(b.y0+b.y1)/2,b.z,b.hx*2,b.y1-b.y0,b.hz*2,0x472048);
  q.box(x,.015,z,91,.03,76,0x611337);
  for(const s of [-1,1]){
    for(const y of [10,13])q.box(x,y,z+s*40,94,.45,.6,y===10?gold:pink,1);
    for(const t of [-1,1]){
      for(let k=0;k<6;k++)q.box(x+t*(12+k*5),5.3,z+s*37.8,.38,10.6,.5,gold,1);
      for(const y of [1,7])q.box(x+t*27,y,z+s*37.8,38,.3,.5,pink,1);
    }
    marquee(g,x,12,z+s*40.5,32,5,s===1?0:Math.PI,'JACKPOT',0);
    for(let i=-3;i<=3;i++){
      q.drum(x+i*11,z+s*17,9,11,1.6,3.5,10,gold,1);
      q.box(x+i*11,11.7,z,.6,.5,76,pink,1);
    }
    for(const y of [10,13])q.box(x+s*47,y,z,.6,.5,80,ice,1);
  }
  for(let j=-36;j<=36;j+=6)q.box(x,11.7,z+j,91,.5,.5,gold,1);
}
function slotBank(q,x,z){
  q.box(x,1.35,z,12,2.7,2.6,night);
  for(let i=0;i<10;i++)for(const s of [-1,1]){
    const u=x-5.4+i*1.2;
    q.box(u,2.1,z+s*1.33,1.1,1.1,.12,neon[i%5],1);
    q.box(u,1.27,z+s*1.4,1.15,.18,.32,gold,1);
    for(let j=-1;j<=1;j++){
      q.box(u+j*.3,2.1,z+s*1.41,.21,.52,.08,cream,1);
      q.box(u+j*.3,2.1,z+s*1.46,.15,.16,.04,(i+j)%2?pink:night);
    }
    q.box(u,1.5,z+s*1.41,.4,.12,.08,night);
  }
}
function gantry(q,g,x,z,info){
  const s=info.approach;
  for(const t of [-1,1]){
    q.box(x+t*21,5,z,.65,10,.65,0x777a94);
    q.beam([x+t*21,6,z],[x+t*17,9,z],.23,0x7a758a);
    q.box(x,9+t,z,43,.28,.88,0x88869e);
  }
  q.box(x,9.5,z,34,5,.55,0x183949);
  const a=s>0?0:Math.PI;
  marquee(g,x-s*8.5,9.5,z+s*.65,16,4.7,a,s>0?'I-15 NORTH':'I-15 SOUTH',1);
  marquee(g,x+s*8.5,9.5,z+s*.65,16,4.7,a,info.label,3);
}
function bridge(q,x,z){
  q.box(x,9,z,42,2,88,0x414054);
  for(const s of [-1,1]){
    for(const t of [-1,1])q.box(x+15*t,4,z+35*s,2,8,3,0x585071);
    const a=z+s*44,b=z+s*154;
    q.face([[x-21,10,a],[x+21,10,a],[x+21,0,b],[x-21,0,b]],0x42465a);
    for(const t of [-1,1]){
      q.face([[x+21*t,0,a],[x+21*t,10,a],[x+21*t,0,b]],0x584563);
      q.beam([x+t*20,10.2,a],[x+t*20,.2,b],.17,ice,1);
      q.beam([x+t*20,10.2,a],[x+t*20,10.2,z],.17,ice,1);
    }
    q.beam([x,10.1,a],[x,.1,b],.17,gold,1);
  }
  for(const k of [-3,-2,-1,1,2,3])for(let i=-12;i<=12;i++){
    const v=i*12,u=v+4;
    const y=d=>10.08-Math.max(0,Math.abs(d)-44)/11;
    q.beam([x+5*k,y(v),z+v],[x+5*k,y(u),z+u],.11,cream);
  }
  q.box(x,10.1,z,.3,.1,88,gold,1);
}
export function vegasView(g,parts,detail){
  const q=neonBatch();
  for(const a of parts){
    if(!a.vegas)continue;
    const {x,z}=a.piece,{kind}=a.vegas;
    if(icons[kind])icons[kind](q,x,z,detail);
    else if(kind==='casino')casino(q,g,x,z,a.blocks);
    else if(kind==='slots')slotBank(q,x,z);
    else if(kind==='bridge')bridge(q,x,z);
    else if(kind==='gantry')gantry(q,g,x,z,a.vegas);
    else if(kind==='lamp'){
      const s=Math.sign(x);
      q.box(x,4.55,z,.34,9.1,.34,0x352940);
      q.box(x,3,z,.44,5,.44,s>0?ice:pink,1);
      q.beam([x,9,z],[x-s*3,10,z],.24,0x88758c);
      q.box(x-s*3,10,z,2.5,.32,.86,cream,1);
      q.box(x+s*1.1,6.2,z,1.9,4,.21,s>0?0x145790:0xb7195c);
      for(let i=-2;i<=2;i++)q.box(x+s*1.1,6.2+i*.54,z,1.5-.49*Math.abs(i),.29,.24,gold,1);
    }else if(kind==='sign'){
      for(const s of [-1,1]){
        q.box(x+s*6,5.5,z,.67,11,.72,ice,1);
        marquee(g,x,10,z+s*.5,20,9,s===1?0:Math.PI,'',0,true);
      }
      for(let j=0;j<8;j++){
        const t=j*Math.PI/4,r=j%2?1.6:2.5;
        q.beam([x-3,15,z],[x-3+r*Math.sin(t),15+r*Math.cos(t),z],.21,pink,1);
      }
    }else hotel(q,g,a,detail);
  }
  const mesh=q.mesh();if(mesh)g.add(mesh);
}
