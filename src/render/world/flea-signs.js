// Relettered stripe mark and reversible office placard. Prices are examples from stall photos.
import { CanvasTexture,DoubleSide,Mesh,MeshLambertMaterial,SRGBColorSpace } from 'three';
import { framed } from '../arena/boxes.js';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { inked } from '../ink/shared.js';

export function fleaSigns(site){
  const canvas=document.createElement('canvas'),w=768,h=448,n=5;
  canvas.width=w;canvas.height=n*h;
  const c=canvas.getContext('2d'),q=createMeshBuilder();
  const white='#fff5e2',red='#d44543',blue='#142643';
  const fill=(y,t,color)=>{c.fillStyle=color;c.fillRect(0,y,w,t);};
  const type=(row,text,y,size,width,color,face='bold')=>{
    c.save();c.translate(w*.5,row*h+y);c.fillStyle=color;c.textAlign='center';
    c.font=face+' '+size+'px sans-serif';c.scale(width/c.measureText(text).width,1);
    c.fillText(text,0,0);c.restore();
  };
  fill(0,n*h,white);
  for(const y of [0,175,407])fill(y,y===175?112:43,red);
  type(0,'FLEA',146,108,368,blue,'900');
  type(0,'BOULEVARD',266,103,673,white,'500');
  type(0,'MARKET',383,103,471,blue,'900');
  type(1,'VENDOR  OFFICE',362,374,690,blue);
  type(2,'2  for  12',330,333,682,red,'italic bold');
  type(3,'3 for 10',348,367,677,blue,'bold');
  type(4,'BOULEVARD',179,189,661,red);
  type(4,'FLEA MARKET',372,188,705,blue);
  function panel(s,i,x,z,y,width,height,side=1){
    const p=framed(s),at=(u,a)=>p(x+width*u*side,s.y+y+a*height,z);
    q.quad([at(-.5,-.5),at(.5,-.5),at(.5,.5),at(-.5,.5)],0xffffff,
      {uv:[.005,1-(i+.995)/n,.995,1-(i+.005)/n]});
  }
  panel(site.board,0,0,.099,3.067,4.014,2.688);
  panel(site.board,0,0,-.099,3.067,4.014,2.688,-1);
  panel(site.office,1,.511,1.772,2.394,2.927,.396);
  panel(site.office,4,0,-1.272,1.471,4.588,1.538,-1);
  for(const s of site.stalls){
    if(s.kind===1)panel(s,2,.638,1.279,2.015,.764,.274);
    if(s.kind===0&&s.seed%2)panel(s,3,-.013,1.443,.834,.572,.309);
  }
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=8;
  return new Mesh(q.build(),inked(new MeshLambertMaterial({map,side:DoubleSide}),{lift:.94,line:.09}));
}
