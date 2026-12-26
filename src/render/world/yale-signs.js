// Secondary street lettering on the blue Liberty and Sargent pylons and their entrance fascia.
import { CanvasTexture,DoubleSide,Mesh,MeshLambertMaterial,SRGBColorSpace } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { inked } from '../ink/shared.js';
import { elevation } from './stonework.js';
import { station } from './chapel-park.js';

function paint(c,kind){
  const white='#fffefd',cyan='#77d5fd',blue='#062e69',cream='#efe3cf';
  const psych=kind==='liberty';
  function type(text,x,y,w,h,color,weight='bold'){
    c.save();c.font=weight+' '+h+'px sans-serif';c.fillStyle=color;
    c.translate(x,y);c.scale(w/c.measureText(text).width,1);c.fillText(text,0,0);c.restore();
  }
  c.fillStyle=blue;c.fillRect(0,0,768,1024);
  type('Yale',63,104,219,98,white,'normal');
  type('NewHaven',63,198,544,98,white,'normal');
  type('Health',63,292,381,99,cyan);
  if(psych){
    type('Yale New Haven',64,452,461,64,cyan);
    type('Psychiatric Hospital',64,526,608,64,cyan);
    type('→',62,738,113,146,white);
  }else{
    const labels=['← Laboratory Medicine','     Blood Drawing','     Station','     Radiology',
      '← Cornell Scott-Hill','     Health Center','← Fair Haven Community','     Health Care'];
    for(const [i,t] of labels.entries()){
      type(t,58,402+i*51+(i>3?24:0)+(i>5?24:0),Math.min(681,t.length*29),46,white);
    }
  }
  c.fillStyle='#042353';c.fillRect(0,855,768,4);
  type(psych?'184 Liberty Street':'150 Sargent Dr.',58,942,553,58,white);
  c.fillStyle=cream;c.fillRect(0,1024,768,256);
  if(psych)type('Yale New Haven Psychiatric Hospital',22,1213,724,154,blue);
  else{
    type('YaleNewHaven',21,1219,484,178,blue);
    type('Health',511,1219,241,178,'#1583b8');
  }
}

export function satelliteSigns(structures){
  const rows=structures.filter(s=>s.yaleSatellite?.sites.some(p=>p.type==='sign'));
  if(!rows.length)return null;
  const canvas=document.createElement('canvas'),q=createMeshBuilder();
  const n=rows.length;
  canvas.width=768;canvas.height=1280*n;
  const c=canvas.getContext('2d');
  for(const [index,s] of rows.entries()){
    const {kind,sites}=s.yaleSatellite,p=sites.find(p=>p.type==='sign');
    c.save();c.translate(0,index*1280);paint(c,kind);c.restore();
    function panel(at,l,r,b,t,d,a,z){
      const uv=[.003,1-(index+z)/n,.997,1-(index+a)/n];
      q.quad([at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d)],0xffffff,{uv});
    }
    const {at}=station(q,p);
    for(const side of [-1,1]){
      const pt=(x,y,d)=>at(x*side,y,d*side);
      panel(pt,-p.w*.476,p.w*.476,.078,p.h-p.y-.037,.105,.002,.798);
    }
    const r=s.polygons[0][0],i=kind==='liberty'?5:35;
    const f=elevation(q,r[i+1],r[i],-1);
    if(i===5)panel(f.at,-3.491,3.491,15.237,15.871,1.014,.803,.998);
    else panel(f.at,4.282,14.396,10.111,10.899,6.281,.803,.998);
  }
  const map=new CanvasTexture(canvas);
  map.colorSpace=SRGBColorSpace;map.anisotropy=8;
  return new Mesh(q.build(),inked(new MeshLambertMaterial({map,side:DoubleSide}),{lift:.94,line:.11}));
}
