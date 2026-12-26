// One small type atlas per resident group. Independent face coordinates keep both sides readable.
import { CanvasTexture,Mesh,MeshLambertMaterial,SRGBColorSpace } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { inked } from '../ink/shared.js';
import { column } from './stonework.js';
import { drawBeam } from '../arena/boxes.js';

function atlas(labels){
  const image=document.createElement('canvas');
  image.width=512;image.height=96*labels.length;
  const c=image.getContext('2d');
  for(const [i,label] of labels.entries()){
    c.save();c.translate(0,i*96);
    const one=label.startsWith('ONE WAY');
    c.fillStyle=one?'#ebe8d9':'#00624b';c.fillRect(0,0,512,96);
    c.fillStyle=c.strokeStyle=one?'#201f23':'#fffbee';c.lineWidth=4;
    c.strokeRect(6,6,500,84);
    c.font='bold 74px sans-serif';c.textAlign='center';c.textBaseline='middle';
    if(one){
      if(label.endsWith('E')){c.translate(512,0);c.scale(-1,1);}
      c.beginPath();
      for(const [x,y] of [[22,48],[93,14],[93,24],[483,24],[483,72],[93,72],[93,82]])c.lineTo(x,y);
      c.fill();
      const reverse=label.endsWith('E');
      if(reverse){c.translate(512,0);c.scale(-1,1);}
      c.fillStyle='#fffbee';c.font='bold 48px sans-serif';c.fillText('ONE WAY',reverse?235:277,50,324);
    }else c.fillText(label,256,50,443);
    c.restore();
  }
  const map=new CanvasTexture(image);
  map.colorSpace=SRGBColorSpace;map.anisotropy=8;
  return map;
}
export function poplarSigns(g,items,solid,detail){
  const posts=createMeshBuilder(),type=createMeshBuilder(),labels=['Poplar St','ONE WAY','ONE WAY E'];
  const name=t=>t.replace('Street','St').replace('Avenue','Ave');
  for(const s of items)labels.push(name(s.name));
  for(const s of items){
    const {x,y,z,axis,crossAxis}=s;
    column(posts,x,z,.055,.049,y-.31,y+2.06,0x778384,8);
    column(posts,x,z,.036,.036,y+2.06,y+3.24,0x778384,8);
    column(posts,x,z,.139,.095,y-.19,y+.27,0x424e55,8);
    column(posts,x,z,.08,.08,y+3.19,y+3.29,0xbdc1b8,8);
    const board=(label,a,h,w=1.84)=>{
      const r=w/2,t=w*3/32,j=labels.indexOf(label),n=labels.length;
      const one=label.startsWith('ONE WAY');
      drawBeam(posts,{x,z,hx:r,hz:.024,yaw:-a,y0:y+h-t,y1:y+h+t},
        one?0xe5e3d5:0x095342,'plain',4);
      if(!detail)return;
      for(const side of [1,-1]){
        const row=one&&side<0?j+1:j;
        const at=(u,v)=>[x+side*u*Math.cos(a)+side*.068*Math.sin(a),y+h+v,
          z+side*u*Math.sin(a)-side*.068*Math.cos(a)];
        type.quad([at(r,-t),at(-r,-t),at(-r,t),at(r,t)],0xffffff,{uv:[0,1-(row+1)/n,1,1-row/n]});
      }
    };
    board('Poplar St',axis,3.02);
    board(name(s.name),crossAxis,2.64,s.name.length>14?2.12:1.81);
    // The stored one-way direction is north from Chapel to Lombard. Both faces point north.
    if(s.z<500&&s.z> -680)board('ONE WAY',axis,2.21,1.27);
  }
  g.add(new Mesh(posts.build(),solid));
  if(detail)g.add(new Mesh(type.build(),inked(new MeshLambertMaterial({map:atlas(labels)}),{line:.22,lift:.76})));
}

function cable(q,a,b,dip,r,color,n=12){
  const point=(t,h,depth)=>{
    const [x,y,z]=a.map((v,i)=>v+(b[i]-v)*t);
    return [x+depth,y+h-dip*4*t*(1-t),z];
  };
  for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n;
    q.quad([point(u,-r,0),point(v,-r,0),point(v,r,0),point(u,r,0)],color);
    q.quad([point(u,0,-r),point(v,0,-r),point(v,0,r),point(u,0,r)],color);
  }
}
export function serviceMesh(items,detail){
  const q=createMeshBuilder(),wood=0x735542,steel=0x848c8f,wire=0x282831;
  for(const p of items){
    const {x,y,z,yaw,next,index}=p;
    const at=(pole,d,h)=>[pole.x+Math.sin(pole.yaw)*d,pole.y+h,pole.z+Math.cos(pole.yaw)*d];
    const beam=(d,h,w,depth,r,c)=>{
      const [u,v,t]=at(p,d,h);
      drawBeam(q,{x:u,z:t,yaw,hx:w,hz:depth,y0:v-r,y1:v+r},c,'plain',4);
    };
    column(q,x,z,.172,.106,y-.28,y+10.3,wood,8);
    beam(0,9.64,.084,1.095,.081,wood);
    if(detail){
      for(const d of [-.9,.9]){
        const [u,v,t]=at(p,d,9.72);
        column(q,u,t,.073,.068,v,v+.212,0x434b50,6);
        cable(q,at(p,0,8.8),at(p,d,9.6),0,.028,steel,1);
      }
      for(const h of [2.2,2.45,6.2,7.44])column(q,x,z,.165,.165,y+h,y+h+.074,steel);
      if(index%3===1){
        const [u,v,t]=at(p,.41,7.66);
        column(q,u,t,.306,.306,v,v+.94,0x9f9c8f,12);
        for(const h of [0,.91])column(q,u,t,.331,.331,v+h,v+h+.06,wire);
      }
      if(next){
        for(const d of [-.9,.9])cable(q,at(p,d,9.93),at(next,d,9.93),.67,.016,wire);
        cable(q,at(p,0,6.22),at(next,0,6.22),.51,.032,wire);
      }
    }
    if(index%2===0){
      cable(q,at(p,0,7.37),at(p,-2.92,8.24),-.18,.058,steel,5);
      cable(q,at(p,0,6.85),at(p,-1.88,8.08),0,.043,steel,1);
      beam(-3.06,8.22,.225,.46,.091,steel);
      beam(-3.06,8.099,.196,.376,.042,0xffedc3);
    }
  }
  return q.build();
}
