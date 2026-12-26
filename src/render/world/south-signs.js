// Grasso Boulevard and the approaches to West Haven. The galvanized mast arms carry separate
// heads for each approach. All hardware and the artwork for a 200 m cell share one draw call.
import { CanvasTexture,DoubleSide,Group,Mesh,MeshLambertMaterial,SRGBColorSpace } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam,framed } from '../arena/boxes.js';
import { inked } from '../ink/shared.js';
import { column } from './stonework.js';

const steel=0x939b9e,iron=0x424753,black=0x21222a,green=0x005849;
const suffix={Street:'St',Road:'Rd',Boulevard:'Blvd',Avenue:'Ave',Place:'Pl',Highway:'Hwy',
  Lane:'Ln',Drive:'Dr',Parkway:'Pkwy',Court:'Ct',Terrace:'Ter'};
function label(s){
  return s?.trim().replace(/\w+$/,word=>suffix[word]??word)??'';
}
function atlas(labels){
  const canvas=document.createElement('canvas'),w=640,h=100;
  canvas.width=w;canvas.height=h*(labels.length+1);
  const c=canvas.getContext('2d');
  // Reserve the upper-left sample for untextured metal and lens surfaces.
  c.fillStyle='#ffffff';c.fillRect(0,0,w,canvas.height);
  for(const [i,name] of labels.entries()){
    c.save();c.translate(0,(i+1)*h);
    c.fillStyle='#006047';c.fillRect(0,0,w,h);
    c.fillStyle='#f8fbe0';c.strokeStyle='#f8fbe0';c.lineWidth=3;
    c.strokeRect(6,6,w-12,h-12);
    const words=name.split(' '),last=words.at(-1);
    const short=words.length>1&&Object.values(suffix).includes(last);
    c.font='bold 76px sans-serif';
    const main=short?words.slice(0,-1).join(' '):name;
    const a=c.measureText(main).width;
    c.font='bold 52px sans-serif';
    const b=short?c.measureText(last).width+18:0;
    c.translate(27,0);c.scale((w-54)/(a+b),1);
    c.font='bold 76px sans-serif';c.fillText(main,0,74);
    if(short){
      c.font='bold 52px sans-serif';c.fillText(last,a+18,64);
    }
    c.restore();
  }
  const texture=new CanvasTexture(canvas);
  texture.anisotropy=8;texture.colorSpace=SRGBColorSpace;
  return texture;
}
function frame(q,pole,x,z){
  const yaw=-Math.atan2(z,x),origin=framed({...pole,yaw});
  const at=(u,h,d=0)=>origin(u,pole.y+h,d);
  function beam(u,v,w,d,b,t,color){
    const [x,y,z]=at(u,b,v);
    drawBeam(q,{x,z,hx:w/2,hz:d/2,y0:y,y1:pole.y+t,yaw},color,'plain',100);
  }
  return {at,beam};
}
function board(q,f,u,h,label,labels,large=false){
  if(!label)return;
  const {at,beam}=f,i=labels.indexOf(label),n=labels.length+1;
  const w=Math.min(large?3.12:2.72,Math.max(1.373,.145*label.length+.479))*(large?1.18:1);
  const d=large?.155:.051,b=large?.248:.177;
  beam(u,0,w,d*2,h-b,h+b,green);
  for(const side of [-1,1]){
    const p=(x,y)=>at(u+x*side*w*.496,h+y*b*.959,side*(d+.012));
    q.quad([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],0xffffff,{letter:[.002,1-(i+1.99)/n,.998,1-(i+1.01)/n]});
  }
}
function head(q,f,u,h,col,detail,face=1){
  const {beam,at}=f;
  beam(u,0,.057,.06,h-.37,h+.041,steel);
  beam(u,0,.377,.289,h-1.52,h-.298,black);
  const point=(a,y,d,r)=>at(u+Math.cos(a)*r,y+Math.sin(a)*r,d*face);
  for(let j=0;j<3;j++){
    const y=h-.524-.389*j,lit=j===col;
    if(!detail){
      if(lit)beam(u,0,.271,.32,y-.133,y+.133,j===0?0xf64534:0x2fffd5);
      continue;
    }
    const ink=lit?(j===0?0xff4636:0x34fbd2):[0x532225,0x56412a,0x0b3937][j];
    const p=(i,d,r)=>point(i*Math.PI/6,y,d,r);
    for(let i=0;i<12;i+=2){
      q.quad([p(i,-.163,.137),p(i+1,-.163,.137),p(i+2,-.163,.137),p(i,-.163,0)],ink);
    }
    for(let i=-1;i<7;i++){
      const rim=k=>p(k,-.218-.135*Math.sin(k*Math.PI/6),.153);
      q.quad([p(i,-.131,.151),p(i+1,-.131,.151),rim(i+1),rim(i)],iron);
    }
  }
}
// Tapered octagonal arm with a high bracing cable, slung from the cap to the outer clamp.
function arm(q,f,l,h,detail){
  const {at,beam}=f,n=detail?8:4;
  const a=(s,i)=>{
    const angle=i*2*Math.PI/n,r=.14-.079*s;
    return at(.049+l*s,h+.192*s+Math.sin(angle)*r,Math.cos(angle)*r);
  };
  for(let i=0;i<n;i++)q.quad([a(0,i),a(0,i+1),a(1,i+1),a(1,i)],steel);
  if(detail){
    const z=l*.813;
    q.quad([at(.1,h+.666),at(z,h+.155),at(z,h+.183),at(.1,h+.689)],iron);
    beam(z,0,.074,.212,h+.01,h+.283,iron);
  }
}
function mast(q,j,p,labels,detail){
  const {dx,dz,width,signal}=j,{x,y,z,side}=p;
  const main=label(j.main),cross=label(j.side);
  const along=frame(q,p,dx*side,dz*side),across=frame(q,p,dz*side,-dx*side);
  const thick=signal?.128:.056,H=signal?7.149:3.318;
  column(q,x,z,thick*1.147,thick*.724,y-.427,y+H,steel,detail?10:6);
  if(detail){
    column(q,x,z,thick*1.981,thick*1.916,y-.222,y+.22,iron,8);
    column(q,x,z,thick*1.83,thick*1.147,y+.22,y+.379,steel,8);
    column(q,x,z,thick,thick*.547,y+H,y+H+.089,iron,8);
  }
  // Short corner blades run parallel to the street they name.
  board(q,along,0,3.039,main,labels);
  board(q,across,0,2.634,cross,labels);
  if(!signal)return;
  const reach=Math.max(width/2,side*((z-j.z)*dx-(x-j.x)*dz));
  const length=Math.max(reach+1.4,reach+.154*width);
  arm(q,across,length,6.341,detail);
  for(const u of [length-.359,Math.max(1.442,reach-.234*width)]){
    head(q,across,u,6.341+.192*u/length,2,detail);
  }
  board(q,across,reach*.614,6.461,cross,labels,true);
  // Side-street red faces are turned ninety degrees to the through greens.
  const secondary=frame(q,p,-dx*side,-dz*side);
  const depth=Math.max(3.4,Math.min(11,side*((x-j.x)*dx+(z-j.z)*dz)));
  arm(q,secondary,depth,6.024,detail);
  head(q,secondary,depth-.417,6.18,0,detail,-1);
  if(detail){
    const {beam}=across;
    for(const h of [1.092,1.457,5.989,6.31,6.931])column(q,x,z,.163,.163,y+h,y+h+.056,iron,8);
    beam(.147,0,.169,.11,1.126,1.479,0xd9952d);
    beam(.213,0,.089,.094,1.202,1.327,black);
  }
}
export function southSigns(junctions,detail){
  const g=new Group(),labels=[...new Set(junctions.flatMap(j=>[label(j.main),label(j.side)]).filter(Boolean))];
  const builder=createMeshBuilder(),uv=[.25,1-.4/(labels.length+1),.25,1-.4/(labels.length+1)];
  const q={quad:(corners,color,o)=>builder.quad(corners,color,{uv:o?.letter??uv,shade:o?.shade})};
  for(const j of junctions)for(const p of j.poles)mast(q,j,p,labels,detail);
  if(!junctions.length)return g;
  const map=typeof document==='undefined'?null:atlas(labels);
  const material=inked(new MeshLambertMaterial({map,side:DoubleSide,vertexColors:true}),{line:.17,lift:.94});
  g.add(new Mesh(builder.build(),material));
  return g;
}
