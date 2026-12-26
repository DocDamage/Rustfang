// Canopy shapes, tile, entrance glazing and signs are interpreted from YNHH's front door
// photographs, the Yale School of Medicine's Smilow entry and W&W Glass's ED project views.
import { CanvasTexture,DoubleSide,Mesh,MeshLambertMaterial,SRGBColorSpace } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { inked } from '../ink/shared.js';
import { elevation,column } from './stonework.js';

const steel=0x49586a,silver=0xb0c2c6,white=0xeeeae1,blue=0x184290,red=0xc32035;
const labels={
  main:['Yale New Haven Hospital','20 York Street'],
  adult:['EMERGENCY','6 York Street'],
  children:['Yale New Haven Children’s Hospital','Children’s Hospital'],
  peds:['Children’s  EMERGENCY','Pediatric Emergency'],
  smilow:['SMILOW  CANCER  HOSPITAL','Smilow Cancer Hospital'],
  dana:['DANA BUILDING','789 Howard Avenue'],
  clinic:['PRIMARY CARE CENTER','780 Howard Avenue'],
};
function layout(r,draw){
  const {id,radius:R,height:H,depth:D}=r;
  const adult=id==='adult',kid=id==='children',smilow=id==='smilow',peds=id==='peds';
  const panel=(type,u,h,d,w,b)=>draw(type,u,h,d,w,b);
  if(peds){
    panel('peds',-6.63,H+.06,D+.095,11.48,1.14);
    panel('medic',5.91,H+.06,D+.095,11.53,1.14);
  }else if(adult){
    panel(id,-8,H-1.1,.848,10.2,1.14);
    panel('rig',10,H-1.1,.848,12.43,1.14);
  }else{
    const high=kid||smilow;
    panel(id,0,H+(kid?1.98:smilow?-1.43:.075),smilow?1.29:high?.889:D+.094,Math.min(R*1.85,16.8),high?1.26:.957);
    if(kid)panel('health',0,H+4.15,.88,10.1,1.42);
  }
  const u=adult?-17.62:peds?11.91:-R+.89;
  panel(id+'Pylon',u,1.98,1.541,1.52,3.88);
}
function arrival(q,r){
  const {id,A,B,offset,y,depth:D,radius:R}=r;
  const {at}=elevation(q,B,A,-1);
  layout(r,(type,u,h,d,w,b)=>{
    const p=(x,z)=>at(u+offset+x*w/2,y+h+z*b/2,d);
    q.push([type,[p(-1,-1),p(1,-1),p(1,1),p(-1,1)]]);
  });
}

