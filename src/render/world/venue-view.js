import { CanvasTexture,DoubleSide,Group,Mesh,MeshLambertMaterial,SRGBColorSpace } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { inked } from '../ink/shared.js';
import { roomMaterial } from './venue-light.js';

function build(r){
  const q=createMeshBuilder(),signs=[],contacts=[];
  const {point,y,H,L,R,D,door,clear,throat,wall,lid,tile}=r;
  function quad(pts,color){
    q.quad(pts.map(a=>point(...a)),color);
  }
  function sides(a,b,color){
    for(let i=0;i<a.length;i++){
      const k=(i+1)%a.length;
      q.quad([a[i],b[i],b[k],a[k]],color);
    }
  }
  function box(u,v,w,d,b,h,color,hit=false,rot=0){
    const c=Math.cos(rot),s=Math.sin(rot);
    const ring=y=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      point(u+(i*w*c-j*d*s)/2,y,v+(i*w*s+j*d*c)/2));
    const a=ring(b),e=ring(h);
    sides(a,e,color);q.quad(a,color);q.quad(e.reverse(),color);
    if(b<.18&&h>.11&&w<10&&d<10)contacts.push({u,v,w,d,rot});
  }
  function post(u,v,r0,r1,b,h,color,n=12){
    const ring=(size,y)=>Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n;
      return point(u+Math.cos(a)*size,y,v+Math.sin(a)*size);
    });
    const a=ring(r0,b),e=ring(r1,h);
    sides(a,e,color);
    for(const [ring,Y] of [[a,b],[e,h]])for(let i=0;i<n;i++){
      const p=point(u,Y,v);
      q.quad([ring[i],p,p,ring[(i+1)%n]],color);
    }
    if(b<.1&&h>.12)contacts.push({u,v,w:r0*2,d:r0*2,rot:0});
  }
  const sign=(u,v,h,w,d,text,ink,bg,face='back')=>signs.push({u,v,h,w,d,text,ink,bg,face});
  if(!r.customShell){
    const bronze=0x503831;
    box((L+R)/2,D/2,R-L,D,-.28,0,tile);
    box((L+R)/2,D/2,R-L,D,H,H+.074,lid);
    box((L+R)/2,D+.035,R-L,.07,-.08,H,wall);
    for(const [u,dir] of [[L,-1],[R,1]]){
      box(u+dir*.033,D/2,.066,D,-.21,H,wall);
      box(u-dir*.026,D/2,.056,D,0,.13,bronze);
      const edge=door+dir*throat;
      box((u+edge)/2,.05,Math.abs(u-edge),.077,-.17,H,wall);
      box(edge+dir*.044,-.043,.089,.49,-.16,clear+.1,bronze);
      box(edge+dir*.032,-.292,.036,.026,.004,clear,0xc7a25c);
      if(r.id==='toads'&&dir<0)box(L+.69,(D+12.19)/2,1.38,D-12.19,0,H,wall);
    }
    box(door,.05,throat*2,.16,clear,H,wall);
    box(door,-.04,throat*2+.15,.48,clear,clear+.082,bronze);
    box(door,-.11,throat*2,.39,-.17,.012,0xb6a080);
    // Narrow light baffles around the roof and the four walls.
    for(const u of [L+.045,R-.045])box(u,D/2,.091,D,H-.089,H,bronze);
    for(const v of [.14,D-.048])box((L+R)/2,v,R-L,.096,H-.09,H,bronze);
  }
  r.furnish({...r,sign,quad,box,post,solid:()=>{}});
  return {geometry:q.build(),signs,contacts};
}
const css=n=>'#'+n.toString(16).padStart(6,'0');
function lettering(r,list){
  const sheet=document.createElement('canvas'),q=createMeshBuilder();
  const rows=Math.ceil(list.length/2);
  sheet.width=1536;sheet.height=rows*128;
  const c=sheet.getContext('2d');
  for(const [i,{u,v,h,w,d,text,ink,bg,face}] of list.entries()){
    const x=i%2*768,y=Math.floor(i/2)*128;
    c.fillStyle=css(bg);c.fillRect(x,y,768,128);
    c.save();c.translate(x+384,y+66);
    c.font=(text==='Tomato Pies'?'italic bold 97px serif':'bold 91px sans-serif');
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=css(ink);
    c.scale(Math.min(707/c.measureText(text).width,w/d/6),1);
    c.fillText(text,0,0);c.restore();
    const [du,dv]={back:[0,-1],front:[0,1],left:[1,0],right:[-1,0]}[face];
    const p=(a,b)=>r.point(u+du*.006+dv*a*r.signum,h+b,v+dv*.006-du*a*r.signum);
    const uv=[(x+1)/1536,(y+127)/sheet.height,(x+767)/1536,(y+1)/sheet.height];
    q.quad([p(-w/2,-d/2),p(w/2,-d/2),p(w/2,d/2),p(-w/2,d/2)],0xffffff,{uv});
  }
  const map=new CanvasTexture(sheet);map.flipY=false;map.colorSpace=SRGBColorSpace;map.anisotropy=4;
  return new Mesh(q.build(),inked(new MeshLambertMaterial({side:DoubleSide,map})));
}
export function venueView(r){
  const root=new Group(),{geometry,signs,contacts}=build(r);
  root.add(new Mesh(geometry,roomMaterial(r,contacts)));
  if(signs.length&&typeof document!=='undefined')root.add(lettering(r,signs));
  return root;
}
export function venueGeometry(r){return build(r).geometry;}
