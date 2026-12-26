import { CanvasTexture,DoubleSide,Mesh,MeshLambertMaterial,SRGBColorSpace } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam,framed } from '../arena/boxes.js';
import { inked } from '../ink/shared.js';

// The signs point toward the actual roads. Lettering and support designs are original route aids.
function panel(c,sign){
  const {title,subtitle,route}=sign;
  const cream='#fffbe2',blue='#102e55',gold='#ffc640',green='#00634f';
  const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  function text(label,x,y,w,h,ink){
    c.save();c.translate(x,y);c.fillStyle=ink;c.textAlign='center';c.font='bold '+h+'px sans-serif';
    c.scale(Math.min(1,w/c.measureText(label).width),1);c.fillText(label,0,0);c.restore();
  }
  fill(0,0,768,384,route?green:blue);
  if(!route){
    fill(0,0,45,384,gold);fill(70,141,665,4,gold);fill(70,256,665,2,'#41659b');
    text('UNIVERSITY OF NEW HAVEN',399,98,653,49,gold);
    text(title,399,226,609,53,cream);text(subtitle,399,344,618,50,cream);
    return;
  }
  c.strokeStyle=cream;c.lineWidth=9;c.strokeRect(10,10,748,364);
  c.beginPath();c.moveTo(76,53);c.lineTo(144,38);c.lineTo(215,53);
  c.lineTo(211,122);c.quadraticCurveTo(204,180,144,198);
  c.quadraticCurveTo(88,180,77,123);c.closePath();c.fillStyle='#14337d';c.fill();c.lineWidth=5;c.stroke();
  fill(80,55,129,39,'#ae2533');
  text('INTERSTATE',144,81,115,22,cream);text('95',144,159,104,76,cream);
  text(title,427,147,338,80,cream);text(subtitle,384,317,685,87,cream);
  c.save();c.translate(651,132);c.rotate(sign.turn*Math.PI/2);
  c.beginPath();c.moveTo(0,-72);c.lineTo(-66,9);c.lineTo(-21,9);c.lineTo(-21,68);
  c.lineTo(21,68);c.lineTo(21,9);c.lineTo(66,9);c.closePath();c.fillStyle=cream;c.fill();c.restore();
}

export function guides(signs){
  const q=createMeshBuilder(),canvas=document.createElement('canvas'),n=signs.length+1;
  canvas.width=768;canvas.height=384*n;
  const c=canvas.getContext('2d');
  c.fillStyle='white';c.fillRect(0,0,768,384);
  const steel={quad:(a,col)=>q.quad(a,col,{uv:[.5,1-.5/n,.5,1-.5/n]})};
  for(const [i,s] of signs.entries()){
    const p=framed(s),w=s.route?4.92:2.08,h=w/2,y=s.y+(s.route?2.17:.91);
    c.save();c.translate(0,384*(i+1));panel(c,s);c.restore();
    for(const side of [-1,1]){
      const [x,,z]=p(side*w*.37,0,0);
      drawBeam(steel,{x,z,yaw:s.yaw,hx:.075,hz:.08,y0:s.y-1.2,y1:y+h-.06},0x75797b,'plain',10);
    }
    drawBeam(steel,{...s,hx:w*.5,hz:.09,y0:y,y1:y+h},s.route?0x787e80:0x122744,'plain',10);
    for(const side of s.route?[1]:[-1,1]){
      const at=(u,b)=>p(side*u*w*.5,y+b*h,side*.107);
      q.quad([at(-1,0),at(1,0),at(1,1),at(-1,1)],0xffffff,{uv:[.002,1-(i+1.996)/n,.998,1-(i+1.004)/n]});
    }
  }
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=8;
  return new Mesh(q.build(),inked(new MeshLambertMaterial({map,vertexColors:true,side:DoubleSide})));
}