export function porteCochere(q,r,detail){
  const {id,A,B,depth:D,radius:R,height:H,offset,posts,y}=r;
  const face=elevation(q,B,A,-1),p=(u,h,d)=>face.at(u+offset,h+y,d);
  const box=(u,w,b,h,d,c,a=.01)=>face.box(u+offset,w,b+y,h+y,d,c,a);
  const rect=(a,b,l,h,d,c)=>face.rect(a+offset,b+offset,l+y,h+y,d,c);
  const adult=id==='adult',main=id==='main',kid=id==='children',smilow=id==='smilow',peds=id==='peds';
  const cap=adult||smilow||main;
  forecourt(q,r,p);
  const depth=smilow?1.14:peds?1.25:.29;
  box(0,R,-1,H+(kid?5.15:smilow?2.12:.13),depth,cap?0x294058:0x816554,-1.98);
  const bays=Math.round(R*1.43),w=2*R/bays;
  for(let i=0;i<bays;i++){
    const u=-R+w*i;
    const a=depth+.11;
    box(u,.041,-.43,H-.11,a,silver,depth);
    rect(u+.044,u+w-.04,.12,H-.26,depth+.04,[0x173044,0x395469,0x304f63,0x45657a][i%4]);
    rect(u+.044,u+w-.04,H-1.43,H-.27,depth+.061,0x799ea9);
    if(detail){
      rect(u+.044,u+w-.04,1.08,1.15,a,0xa5825e);
      rect(u+.044,u+w-.04,2.17,2.24,a,silver);
      if(i%4===1)rect(u+.14,u+w-.13,2.68,2.78,a,0xffebbd);
    }
  }
  for(const u of adult?[-8,7.2,13.4]:peds?[-6.6,6.2]:[0]){
    box(u,2.22,-.38,3.52,depth+.164,steel);
    for(let k=-2;k<2;k++){
      const v=u+1.03*k;
      rect(v+.03,v+.99,.06,3.13,depth+.21,k===-1||k===0?0x122634:0x40677e);
      if(!detail)continue;
      rect(v+.03,v+.99,1.28,1.41,depth+.239,adult||peds?red:blue);
      rect(v+.03,v+.99,3,3.105,depth+.223,0xfde2a8);
      box(v,.047,.05,3.15,depth+.28,silver,depth+.16);
      if(Math.abs(k+.5)<1)box(v+.5,.033,.81,1.61,depth+.34,white,depth+.21);
    }
    box(u,2.31,3.14,3.48,depth+.49,silver,depth+.12);
  }
  for(const [u,d,b] of posts){
    const [x,,z]=p(u,0,d);
    const post=(lo,hi,w,c)=>column(q,x,z,w,w,y+lo,y+hi,c,12);
    post(-.82,H,b,kid?0xc9a789:white);
    post(-.53,.38,b+.083,steel);
    post(.38,.52,b+.038,silver);
    post(H-.44,H,b+.09,silver);
    if(kid&&detail)for(let h=.75;h<H-.44;h+=.57)post(h,h+.029,b+.008,0x8c6349);
  }
  if(cap){
    // Skylight panes, raked beams and the open air between the panes remain distinct up close.
    const n=Math.round(R/1.34),m=smilow?5:4;
    const roof=(u,d)=>p(u,H+.174+(main?1.23:.37)*(1-d/D),d);
    for(let j=0;j<m;j++){
      const b=D*j/m,d=D*(j+1)/m;
      for(let i=0;i<n;i++){
        const a=-R+i*2*R/n,e=a+2*R/n;
        q.quad([roof(a+.06,b+.08),roof(e-.06,b+.08),roof(e-.06,d-.08),roof(a+.06,d-.08)],
          (j+i)%3?0x8fb3c1:0x729ca9);
        const rib=(u,v,h)=>{const point=roof(u,v);point[1]+=h;return point;};
        for(const side of [-1,1]){
          const x=a+.058*side;
          q.quad([rib(x,b,0),rib(x,d,0),rib(x,d,-.34),rib(x,b,-.34)],silver);
        }
        q.quad([rib(a-.08,b,-.34),rib(a+.08,b,-.34),rib(a+.08,d,-.34),rib(a-.08,d,-.34)],white);
      }
      const h=H+(main?1.23:.37)*(1-d/D);
      box(0,R,h-.24,h+.17,d,white,d-.16);
      if(detail&&j%2===0)for(let u=-R+2;u<R-1;u+=4.51)box(u,.71,h-.33,h-.25,d,0xffe6ab,d-.19);
    }
  }else{
    box(0,R,H-.25,H+.24,D,kid?0xb89370:white);
    if(detail)for(let u=-R+.64;u<R;u+=1.47)box(u,.07,H-.32,H-.22,D,silver);
  }
  if(main||smilow){
    for(let v=-R;v<=R;v+=1.29){
      const top=(u,d)=>p(u,H+.176+(main?1.23:.37)*(1-d/D),d);
      q.quad([top(v,0),top(v+.085,0),top(v+.085,D),top(v,D)],silver);
    }
  }
  box(0,R,H-.29,H+.19,D+.05,cap?silver:white,D-.32);
  box(0,R,H+.18,H+.3,D+.085,white,D-.39);
  layout(r,(type,u,h,d,w,b)=>{
    const pylon=type.endsWith('Pylon');
    box(u,w/2+.03,h-b/2-.05,h+b/2+.05,d-.024,pylon?blue:steel,d-(pylon?.31:.14));
    if(pylon)box(u+w/2+.031,.066,0,h+b/2-.26,d-.041,0x238aca,d-.29);
  });
  if(!detail)return;
  const spacing=adult?3.91:3.13;
  for(let u=-R+1.9;u<R-.75;u+=spacing){
    if(Math.abs(u)<2||adult&&Math.abs(u+8)<2.3)continue;
    const [x,,z]=p(u,0,1.91);
    column(q,x,z,.157,.137,y-.4,y+.83,steel);
    column(q,x,z,.139,.139,y+.72,y+.82,0xffd775);
    column(q,x,z,.153,.103,y+.83,y+.92,chrome);
  }
}
const chrome=0xa4b6be;
function paint(c,type){
  const post=type.endsWith('Pylon'),id=post?type.slice(0,-5):type;
  const emergency=['adult','rig','peds','medic'].includes(id);
  const wide=post?237:1536,deep=post?640:176;
  function block(color,x=0,y=0,w=wide,h=deep){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function text(t,x,y,w,h,color,bold=true){
    c.save();c.translate(x,y);c.font=(bold?'bold ':'')+h+'px sans-serif';c.fillStyle=color;
    c.scale(w/c.measureText(t).width,1);c.fillText(t,0,0);c.restore();
  }
  const paper='#fffef7',dark='#10326a',turq='#1681b7';
  if(post){
    block('#123986');block('#1475c5',212,6,25,615);
    for(const [i,t] of ['Yale','New Haven','Health'].entries()){
      text(t,15,60+38*i,[65,166,118][i],42,i===2?'#60d9ff':paper,i===2);
    }
    text('Yale New Haven Hospital',15,174,175,18,'#8ae2ff');
    if(emergency){
      block('#ca2939',0,230,211,57);
      text('EMERGENCY',12,268,181,27,paper);
    }
    text(labels[id][1],14,328,179,23,paper);
    block('#092b63',0,570,214,70);
  }else if(id==='health'||id==='main'){
    block('#eeeae2');
    text('YaleNewHaven',36,128,id==='health'?978:719,123,dark,false);
    text('Health',id==='health'?1014:755,128,id==='health'?462:326,123,turq);
    if(id==='main')text('Yale New Haven Hospital',1099,128,403,55,turq);
  }else{
    const t=id==='rig'?'Ambulances Only':id==='medic'?'Pediatric Ambulances':labels[id][0];
    block(emergency?'#cb1d32':'#ebe8dd');
    text(t,53,129,1430,119,emergency?paper:id==='children'?turq:dark);
  }
  return [wide,deep];
}
export function yaleYorkSigns(structures){
  const rows=[];
  for(const s of structures)if(s.yaleYork)for(const r of s.yaleYork.doors)arrival(rows,r);
  if(!rows.length)return null;
  const q=createMeshBuilder(),canvas=document.createElement('canvas');
  canvas.width=2048;canvas.height=3072;
  const c=canvas.getContext('2d');
  let signs=0,posts=0;
  for(const [id,corners] of rows){
    const pylon=id.endsWith('Pylon'),x=pylon?posts++*252:0,y=pylon?2048:signs++*190;
    c.save();c.translate(x,y);
    const [w,h]=paint(c,id);
    c.restore();
    q.quad(corners,0xffffff,{uv:[(x+3)/2048,1-(y+h-2)/3072,(x+w-3)/2048,1-(y+2)/3072]});
  }
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=8;
  return new Mesh(q.build(),inked(new MeshLambertMaterial({map,side:DoubleSide}),{lift:.97,line:.13}));
}

function forecourt(q,r,p){
  const {id,radius:R,grade}=r;
  const pt=(u,d,h)=>{
    const [x,,z]=p(u,0,d);
    return [x,grade(x,z)+h,z];
  };
  const row=(a,b,d,e,h,c)=>q.quad([pt(a,d,h),pt(b,d,h),pt(b,e,h),pt(a,e,h)],c);
  const curb=id==='main'?2.89:id==='adult'?3.97:2.32;
  const n=Math.ceil(2*R/1.89),width=2*R/n;
  for(let i=0;i<n;i++){
    const a=-R+width*i,b=a+width;
    row(a,b,0,curb,.08,0x806f63);
    row(a+.021,b-.021,0,curb-.32,.11,i%3?0xbab1a4:0xbfb8a8);
    row(a+.012,b-.012,curb-.25,curb,.16,0xdcd2c0);
    q.quad([pt(a,curb,-.14),pt(b,curb,-.14),pt(b,curb,.16),pt(a,curb,.16)],cement);
    if(id==='adult'&&a>1&&a<19&&i%2===0)row(a,a+.126,curb+.41,11.3,.073,0xf8e7b3);
    if(id==='main')row(a,b,curb+.25,curb+.39,.06,0xf1c24a);
  }
  if(id!=='main')return;
  // Half-round planting bed inside the 20 York loop. Leave the York Street side open.
  const center=pt(2.6,23,.17);
  for(let i=0;i<36;i++){
    const a=Math.PI*i/36,b=a+Math.PI/36;
    const v=(t,d,h)=>pt(2.6+Math.cos(t)*d,23-Math.sin(t)*d,h);
    const band=(d,e,f,g,c)=>q.quad([v(a,d,f),v(b,d,f),v(b,e,g),v(a,e,g)],c);
    band(11,11,-.24,.26,0xb59d82);
    band(11,10.57,.26,.26,0xddc9a8);
    band(10.57,10.57,.24,.02,0x816853);
    q.quad([center,v(a,10.57,.12),v(b,10.57,.12),v(b,10.57,.12)],0x67543c);
    const u=10.14+.065*Math.cos(i);
    band(10.51,u,.21,.71,0x415133);
    band(u,9.28,.71,.77,i%2?0x66804b:0x667343);
    band(9.28,8.92,.77,.12,0x3a503f);
    if(i%3===1){
      const [x,y,z]=v(a,8.26,.18);
      column(q,x,z,.82,.57,y,y+.84,0x4a663d,8);
      column(q,x,z,.57,.13,y+.84,y+1.14,0x78944f,8);
    }
    if(i%4===2)continue;
    const [x,y,z]=v(a,10.2,.7);
    column(q,x,z,.24,.17,y,y+.181,i%3?0xa6374a:0xb66056,6);
  }
}
const cement=0xab9d8e;
