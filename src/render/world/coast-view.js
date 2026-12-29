import {riverMesh} from './river-view.js';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam,drawWedge } from '../arena/boxes.js';
import { TILE } from '../arena/arena-atlas.js';
import { CanvasTexture, Group, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { inked } from '../ink/shared.js';

const tau=2*Math.PI;
// Closed frusta for solid features. Hollow walls and railings receive
// a return surface and annular lips so their openings remain traversable.
function ring(q,x,z,r,R,y,Y,color,n=8,uv=TILE.plain,wall=0){
  const p=(i,r,h)=>[x+Math.cos((i%n)*tau/n)*r,h,z+Math.sin((i%n)*tau/n)*r];
  for(let i=0;i<n;i++){
    const a=p(i,r,y),b=p(i+1,r,y),c=p(i+1,R,Y),d=p(i,R,Y);
    q.quad([a,d,c,b],color,{uv,shade:1-(i%3)*.04});
    if(wall){
      const A=p(i,r-wall,y),B=p(i+1,r-wall,y),C=p(i+1,R-wall,Y),D=p(i,R-wall,Y);
      q.quad([A,B,C,D],color,{shade:.68});
      q.quad([a,b,B,A],color,{shade:.6});
      q.quad([d,D,C,c],color);
    }else{
      q.quad([[x,y,z],a,b,b],color,{shade:.6});
      q.quad([[x,Y,z],c,d,d],color);
    }
  }
}
function panel(q,points,shift,color,options){
  const back=points.map(p=>p.map((v,k)=>v+shift[k]));
  const face=list=>q.quad(list.length===3?[...list,list[2]]:list,color,options);
  face(points);face([...back].reverse());
  for(let i=0;i<points.length;i++){
    const j=(i+1)%points.length;
    face([points[j],points[i],back[i],back[j]]);
  }
}
function lighthouse(q,a,detail){
  const {x,z,y}=a,stone=0xece0c8,iron=0x414d4d;
  for(const [r,R,l,h,c] of [[3.7,3.5,0,.65,0x9e8c72],[3.5,1.78,.65,17.8,stone],[1.78,2.65,17.8,18.3,0xbdb7a4],
    [2.65,2.65,18.3,18.55,iron],[1.66,1.66,18.55,20.47,0x77949c],[1.85,1.85,20.47,20.68,iron],[1.85,.18,20.68,21.34,
      iron]]){
    ring(q,x,z,r,R,y+l,y+h,c,8,c===stone?TILE.panel:TILE.plain,h<=18.3?.22:0);
  }
  for(let i=0;i<8;i++){
    const t=i*tau/8,at=(r,h)=>[x+Math.cos(t)*r,y+h,z+Math.sin(t)*r];
    const p=at(1.67,0);
    drawBeam(q,{x:p[0],z:p[2],hx:.055,hz:.055,y0:y+18.54,y1:y+20.5,yaw:0},iron,'plain');
    const b=at(2.61,0);
    drawBeam(q,{x:b[0],z:b[2],hx:.055,hz:.055,y0:y+18.55,y1:y+19.4,yaw:0},iron,'plain');
  }
  ring(q,x,z,2.61,2.61,y+19.35,y+19.43,iron,16,TILE.plain,.08);
  if(detail)for(let k=0;k<5;k++){
    const t=(k%2)*Math.PI/2+.34,r=3.19-k*.29,base=2.7+k*2.8;
    drawBeam(q,{x:x+Math.sin(t)*r,z:z+Math.cos(t)*r,hx:.29,hz:.045,y0:y+base,y1:y+base+1.08,yaw:t},0x4c5c60,'plain');
  }
}
function pavilion(q,a,detail){
  const {x,z,y,yaw,w,d}=a;
  const p=(u,h,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),y+h,z+v*Math.cos(yaw)-u*Math.sin(yaw)];
  for(const side of [-1,1]){
    const roof=[p(0,8.4,-d/2-.4),p(side*(w/2+.45),5.4,-d/2-.4),p(side*(w/2+.45),5.4,d/2+.4),p(0,8.4,d/2+.4)];
    panel(q,side>0?roof.reverse():roof,[0,-.18,0],0x525b61,{uv:TILE.panel});
  }
  for(const end of [-1,1]){
    const gable=[p(-w/2,5.4,end*d/2),p(w/2,5.4,end*d/2),p(0,8.4,end*d/2)];
    panel(q,end>0?gable:gable.reverse(),[-end*.15*Math.sin(yaw),0,-end*.15*Math.cos(yaw)],0xe1d2b4);
  }
  // A stylized working-period carousel: golden pole, mirrored center, striped roof and carved figures.
  const c=a.carousel;if(!c)return;
  const r=8.65;
  ring(q,c.x,c.z,r,r,c.y-.15,c.y,0xb99a52,48);
  ring(q,c.x,c.z,8.8,1.25,c.y+3.55,c.y+4.75,0x9c352e,48);
  ring(q,c.x,c.z,8.8,8.8,c.y+3.17,c.y+3.55,0xd9b66c,48,TILE.plain,.16);
  ring(q,c.x,c.z,1.25,1.25,c.y,c.y+3.9,0x796346,16);
  const n=detail?24:12;
  for(let i=0;i<n;i++){
    const t=i*tau/n,R=i%2?5.8:7.35,px=c.x+Math.cos(t)*R,pz=c.z+Math.sin(t)*R;
    const b={x:px,z:pz,yaw:-t};
    drawBeam(q,{...b,hx:.045,hz:.045,y0:c.y,y1:c.y+3.35},0xc9a052,'plain');
    drawBeam(q,{...b,hx:.34,hz:.73,y0:c.y+.75,y1:c.y+1.48},i%2?0xb39b63:0xe5ddd0,'plain');
    drawBeam(q,{...b,x:px+Math.sin(-t)*.5,z:pz+Math.cos(-t)*.5,hx:.22,hz:.24,y0:c.y+1.42,y1:c.y+2},0xd4bd9a,'plain');
    drawBeam(q,{...b,hx:.26,hz:.34,y0:c.y+1.45,y1:c.y+1.63},i%2?0x762f37:0x305a63,'plain');
    if(detail)for(const k of [-1,1])for(const j of [-1,1]){
      drawBeam(q,{...b,x:px+k*.21*Math.cos(t)+j*.47*Math.sin(-t),z:pz+k*.21*Math.sin(t)+j*.47*Math.cos(-t),
        hx:.075,hz:.075,y0:c.y+.27,y1:c.y+.88},0xbca88b,'plain');
    }
  }
}
export function coastMesh(items,detail){
  const q=createMeshBuilder();
  for(const a of items){
    for(const b of a.boxes){if(b.wedge)drawWedge(q,b);else drawBeam(q,b,b.color,'plain',detail?3:16);}
    riverMesh(q,a,detail);
    if(a.kind==='lighthouse')lighthouse(q,a,detail);
    if(a.kind==='pavilion')pavilion(q,a,detail);
  }
  return q.build();
}
export function coastLabels(items){
  const root=new Group();
  for(const a of items){
    const label=a.label??{pavilion:'LIGHTHOUSE POINT • CAROUSEL',fort:'BLACK ROCK FORT',
      memorial:'FORT NATHAN HALE'}[a.kind];
    if(!label)continue;
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=160;
    const c=canvas.getContext('2d');c.fillStyle='#203938';c.fillRect(0,0,1024,160);
    c.strokeStyle='#dfc894';c.lineWidth=8;c.strokeRect(8,8,1008,144);
    c.fillStyle='#e9e4d2';c.textAlign='center';c.textBaseline='middle';c.font='bold 62px sans-serif';
    if(a.bill){
      c.fillStyle='#172131';c.fillRect(0,0,1024,160);
      c.fillStyle='#'+a.bill.accent.toString(16).padStart(6,'0');
      if(!a.bill.number)for(let i=10;i<1024;i+=17)for(const j of [10,146])c.fillRect(i,j,5,5);
      c.font='900 102px sans-serif';c.fillStyle='#fff1d0';
    }
    c.fillText(label,512,80,955);
    const tex=new CanvasTexture(canvas);tex.colorSpace=SRGBColorSpace;
    const m=new Mesh(new PlaneGeometry(a.kind==='pavilion'?12:6,a.kind==='pavilion'?1.85:.92),
      inked(new MeshLambertMaterial({map:tex})));
    if(a.label){m.position.set(...a.sign);m.rotation.y=a.angle;
    if(a.bill)m.scale.set(a.bill.w/6,a.bill.parkGate?a.bill.h/.92:a.bill.number?1.7:3,1);else m.scale.setScalar(1.65);}
    else m.position.set(a.x,a.y+(a.kind==='pavilion'?4.55:2.4),a.z+(a.kind==='pavilion'?a.d*.5+.3:1));
    const back=m.clone();back.rotation.y+=Math.PI;root.add(m,back);
  }
  return root;
}
