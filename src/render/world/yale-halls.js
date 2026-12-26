import { CanvasTexture,DoubleSide,Group,Mesh,MeshLambertMaterial,ShapeUtils,SRGBColorSpace,Vector2 } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { inked } from '../ink/shared.js';
import { roomMaterial } from './venue-light.js';
import { hospitalFurnishing } from './yale-furniture.js';
import { courtView,hallDetails } from './yale-court.js';

function painter(q,r,signs,contacts){
  return function frame(u=0,v=0,a=0){
    const c=Math.cos(a),s=Math.sin(a);
    const local=(x,z)=>[u+x*c-z*s,v+x*s+z*c];
    const p=(x,y,z)=>r.point(u+x*c-z*s,y,v+x*s+z*c);
    const quad=(pts,col,shade=1)=>q.quad(pts.map(t=>p(...t)),col,{shade});
    function box(x,z,w,d,b,h,col){
      const row=y=>[p(x-w/2,y,z-d/2),p(x+w/2,y,z-d/2),p(x+w/2,y,z+d/2),p(x-w/2,y,z+d/2)];
      const l=row(b),t=row(h);
      for(let i=0;i<4;i++){
        const k=(i+1)%4;
        q.quad([l[i],l[k],t[k],t[i]],col,{shade:i%2?.84:1});
      }
      q.quad(l.reverse(),col,{shade:.8});q.quad(t,col,{shade:1.08});
    }
    function post(x,z,r0,r1,b,h,col,n=14){
      const pt=(i,R,Y)=>p(x+R*Math.cos(i*2*Math.PI/n),Y,z+R*Math.sin(i*2*Math.PI/n));
      for(let i=0;i<n;i++){
        const A=pt(i,r0,b),B=pt(i+1,r0,b),C=pt(i+1,r1,h),D=pt(i,r1,h);
        q.quad([A,B,C,D],col,{shade:.88+.18*Math.cos((i-1)*2*Math.PI/n)});
        q.quad([A,p(x,b,z),p(x,b,z),B],col);q.quad([D,C,p(x,h,z),p(x,h,z)],col);
      }
    }
    function label(x,z,y,w,h,text,bg=0x172a41,ink=0xfff8ea){
      const pt=(i,j)=>p(x+i*w/2,y+j*h/2,z-.003);
      signs.push({text,bg,ink,points:[pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1)]});
    }
    function contact(x,z,w,d){
      const [U,V]=local(x,z);
      contacts.push({u:U,v:V,w,d,rot:a});
    }
    return {box,post,label,quad,contact};
  };
}

function paintSigns(signs){
  const sheet=document.createElement('canvas'),q=createMeshBuilder();
  sheet.width=1536;sheet.height=Math.ceil(signs.length/3)*96;
  const c=sheet.getContext('2d'),css=n=>'#'+n.toString(16).padStart(6,'0');
  signs.forEach(({text,ink,bg,points},i)=>{
    const x=i%3*512,y=Math.floor(i/3)*96;
    c.fillStyle=css(bg);c.fillRect(x,y,512,96);
    c.save();c.translate(x+256,y+50);c.fillStyle=css(ink);c.font='bold 58px sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.scale(475/c.measureText(text).width,1);
    c.fillText(text,0,0);c.restore();
    q.quad(points,0xffffff,{uv:[(x+2)/sheet.width,(y+94)/sheet.height,(x+510)/sheet.width,(y+2)/sheet.height]});
  });
  const map=new CanvasTexture(sheet);
  map.colorSpace=SRGBColorSpace;map.flipY=false;map.anisotropy=4;
  return new Mesh(q.build(),inked(new MeshLambertMaterial({side:DoubleSide,map}),{line:.26,lift:.84}));
}
function vestibule(r,frame){
  const {throat:w,clear:h,id}=r,{box,label,quad}=frame(),steel=0x526076,white=0xe1e4d7;
  const approach=id==='yale-childrens'?2.8:1.83;
  for(const side of [-1,1]){
    box(side*(w+.048),.18,.1,3.97,-.17,h,steel);
    for(const z of [-1.55,.2,2.05])box(side*w,z,.1,.18,0,h,white);
    box(side*w,.17,.067,3.95,1,1.14,0x2660a2);
    box(side*w,.17,.067,3.95,.04,.17,white);
  }
  box(0,.18,w*2+.1,3.96,h,h+.17,steel);
  box(0,1.88,w*2,.15,h-.033,h,0xfff1bd);
  box(0,1.21,w*2,2.4,0,.018,0x4c5157);
  for(let z=.15;z<2.3;z+=.14)box(0,z,w*2,.031,.018,.024,0x676665);
  const low=id==='yale-childrens'?-.38:-.014;
  quad([[-w,low,-approach],[w,low,-approach],[w,.015,0],[-w,.015,0]],0xb1b4b3);
  box(0,2.12,w*2,.14,h,r.H,0xe4d9c3);
  frame(0,2.21,Math.PI).label(0,0,h+.26,1.02,.36,'EXIT',0x185a44);
  label(0,-1.808,h+.1,2,.18,'MAIN ENTRANCE');
}
function room(r,signs){
  const q=createMeshBuilder(),contacts=[],lights=[],frame=painter(q,r,signs,contacts);
  const {H,path,point,walls,id}=r;
  const cladding=id==='yale-smilow'?0xe2c190:id==='yale-childrens'?0xe8dbaf:0xe6d9c2;
  const slab=(poly,Y,col)=>{
    const pts=poly.map(([u,v])=>point(u,Y,v));
    for(const [a,b,c] of ShapeUtils.triangulateShape(poly.map(t=>new Vector2(...t)),[])){
      q.quad([pts[a],pts[b],pts[c],pts[c]],col);
    }
  };
  slab(path,0,id==='yale-raphael'?0x998276:0xbbb19f);
  if(r.court){
    slab(path.slice(3,7),H,0xe6e6d9);
    slab(path.slice(7,12),H,0xe6e6d9);
    courtView(r,frame,lights);
  }else slab(path,H,0xe6e6d9);
  for(const [u,v,w,a] of walls){
    const {box}=frame(u,v,a);
    box(0,0,w+.03,.12,-.25,H,cladding);
    box(0,0,w+.03,.15,.011,.14,0x413431);
    box(0,0,w+.03,.17,.80,.94,0xb18053);
    box(0,0,w+.03,.2,.92,.96,0x926343);
    box(0,0,w+.03,.22,H-.28,H-.08,0xc6af96);
    box(0,0,w+.03,.33,H-.11,H,0xffefbe);
  }
  if(r.exit)vestibule(r,frame);
  hallDetails(r,frame,lights);
  for(const [u,v,w,d,,h,a,style] of r.fixtures){
    const f=frame(u,v,a);
    f.contact(0,0,w,d);
    hospitalFurnishing(f,style,w,d,h,r);
  }
  const material=roomMaterial({...r,id:'yorkside',lights},contacts);
  material.userData.ink.inkLift.value=.42;
  return new Mesh(q.build(),material);
}
export function hospitalView(hospital){
  const root=new Group(),signs=[];
  for(const r of hospital.rooms)root.add(room(r,signs));
  if(signs.length&&typeof document!=='undefined')root.add(paintSigns(signs));
  return root;
}
